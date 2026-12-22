/**
 * OAuth 2.0 social integrations: LinkedIn, X (Twitter), TikTok and YouTube.
 *
 * One shared engine (connect flow, encrypted tokens with automatic refresh, scheduling worker,
 * retries, analytics cache) plus a small adapter per network. Platform keys match the app:
 * linkedin, twitter, tiktok, youtube. Routes live under /api/social/<platform>/...
 *
 * Redirect URI to register with each provider: <SP_PUBLIC_URL>/api/social/<platform>/oauth/callback
 *
 * Provider notes (what an app needs before real users can post):
 *   LinkedIn  "Share on LinkedIn" + "Sign In with LinkedIn using OpenID Connect" products. Posts to the
 *             member's own profile. Post statistics need the restricted Community Management API.
 *   X         OAuth 2.0 (confidential client) with read+write. Posting/reading cost API credits.
 *   TikTok    Login Kit + Content Posting API (Direct Post). Until TikTok audits the app, posts are
 *             forced to private (SELF_ONLY) and limited to a few test users. Video only.
 *   YouTube   Google Cloud project with "YouTube Data API v3" enabled. Until Google verifies the app,
 *             uploads are locked to private and only test users can connect. Video only.
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { configureSecrets, encryptSecret, decryptSecret } from './secrets.mjs';

const env = process.env;
const IS_PROD = env.NODE_ENV === 'production';
// Tests only: rewrite every provider URL https://<host>/<path> to <mock>/<host>/<path>.
const MOCK_BASE = IS_PROD ? '' : String(env.SP_SOCIAL_MOCK_BASE || '').replace(/\/+$/, '');
const LINKEDIN_VERSION = /^\d{6}$/.test(env.LINKEDIN_API_VERSION || '') ? env.LINKEDIN_API_VERSION : '202610';

const STATE_TTL_MS = 10 * 60_000;
const REQUEST_TIMEOUT_MS = 20_000;
const UPLOAD_TIMEOUT_MS = 10 * 60_000;
const MAX_ATTEMPTS = 3;
const WORKER_INTERVAL_MS = 20_000;
const ANALYTICS_TTL_MS = 10 * 60_000; // X and YouTube bill/quota every read: don't refetch every minute
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const SOCIAL_PLATFORMS = ['linkedin', 'twitter', 'tiktok', 'youtube'];

const PROVIDERS = {
  linkedin: {
    name: 'LinkedIn',
    clientId: env.LINKEDIN_CLIENT_ID || '',
    clientSecret: env.LINKEDIN_CLIENT_SECRET || '',
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    revokeUrl: 'https://www.linkedin.com/oauth/v2/revoke',
    scopes: ['openid', 'profile', 'w_member_social'],
    requiredScope: 'w_member_social',
    pkce: false,
    clientAuth: 'body',
    uploadHosts: ['linkedin.com', 'licdn.com']
  },
  twitter: {
    name: 'X',
    clientId: env.X_CLIENT_ID || '',
    clientSecret: env.X_CLIENT_SECRET || '',
    authUrl: 'https://x.com/i/oauth2/authorize',
    tokenUrl: 'https://api.x.com/2/oauth2/token',
    revokeUrl: 'https://api.x.com/2/oauth2/revoke',
    scopes: ['tweet.read', 'tweet.write', 'users.read', 'media.write', 'offline.access'],
    requiredScope: 'tweet.write',
    pkce: true,
    clientAuth: 'basic',
    uploadHosts: []
  },
  tiktok: {
    name: 'TikTok',
    clientId: env.TIKTOK_CLIENT_KEY || '',
    clientSecret: env.TIKTOK_CLIENT_SECRET || '',
    clientIdParam: 'client_key',
    authUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    revokeUrl: 'https://open.tiktokapis.com/v2/oauth/revoke/',
    scopes: ['user.info.basic', 'user.info.profile', 'user.info.stats', 'video.list', 'video.upload', 'video.publish'],
    scopeSep: ',',
    requiredScope: 'video.publish',
    pkce: false,
    clientAuth: 'body',
    uploadHosts: ['tiktokapis.com'],
    privacyOptions: ['SELF_ONLY', 'MUTUAL_FOLLOW_FRIENDS', 'FOLLOWER_OF_CREATOR', 'PUBLIC_TO_EVERYONE'],
    defaultPrivacy: 'SELF_ONLY'
  },
  youtube: {
    name: 'YouTube',
    clientId: env.YOUTUBE_CLIENT_ID || '',
    clientSecret: env.YOUTUBE_CLIENT_SECRET || '',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    revokeUrl: 'https://oauth2.googleapis.com/revoke',
    scopes: ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly'],
    requiredScope: 'https://www.googleapis.com/auth/youtube.upload',
    pkce: true,
    clientAuth: 'body',
    extraAuthParams: { access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' },
    uploadHosts: ['googleapis.com'],
    privacyOptions: ['public', 'unlisted', 'private'],
    defaultPrivacy: 'public'
  }
};

let ctx = null; // { readStore, writeStore, dataDir, publicUrl, isUserActive }

export class SocialError extends Error {
  constructor(message, { status = 400, code = 'social_error', retryable = false } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

class ApiError extends Error {
  constructor(status, body = {}) {
    const b = body && typeof body === 'object' ? body : {};
    const e = b.error && typeof b.error === 'object' ? b.error : {};
    const msg = e.message || b.message || b.detail || b.title || b.error_description ||
      (Array.isArray(b.errors) && b.errors[0] && (b.errors[0].message || b.errors[0].detail)) ||
      (typeof b.error === 'string' ? b.error : '') || `HTTP ${status}`;
    super(String(msg).slice(0, 300));
    this.status = status;
    this.body = b;
    this.providerCode = typeof e.code === 'string' ? e.code : (typeof b.error === 'string' ? b.error : '');
  }
}

const provider = (p) => {
  const P = PROVIDERS[p];
  if (!P) throw new SocialError('Unknown platform.', { status: 404 });
  return P;
};
export const isConfigured = (p) => Boolean(PROVIDERS[p] && PROVIDERS[p].clientId && PROVIDERS[p].clientSecret);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export function configureSocial({ readStore, writeStore, dataDir, isProduction, publicUrl, isUserActive }) {
  ctx = { readStore, writeStore, dataDir, publicUrl: publicUrl.replace(/\/+$/, ''), isUserActive };
  configureSecrets({ dataDir, isProduction });
  fs.mkdirSync(jobMediaDir(), { recursive: true });
  recoverInterruptedJobs();
}

const jobMediaDir = () => path.join(ctx.dataDir, 'social-job-media');

function socialStore(store) {
  if (!store.social || typeof store.social !== 'object') store.social = { accounts: {}, jobs: [] };
  if (!store.social.accounts || typeof store.social.accounts !== 'object') store.social.accounts = {};
  if (!Array.isArray(store.social.jobs)) store.social.jobs = [];
  return store.social;
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------
function routeUrl(url) {
  if (!MOCK_BASE) return url;
  const u = new URL(url);
  return `${MOCK_BASE}/${u.host}${u.pathname}${u.search}`;
}

// Upload URLs come from the provider's API response. Only send bytes (and maybe a token) to its own hosts.
function checkUploadUrl(raw, P) {
  let u;
  try { u = new URL(String(raw)); } catch { throw new SocialError(`${P.name} returned an invalid upload address.`, { status: 502 }); }
  const ok = u.protocol === 'https:' && P.uploadHosts.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`));
  if (!ok) throw new SocialError(`${P.name} returned an unexpected upload address.`, { status: 502 });
  return u.toString();
}

async function http(method, url, { token, json, form, body, headers = {}, timeout = REQUEST_TIMEOUT_MS } = {}) {
  const h = { Accept: 'application/json', ...headers };
  if (token) h.Authorization = `Bearer ${token}`;
  let b = body;
  if (json !== undefined) { b = JSON.stringify(json); h['Content-Type'] = h['Content-Type'] || 'application/json'; }
  else if (form) b = form;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  let res;
  try {
    res = await fetch(routeUrl(url), { method, headers: h, body: b, signal: ctrl.signal, redirect: 'error' });
  } catch (err) {
    clearTimeout(timer);
    console.warn(`[social] ${method} ${new URL(url).host}${new URL(url).pathname} failed: ${ctrl.signal.aborted ? `timed out after ${timeout / 1000}s` : (err && err.cause && err.cause.code) || (err && err.message) || 'network error'}`);
    throw new SocialError('Could not reach the network. Please try again.', { status: 502, code: 'network', retryable: true });
  }
  let text = '';
  try { text = await res.text(); } finally { clearTimeout(timer); }
  let data = {};
  if (text) { try { data = JSON.parse(text); } catch { data = { message: text.slice(0, 300) }; } }
  if (!res.ok) { const e = new ApiError(res.status, data); e.step = `${method} ${new URL(url).host}${new URL(url).pathname}`; throw e; }
  return { status: res.status, headers: res.headers, data };
}

function friendly(p, err) {
  if (err instanceof SocialError) return err;
  const name = PROVIDERS[p] ? PROVIDERS[p].name : 'The network';
  if (err instanceof ApiError) {
    const c = err.providerCode;
    // Provider error details (never tokens) so failures can be diagnosed from the server log.
    console.warn(`[social] ${p} ${err.step || 'request'} -> HTTP ${err.status}${c ? ` ${c}` : ''}: ${err.message}${err.body && err.body.error && err.body.error.log_id ? ` (log_id ${err.body.error.log_id})` : ''}`);
    if (err.status === 401 || ['access_token_invalid', 'invalid_token', 'invalid_grant'].includes(c)) {
      return new SocialError(`Your ${name} connection expired or was revoked. Reconnect ${name}.`, { status: 401, code: 'reconnect' });
    }
    if (c === 'unaudited_client_can_only_post_to_private_accounts') {
      return new SocialError('Until SocialPulse passes TikTok\'s app review, TikTok only lets it post to private TikTok accounts. In the TikTok app, go to Profile → Menu → Settings and privacy → Privacy and turn on "Private account", then try again.', { status: 403, code: 'permission' });
    }
    if (c === 'scope_not_authorized' || c === 'scope_permission_missed') return new SocialError(`${name} did not grant posting permission. Reconnect ${name} and allow all requested permissions.`, { status: 403, code: 'permission' });
    if (c === 'spam_risk_too_many_posts' || c === 'spam_risk_user_banned_from_posting') return new SocialError(`${name} blocked this post: ${err.message}`, { status: 429 });
    if (err.status === 429 || c === 'rate_limit_exceeded') return new SocialError(`${name} rate limit reached; will retry.`, { status: 429, retryable: true });
    if (err.status >= 500) return new SocialError(`${name} is having trouble right now; will retry.`, { status: 502, retryable: true });
    if (err.status === 402) return new SocialError(`${name} refused: your developer account has no API credits or access for this.`, { status: 402, code: 'billing' });
    if (err.status === 403) return new SocialError(`${name} denied permission: ${err.message}`.slice(0, 300), { status: 403, code: 'permission' });
    return new SocialError(`${name} rejected the request: ${err.message}`.slice(0, 300), { status: 400 });
  }
  return new SocialError(`Unexpected error talking to ${name}.`, { status: 500, retryable: true });
}

// ---------------------------------------------------------------------------
// OAuth
// ---------------------------------------------------------------------------
const pendingStates = new Map(); // state -> { email, platform, verifier, exp }
const redirectUri = (p) => `${ctx.publicUrl}/api/social/${p}/oauth/callback`;

async function tokenRequest(P, url, params) {
  const form = new URLSearchParams(params);
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  if (P.clientAuth === 'basic') {
    headers.Authorization = `Basic ${Buffer.from(`${encodeURIComponent(P.clientId)}:${encodeURIComponent(P.clientSecret)}`).toString('base64')}`;
    form.set('client_id', P.clientId);
  } else {
    form.set(P.clientIdParam || 'client_id', P.clientId);
    form.set('client_secret', P.clientSecret);
  }
  const r = await http('POST', url, { body: form.toString(), headers });
  // TikTok can answer HTTP 200 with an error body.
  if (r.data && r.data.error && !r.data.access_token && url === P.tokenUrl) throw new ApiError(400, r.data);
  return r.data;
}

export function startConnect(p, email) {
  const P = provider(p);
  if (!isConfigured(p)) throw new SocialError(`${P.name} is not configured on this server.`, { status: 503, code: 'not_configured' });
  const now = Date.now();
  for (const [k, v] of pendingStates) if (v.exp < now) pendingStates.delete(k);
  const state = crypto.randomBytes(24).toString('base64url');
  const verifier = P.pkce ? crypto.randomBytes(48).toString('base64url') : null;
  pendingStates.set(state, { email, platform: p, verifier, exp: now + STATE_TTL_MS });
  const params = new URLSearchParams({
    response_type: 'code',
    [P.clientIdParam || 'client_id']: P.clientId,
    redirect_uri: redirectUri(p),
    scope: P.scopes.join(P.scopeSep || ' '),
    state,
    ...(P.extraAuthParams || {})
  });
  if (verifier) {
    params.set('code_challenge', crypto.createHash('sha256').update(verifier).digest('base64url'));
    params.set('code_challenge_method', 'S256');
  }
  return { url: `${routeUrl(P.authUrl)}?${params}`, state, stateTtlSeconds: STATE_TTL_MS / 1000 };
}

const sameSecret = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest());

// The SameSite=Strict session cookie isn't sent on the provider's redirect back, so the user is
// identified by the server-side pending state, bound to this browser by the SameSite=Lax state cookie.
export async function finishConnect(p, { state, cookieState, code, error }) {
  const P = provider(p);
  const back = (q) => `/index.html?platform=${p}&${q}`;
  const pending = state ? pendingStates.get(state) : null;
  if (state) pendingStates.delete(state);
  if (error) return back('social_error=cancelled');
  if (!pending || pending.platform !== p || pending.exp < Date.now() || !cookieState || !sameSecret(cookieState, state) || !code) {
    return back('social_error=invalid_state');
  }
  const email = pending.email;
  if (ctx.isUserActive && !ctx.isUserActive(email)) return back('social_error=invalid_state');
  try {
    const params = { grant_type: 'authorization_code', code, redirect_uri: redirectUri(p) };
    if (pending.verifier) params.code_verifier = pending.verifier;
    const tok = await tokenRequest(P, P.tokenUrl, params);
    if (!tok.access_token) throw new ApiError(400, tok);
    const granted = String(tok.scope || '').split(/[\s,]+/).filter(Boolean);
    if (granted.length && !granted.includes(P.requiredScope)) return back('social_error=permissions');
    const profile = await ADAPTERS[p].profile(tok.access_token, tok);
    const store = ctx.readStore();
    const s = socialStore(store);
    s.accounts[email] = s.accounts[email] || {};
    const previous = s.accounts[email][p];
    s.accounts[email][p] = {
      userId: String(profile.userId),
      name: String(profile.name || '').slice(0, 120),
      handle: String(profile.handle || profile.name || '').slice(0, 120),
      extra: profile.extra || {},
      accessToken: encryptSecret(tok.access_token),
      refreshToken: tok.refresh_token ? encryptSecret(tok.refresh_token) : null,
      expiresAt: tok.expires_in ? new Date(Date.now() + Number(tok.expires_in) * 1000).toISOString() : null,
      refreshExpiresAt: tok.refresh_token_expires_in || tok.refresh_expires_in ? new Date(Date.now() + Number(tok.refresh_token_expires_in || tok.refresh_expires_in) * 1000).toISOString() : null,
      settings: previous && previous.userId === String(profile.userId) ? previous.settings : (P.defaultPrivacy ? { privacy: P.defaultPrivacy } : {}),
      connectedAt: new Date().toISOString(),
      needsReconnect: false
    };
    ctx.writeStore(store);
    analyticsCache.delete(`${email}|${p}`);
    return back('social=connected');
  } catch (err) {
    const f = friendly(p, err);
    console.error(`[SocialPulse ${P.name}] connect failed:`, err.message);
    return back(`social_error=${f.code === 'no_channel' ? 'no_channel' : f.code === 'permission' ? 'permissions' : 'provider_error'}`);
  }
}

function getRecord(email, p) {
  const s = socialStore(ctx.readStore());
  return s.accounts[email] ? s.accounts[email][p] || null : null;
}

function markNeedsReconnect(email, p) {
  const store = ctx.readStore();
  const a = socialStore(store).accounts[email]?.[p];
  if (a && !a.needsReconnect) { a.needsReconnect = true; ctx.writeStore(store); }
}

function reconnectError(p) {
  const name = provider(p).name;
  return new SocialError(`Your ${name} connection expired or was revoked. Reconnect ${name}.`, { status: 401, code: 'reconnect' });
}

const refreshing = new Map(); // "email|platform" -> Promise<string>

async function accessToken(email, p) {
  const P = provider(p);
  const a = getRecord(email, p);
  if (!a) throw new SocialError(`Connect ${P.name} first.`, { status: 409, code: 'not_connected' });
  if (a.needsReconnect) throw reconnectError(p);
  const fresh = !a.expiresAt || Date.parse(a.expiresAt) - 120_000 > Date.now();
  if (fresh) {
    try { return decryptSecret(a.accessToken); } catch { markNeedsReconnect(email, p); throw reconnectError(p); }
  }
  if (!a.refreshToken) { markNeedsReconnect(email, p); throw reconnectError(p); }
  const key = `${email}|${p}`;
  if (refreshing.has(key)) return refreshing.get(key);
  const job = (async () => {
    let refreshToken;
    try { refreshToken = decryptSecret(a.refreshToken); } catch { markNeedsReconnect(email, p); throw reconnectError(p); }
    let tok;
    try {
      tok = await tokenRequest(P, P.tokenUrl, { grant_type: 'refresh_token', refresh_token: refreshToken });
      if (!tok.access_token) throw new ApiError(400, tok);
    } catch (err) {
      if (err instanceof ApiError && err.status < 500 && err.status !== 429) { markNeedsReconnect(email, p); throw reconnectError(p); }
      throw friendly(p, err);
    }
    const store = ctx.readStore();
    const acc = socialStore(store).accounts[email]?.[p];
    if (!acc) throw new SocialError(`Connect ${P.name} first.`, { status: 409, code: 'not_connected' });
    acc.accessToken = encryptSecret(tok.access_token);
    if (tok.refresh_token) acc.refreshToken = encryptSecret(tok.refresh_token); // X and TikTok rotate them
    acc.expiresAt = tok.expires_in ? new Date(Date.now() + Number(tok.expires_in) * 1000).toISOString() : null;
    ctx.writeStore(store);
    return tok.access_token;
  })().finally(() => refreshing.delete(key));
  refreshing.set(key, job);
  return job;
}

export function getAccounts(email) {
  const mine = socialStore(ctx.readStore()).accounts[email] || {};
  const out = {};
  for (const p of SOCIAL_PLATFORMS) {
    const a = mine[p];
    const P = PROVIDERS[p];
    out[p] = a ? {
      configured: isConfigured(p),
      connected: true,
      needsReconnect: !!a.needsReconnect,
      name: a.name,
      handle: a.handle,
      connectedAt: a.connectedAt,
      settings: a.settings || {},
      privacyOptions: P.privacyOptions || null
    } : { configured: isConfigured(p), connected: false };
  }
  return out;
}

export function updateSettings(p, email, { privacy }) {
  const P = provider(p);
  const store = ctx.readStore();
  const a = socialStore(store).accounts[email]?.[p];
  if (!a) throw new SocialError(`Connect ${P.name} first.`, { status: 409, code: 'not_connected' });
  if (privacy !== undefined) {
    if (!P.privacyOptions || !P.privacyOptions.includes(privacy)) throw new SocialError('Unknown visibility option.');
    a.settings = { ...(a.settings || {}), privacy };
  }
  ctx.writeStore(store);
  return getAccounts(email)[p];
}

export function disconnect(p, email) {
  const P = provider(p);
  const store = ctx.readStore();
  const s = socialStore(store);
  const a = s.accounts[email]?.[p];
  if (s.accounts[email]) delete s.accounts[email][p];
  for (const job of s.jobs) {
    if (job.email === email && job.platform === p && job.status === 'scheduled') {
      job.status = 'cancelled';
      job.error = `${P.name} disconnected.`;
      removeJobMedia(job);
    }
  }
  ctx.writeStore(store);
  analyticsCache.delete(`${email}|${p}`);
  // Best effort: tell the provider to revoke our access as well.
  if (a && P.revokeUrl && isConfigured(p)) {
    let token = null;
    try { token = decryptSecret(a.refreshToken || a.accessToken); } catch { /* unreadable: nothing to revoke */ }
    if (token) {
      tokenRequest(P, P.revokeUrl, { token, ...(p === 'twitter' ? { token_type_hint: a.refreshToken ? 'refresh_token' : 'access_token' } : {}) })
        .catch(err => console.error(`[SocialPulse ${P.name}] token revoke failed:`, err.message));
    }
  }
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];

function parseMedia(list) {
  if (!Array.isArray(list)) return [];
  if (list.length > 20) throw new SocialError('At most 20 attachments per post.');
  return list.map((m, i) => {
    const s = String(m && m.dataUrl || '');
    const comma = s.indexOf(',');
    const head = comma > 0 ? s.slice(0, comma) : '';
    const hm = /^data:([a-z]+\/[a-z0-9.+-]+);base64$/.exec(head);
    if (!hm || (!IMAGE_TYPES.includes(hm[1]) && !VIDEO_TYPES.includes(hm[1]))) throw new SocialError(`Attachment ${i + 1} must be a JPEG, PNG, GIF, WebP image or an MP4, MOV or WebM video.`);
    const data = Buffer.from(s.slice(comma + 1), 'base64');
    const kind = hm[1].startsWith('video/') ? 'video' : 'image';
    if (!data.length) throw new SocialError(`Attachment ${i + 1} is empty.`);
    if (kind === 'image' && data.length > MAX_IMAGE_BYTES) throw new SocialError(`Image ${i + 1} is larger than 8 MB.`);
    if (kind === 'video' && data.length > MAX_VIDEO_BYTES) throw new SocialError(`Video ${i + 1} is larger than ${MAX_VIDEO_BYTES / 1024 / 1024} MB.`);
    return { kind, mime: hm[1], size: data.length, data };
  });
}

// X counts most Latin/punctuation as 1, everything else (CJK, emoji) as 2, and every URL as 23.
export function tweetWeight(text) {
  let w = 0;
  const rest = String(text).normalize('NFC').replace(/https?:\/\/[^\s]+/g, () => { w += 23; return ''; });
  for (const ch of rest) {
    const c = ch.codePointAt(0);
    w += (c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247)) ? 1 : 2;
  }
  return w;
}

const clean = (t) => String(t || '').replace(/\r\n/g, '\n').trim();

export function validatePostInput(p, input) {
  const P = provider(p);
  const text = clean(input.text);
  const media = parseMedia(input.media);
  const images = media.filter(m => m.kind === 'image');
  const videos = media.filter(m => m.kind === 'video');
  let thread = [];
  if (videos.length && images.length) throw new SocialError(`${P.name} posts can have images or a video, not both.`);
  if (videos.length > 1) throw new SocialError(`${P.name} posts can have only one video.`);
  if (p === 'linkedin') {
    if (!text && !media.length) throw new SocialError('Write some text or attach an image or video.');
    if (Array.from(text).length > 3000) throw new SocialError('LinkedIn posts are limited to 3,000 characters.');
    if (images.some(m => m.mime === 'image/webp')) throw new SocialError('LinkedIn accepts JPEG, PNG and GIF images (not WebP).');
    if (videos.some(m => m.mime !== 'video/mp4')) throw new SocialError('LinkedIn videos must be MP4.');
  } else if (p === 'twitter') {
    thread = Array.isArray(input.thread) ? input.thread.map(clean).filter(Boolean) : [];
    if (thread.length > 24) throw new SocialError('Threads are limited to 25 posts.');
    if (!text && !media.length) throw new SocialError('Write some text or attach an image or video.');
    [text, ...thread].forEach((t, i) => {
      const w = tweetWeight(t);
      if (w > 280) throw new SocialError(`${i === 0 ? 'The post' : `Thread post ${i + 1}`} is too long for X (${w}/280; links count as 23, emoji and CJK characters as 2).`);
    });
    if (images.length > 4) throw new SocialError('X allows at most 4 images per post.');
    if (images.some(m => m.size > 5 * 1024 * 1024 && m.mime !== 'image/gif')) throw new SocialError('X images must be 5 MB or smaller.');
    if (images.some(m => m.mime === 'image/gif') && images.length > 1) throw new SocialError('An X post with a GIF can\'t have other images.');
    if (videos.some(m => m.mime !== 'video/mp4' && m.mime !== 'video/quicktime')) throw new SocialError('X videos must be MP4 or MOV.');
  } else if (p === 'tiktok') {
    if (videos.length !== 1 || images.length) throw new SocialError('TikTok posts need exactly one video (MP4, MOV or WebM).');
    if (text.length > 2200) throw new SocialError('TikTok captions are limited to 2,200 characters.');
  } else if (p === 'youtube') {
    if (videos.length !== 1 || images.length) throw new SocialError('YouTube posts need exactly one video.');
    if (!text) throw new SocialError('Write a title for the YouTube video (the first line becomes the title).');
    if (Buffer.byteLength(text) > 5000) throw new SocialError('YouTube descriptions are limited to 5,000 bytes.');
  }
  return { text, thread, media };
}

// ---------------------------------------------------------------------------
// Adapters
// ---------------------------------------------------------------------------
const LI = 'https://api.linkedin.com';
const LI_HEADERS = { 'LinkedIn-Version': LINKEDIN_VERSION, 'X-Restli-Protocol-Version': '2.0.0' };
const XAPI = 'https://api.x.com/2';
const TT = 'https://open.tiktokapis.com/v2';
const YT = 'https://www.googleapis.com/youtube/v3';
const YT_UPLOAD = 'https://www.googleapis.com/upload/youtube/v3';

// LinkedIn "little text" format: reserved characters must be escaped; hashtags use a template.
export function linkedinCommentary(text) {
  return String(text).replace(/(^|\s)#([\p{L}\p{N}_]+)|([\\|{}@[\]()<>#*_~])/gu, (m, pre, tag, ch) =>
    tag ? `${pre}{hashtag|\\#|${tag.replace(/_/g, '\\_')}}` : `\\${ch}`);
}

async function tiktok(method, pathPart, token, json) {
  const r = await http(method, `${TT}${pathPart}`, { token, json, headers: { 'Content-Type': 'application/json; charset=UTF-8' } });
  const e = r.data && r.data.error;
  if (e && e.code && e.code !== 'ok') { const x = new ApiError(400, r.data); x.step = `${method} ${pathPart.split('?')[0]}`; throw x; }
  return r.data.data || {};
}

function youtubeTitle(text) {
  const first = text.split('\n')[0].replace(/[<>]/g, '').trim();
  const t = Array.from(first);
  return t.length > 100 ? `${t.slice(0, 97).join('')}...` : (first || 'Untitled video');
}

const ADAPTERS = {
  linkedin: {
    async profile(token) {
      const me = (await http('GET', `${LI}/v2/userinfo`, { token })).data;
      if (!me.sub) throw new SocialError('LinkedIn did not return a member ID.', { status: 502 });
      return { userId: me.sub, name: me.name || [me.given_name, me.family_name].filter(Boolean).join(' '), handle: me.name, extra: { author: `urn:li:person:${me.sub}` } };
    },
    async uploadImage(token, owner, m) {
      const v = (await http('POST', `${LI}/rest/images?action=initializeUpload`, { token, headers: LI_HEADERS, json: { initializeUploadRequest: { owner } } })).data.value || {};
      await http('PUT', checkUploadUrl(v.uploadUrl, PROVIDERS.linkedin), { token, body: m.data, headers: { 'Content-Type': 'application/octet-stream' }, timeout: UPLOAD_TIMEOUT_MS });
      return v.image;
    },
    async uploadVideo(token, owner, m) {
      const v = (await http('POST', `${LI}/rest/videos?action=initializeUpload`, { token, headers: LI_HEADERS, json: { initializeUploadRequest: { owner, fileSizeBytes: m.size, uploadCaptions: false, uploadThumbnail: false } } })).data.value || {};
      const etags = [];
      for (const ins of v.uploadInstructions || []) {
        const r = await http('PUT', checkUploadUrl(ins.uploadUrl, PROVIDERS.linkedin), { body: m.data.subarray(ins.firstByte, ins.lastByte + 1), headers: { 'Content-Type': 'application/octet-stream' }, timeout: UPLOAD_TIMEOUT_MS });
        etags.push(r.headers.get('etag'));
      }
      await http('POST', `${LI}/rest/videos?action=finalizeUpload`, { token, headers: LI_HEADERS, json: { finalizeUploadRequest: { video: v.video, uploadToken: v.uploadToken || '', uploadedPartIds: etags } } });
      for (let i = 0; i < 40; i++) {
        const st = (await http('GET', `${LI}/rest/videos/${encodeURIComponent(v.video)}`, { token, headers: LI_HEADERS })).data;
        if (st.status === 'AVAILABLE') return v.video;
        if (st.status === 'PROCESSING_FAILED') throw new SocialError(`LinkedIn could not process the video${st.processingFailureReason ? ` (${st.processingFailureReason})` : ''}.`);
        await sleep(3000);
      }
      throw new SocialError('LinkedIn is still processing the video; will retry.', { status: 504, retryable: true });
    },
    async publish(token, acc, { text, media }) {
      const author = acc.extra.author;
      const body = {
        author,
        commentary: linkedinCommentary(text),
        visibility: 'PUBLIC',
        distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
        lifecycleState: 'PUBLISHED',
        isReshareDisabledByAuthor: false
      };
      const images = media.filter(m => m.kind === 'image');
      const video = media.find(m => m.kind === 'video');
      if (video) {
        body.content = { media: { id: await this.uploadVideo(token, author, video), title: youtubeTitle(text || 'Video').slice(0, 200) } };
      } else if (images.length === 1) {
        body.content = { media: { id: await this.uploadImage(token, author, images[0]) } };
      } else if (images.length > 1) {
        const ids = [];
        for (const m of images) ids.push(await this.uploadImage(token, author, m));
        body.content = { multiImage: { images: ids.map(id => ({ id })) } };
      }
      const r = await http('POST', `${LI}/rest/posts`, { token, headers: LI_HEADERS, json: body });
      const id = r.headers.get('x-restli-id') || r.data.id;
      return { id, url: id ? `https://www.linkedin.com/feed/update/${encodeURIComponent(id)}/` : 'https://www.linkedin.com/feed/' };
    },
    async analytics(token, acc) {
      return { handle: acc.name, followers: null, recentPosts: [], note: 'LinkedIn only shares post statistics with apps approved for its Community Management API.' };
    }
  },

  twitter: {
    async profile(token) {
      const d = (await http('GET', `${XAPI}/users/me?user.fields=username,name`, { token })).data.data || {};
      if (!d.id) throw new SocialError('X did not return a user ID.', { status: 502 });
      return { userId: d.id, name: d.name || d.username, handle: `@${d.username}`, extra: { username: d.username } };
    },
    async upload(token, m) {
      const category = m.kind === 'video' ? 'tweet_video' : m.mime === 'image/gif' ? 'tweet_gif' : 'tweet_image';
      const init = (await http('POST', `${XAPI}/media/upload/initialize`, { token, json: { media_type: m.mime, total_bytes: m.size, media_category: category } })).data.data || {};
      if (!init.id) throw new SocialError('X did not return a media ID.', { status: 502, retryable: true });
      const CHUNK = 4 * 1024 * 1024;
      for (let off = 0, seg = 0; off < m.size; off += CHUNK, seg++) {
        const form = new FormData();
        form.set('segment_index', String(seg));
        form.set('media', new Blob([m.data.subarray(off, off + CHUNK)], { type: 'application/octet-stream' }), 'chunk');
        await http('POST', `${XAPI}/media/upload/${encodeURIComponent(init.id)}/append`, { token, form, timeout: UPLOAD_TIMEOUT_MS });
      }
      let info = ((await http('POST', `${XAPI}/media/upload/${encodeURIComponent(init.id)}/finalize`, { token })).data.data || {}).processing_info;
      for (let i = 0; info && info.state !== 'succeeded' && i < 40; i++) {
        if (info.state === 'failed') throw new SocialError(`X could not process the media${info.error && info.error.message ? `: ${info.error.message}` : '.'}`);
        await sleep(Math.min(Math.max(Number(info.check_after_secs) || 2, 1), 10) * 1000);
        info = ((await http('GET', `${XAPI}/media/upload?command=STATUS&media_id=${encodeURIComponent(init.id)}`, { token })).data.data || {}).processing_info;
      }
      if (info && info.state !== 'succeeded') throw new SocialError('X is still processing the video; will retry.', { status: 504, retryable: true });
      return init.id;
    },
    async publish(token, acc, { text, thread, media }) {
      const mediaIds = [];
      for (const m of media) mediaIds.push(await this.upload(token, m));
      const first = { ...(text ? { text } : {}), ...(mediaIds.length ? { media: { media_ids: mediaIds } } : {}) };
      const firstId = (await http('POST', `${XAPI}/tweets`, { token, json: first })).data.data.id;
      const url = `https://x.com/${encodeURIComponent(acc.extra.username || 'i')}/status/${firstId}`;
      let prev = firstId;
      for (let i = 0; i < thread.length; i++) {
        try {
          prev = (await http('POST', `${XAPI}/tweets`, { token, json: { text: thread[i], reply: { in_reply_to_tweet_id: prev } } })).data.data.id;
        } catch (err) {
          // The first post is live; retrying would duplicate it. Report the partial thread instead.
          return { id: firstId, url, warning: `Only ${i + 1} of ${thread.length + 1} thread posts were published (${friendly('twitter', err).message}).` };
        }
      }
      return { id: firstId, url };
    },
    async analytics(token, acc) {
      const me = (await http('GET', `${XAPI}/users/me?user.fields=public_metrics,username`, { token })).data.data || {};
      const out = { handle: `@${me.username || acc.extra.username}`, followers: me.public_metrics ? me.public_metrics.followers_count : null, recentPosts: [] };
      try {
        const tl = (await http('GET', `${XAPI}/users/${encodeURIComponent(me.id || acc.userId)}/tweets?max_results=20&exclude=retweets,replies&tweet.fields=created_at,public_metrics`, { token })).data;
        out.recentPosts = (tl.data || []).map(t => {
          const pm = t.public_metrics || {};
          return { id: t.id, url: `https://x.com/${encodeURIComponent(me.username || 'i')}/status/${t.id}`, text: String(t.text || '').slice(0, 280), createdAt: t.created_at, likes: pm.like_count || 0, comments: pm.reply_count || 0, shares: (pm.retweet_count || 0) + (pm.quote_count || 0), views: pm.impression_count || 0 };
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 402 || err.status === 403)) out.note = 'Your X API access level does not include reading posts.';
        else throw err;
      }
      return out;
    }
  },

  tiktok: {
    async profile(token) {
      const u = (await tiktok('GET', '/user/info/?fields=open_id,display_name,username', token)).user || {};
      if (!u.open_id) throw new SocialError('TikTok did not return a user ID.', { status: 502 });
      return { userId: u.open_id, name: u.display_name || u.username, handle: u.username ? `@${u.username}` : u.display_name, extra: { username: u.username || '' } };
    },
    async publish(token, acc, { text, media }) {
      const video = media[0];
      const info = await tiktok('POST', '/post/publish/creator_info/query/', token, {});
      const options = Array.isArray(info.privacy_level_options) ? info.privacy_level_options : ['SELF_ONLY'];
      const wanted = (acc.settings && acc.settings.privacy) || PROVIDERS.tiktok.defaultPrivacy;
      if (!options.includes(wanted)) throw new SocialError(`This TikTok account can't post with visibility "${wanted}". Allowed: ${options.join(', ')}.`, { status: 403, code: 'permission' });
      // Up to 64 MB may go in one chunk; larger files use 10 MB chunks with the remainder in the last one.
      const single = video.size <= 64 * 1024 * 1024;
      const chunkSize = single ? video.size : 10 * 1024 * 1024;
      const count = single ? 1 : Math.floor(video.size / chunkSize);
      const init = await tiktok('POST', '/post/publish/video/init/', token, {
        post_info: { title: text, privacy_level: wanted, disable_comment: !!info.comment_disabled, disable_duet: !!info.duet_disabled, disable_stitch: !!info.stitch_disabled },
        source_info: { source: 'FILE_UPLOAD', video_size: video.size, chunk_size: chunkSize, total_chunk_count: count }
      });
      const uploadUrl = checkUploadUrl(init.upload_url, PROVIDERS.tiktok);
      for (let i = 0; i < count; i++) {
        const start = i * chunkSize;
        const end = i === count - 1 ? video.size - 1 : start + chunkSize - 1;
        await http('PUT', uploadUrl, { body: video.data.subarray(start, end + 1), headers: { 'Content-Type': video.mime, 'Content-Range': `bytes ${start}-${end}/${video.size}` }, timeout: UPLOAD_TIMEOUT_MS });
      }
      const profileUrl = `https://www.tiktok.com/${acc.extra.username ? `@${encodeURIComponent(acc.extra.username)}` : ''}`;
      for (let i = 0; i < 40; i++) {
        // The video is already uploaded, so a hiccup while checking its status must not be reported as a
        // failure: TikTok may still publish it, and the user retrying would post it twice.
        let st;
        try {
          st = await tiktok('POST', '/post/publish/status/fetch/', token, { publish_id: init.publish_id });
        } catch (err) {
          const transient = (err instanceof SocialError && err.code === 'network') || (err instanceof ApiError && (err.status >= 500 || err.status === 429));
          if (!transient) throw err;
          console.warn(`[social] tiktok status check failed (${err.status || err.code}); will keep checking`);
          await sleep(3000);
          continue;
        }
        if (st.status === 'PUBLISH_COMPLETE') {
          const postId = (st.publicaly_available_post_id || st.publicly_available_post_id || [])[0];
          return { id: String(postId || init.publish_id), url: postId && acc.extra.username ? `${profileUrl}/video/${postId}` : profileUrl };
        }
        if (st.status === 'FAILED') throw new SocialError(`TikTok could not publish the video (${st.fail_reason || 'unknown reason'}).`);
        await sleep(3000);
      }
      // Uploaded and still processing: TikTok finishes on its own. Retrying would post it twice.
      return { id: String(init.publish_id), url: profileUrl, warning: 'TikTok is still processing the video; it will appear on your profile shortly.' };
    },
    async analytics(token) {
      const u = (await tiktok('GET', '/user/info/?fields=display_name,username,follower_count,likes_count,video_count', token)).user || {};
      const list = await tiktok('POST', '/video/list/?fields=id,title,video_description,create_time,share_url,like_count,comment_count,share_count,view_count', token, { max_count: 20 });
      return {
        handle: u.username ? `@${u.username}` : u.display_name,
        followers: u.follower_count ?? null,
        recentPosts: (list.videos || []).map(v => ({ id: String(v.id), url: v.share_url, text: String(v.video_description || v.title || '').slice(0, 280), createdAt: v.create_time ? new Date(v.create_time * 1000).toISOString() : null, likes: v.like_count || 0, comments: v.comment_count || 0, shares: v.share_count || 0, views: v.view_count || 0 }))
      };
    }
  },

  youtube: {
    async profile(token) {
      const ch = ((await http('GET', `${YT}/channels?part=snippet,contentDetails&mine=true`, { token })).data.items || [])[0];
      if (!ch) throw new SocialError('This Google account has no YouTube channel. Create one on YouTube, then connect again.', { status: 409, code: 'no_channel' });
      return { userId: ch.id, name: ch.snippet && ch.snippet.title, handle: (ch.snippet && ch.snippet.customUrl) || (ch.snippet && ch.snippet.title), extra: { uploads: ch.contentDetails && ch.contentDetails.relatedPlaylists && ch.contentDetails.relatedPlaylists.uploads } };
    },
    async publish(token, acc, { text, media }) {
      const video = media[0];
      const lines = text.split('\n');
      const description = (lines.length > 1 ? lines.slice(1).join('\n').trim() : text).replace(/[<>]/g, '');
      const meta = {
        snippet: { title: youtubeTitle(text), description, categoryId: '22' },
        status: { privacyStatus: (acc.settings && acc.settings.privacy) || PROVIDERS.youtube.defaultPrivacy, selfDeclaredMadeForKids: false }
      };
      const init = await http('POST', `${YT_UPLOAD}/videos?uploadType=resumable&part=snippet,status`, {
        token, json: meta,
        headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(video.size), 'X-Upload-Content-Type': video.mime }
      });
      const session = checkUploadUrl(init.headers.get('location'), PROVIDERS.youtube);
      const up = await http('PUT', session, { token, body: video.data, headers: { 'Content-Type': video.mime }, timeout: UPLOAD_TIMEOUT_MS });
      const id = up.data.id;
      if (!id) throw new SocialError('YouTube did not return a video ID.', { status: 502 });
      const locked = up.data.status && up.data.status.privacyStatus === 'private' && meta.status.privacyStatus !== 'private';
      return { id, url: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`, ...(locked ? { warning: 'YouTube kept the video private (unverified API projects can only upload private videos).' } : {}) };
    },
    async analytics(token, acc) {
      const ch = ((await http('GET', `${YT}/channels?part=snippet,statistics,contentDetails&mine=true`, { token })).data.items || [])[0] || {};
      const out = { handle: acc.handle, followers: ch.statistics && !ch.statistics.hiddenSubscriberCount ? Number(ch.statistics.subscriberCount || 0) : null, recentPosts: [] };
      const uploads = (ch.contentDetails && ch.contentDetails.relatedPlaylists && ch.contentDetails.relatedPlaylists.uploads) || acc.extra.uploads;
      if (!uploads) return out;
      const items = (await http('GET', `${YT}/playlistItems?part=contentDetails&maxResults=20&playlistId=${encodeURIComponent(uploads)}`, { token })).data.items || [];
      const ids = items.map(i => i.contentDetails && i.contentDetails.videoId).filter(Boolean);
      if (!ids.length) return out;
      const vids = (await http('GET', `${YT}/videos?part=snippet,statistics&id=${ids.map(encodeURIComponent).join(',')}`, { token })).data.items || [];
      out.recentPosts = vids.map(v => ({ id: v.id, url: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`, text: String((v.snippet && v.snippet.title) || '').slice(0, 280), createdAt: v.snippet && v.snippet.publishedAt, likes: Number(v.statistics && v.statistics.likeCount || 0), comments: Number(v.statistics && v.statistics.commentCount || 0), shares: 0, views: Number(v.statistics && v.statistics.viewCount || 0) }));
      return out;
    }
  }
};

// ---------------------------------------------------------------------------
// Posting + scheduling
// ---------------------------------------------------------------------------
async function publishNow(email, p, content) {
  const token = await accessToken(email, p);
  const acc = getRecord(email, p);
  try {
    return await ADAPTERS[p].publish(token, acc, content);
  } catch (err) {
    const f = friendly(p, err);
    if (f.code === 'reconnect') markNeedsReconnect(email, p);
    throw f;
  }
}

function trimJobs(s) {
  const pending = s.jobs.filter(j => j.status === 'scheduled' || j.status === 'publishing');
  const done = s.jobs.filter(j => !(j.status === 'scheduled' || j.status === 'publishing')).slice(0, 500);
  s.jobs = [...pending, ...done].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

const mediaFile = (id, i) => path.join(jobMediaDir(), `${id}-${i}.bin`);
function removeJobMedia(job) {
  if (!/^[0-9a-f-]{36}$/.test(job.id)) return;
  (job.media || []).forEach((_, i) => fs.rmSync(mediaFile(job.id, i), { force: true }));
}

export async function createPost(email, input) {
  const p = input.platform;
  provider(p);
  const content = validatePostInput(p, input);
  const summary = { platform: p, text: content.text, thread: content.thread.length ? content.thread : undefined, media: content.media.map(m => ({ kind: m.kind, mime: m.mime, size: m.size })) };
  if (!input.scheduledAt) {
    const r = await publishNow(email, p, content);
    const store = ctx.readStore();
    const s = socialStore(store);
    s.jobs.unshift({ id: crypto.randomUUID(), email, ...summary, status: 'published', createdAt: new Date().toISOString(), publishedAt: new Date().toISOString(), remoteId: r.id, url: r.url, warning: r.warning, attempts: 1 });
    trimJobs(s);
    ctx.writeStore(store);
    analyticsCache.delete(`${email}|${p}`);
    return { status: 'published', id: r.id, url: r.url, warning: r.warning };
  }
  const when = new Date(input.scheduledAt);
  if (isNaN(when.getTime())) throw new SocialError('Invalid schedule time.');
  if (when.getTime() < Date.now() - 60_000) throw new SocialError('That time has already passed. Pick a future time.');
  if (when.getTime() > Date.now() + 365 * 86400_000) throw new SocialError('Posts can be scheduled up to one year ahead.');
  const a = getRecord(email, p);
  if (!a) throw new SocialError(`Connect ${provider(p).name} first.`, { status: 409, code: 'not_connected' });
  if (a.needsReconnect) throw reconnectError(p);
  const id = crypto.randomUUID();
  content.media.forEach((m, i) => fs.writeFileSync(mediaFile(id, i), m.data, { mode: 0o600 }));
  const store = ctx.readStore();
  const s = socialStore(store);
  s.jobs.unshift({ id, email, ...summary, status: 'scheduled', scheduledAt: when.toISOString(), createdAt: new Date().toISOString(), attempts: 0 });
  trimJobs(s);
  ctx.writeStore(store);
  return { status: 'scheduled', id, scheduledAt: when.toISOString() };
}

export function listPosts(email) {
  return socialStore(ctx.readStore()).jobs.filter(j => j.email === email).slice(0, 100).map(({ email: _e, ...j }) => j);
}

export function cancelPost(email, id) {
  const store = ctx.readStore();
  const job = socialStore(store).jobs.find(j => j.id === id && j.email === email);
  if (!job) throw new SocialError('Post not found.', { status: 404 });
  if (job.status !== 'scheduled') throw new SocialError(`This post is already ${job.status}.`, { status: 409 });
  job.status = 'cancelled';
  removeJobMedia(job);
  ctx.writeStore(store);
  return { status: 'cancelled' };
}

function recoverInterruptedJobs() {
  const store = ctx.readStore();
  let changed = false;
  for (const job of socialStore(store).jobs) {
    if (job.status === 'publishing') {
      job.status = 'failed';
      job.error = 'Interrupted by a server restart. Check your profile before re-posting.';
      removeJobMedia(job);
      changed = true;
    }
  }
  if (changed) ctx.writeStore(store);
}

let workerRunning = false;
export async function runDueJobs(now = Date.now()) {
  if (workerRunning) return 0;
  workerRunning = true;
  let processed = 0;
  try {
    for (;;) {
      const store = ctx.readStore();
      const job = socialStore(store).jobs
        .filter(j => j.status === 'scheduled' && Date.parse(j.scheduledAt) <= now && (!j.nextAttemptAt || Date.parse(j.nextAttemptAt) <= now))
        .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))[0];
      if (!job) break;
      if (ctx.isUserActive && !ctx.isUserActive(job.email)) {
        // Suspended, closed or deleted account: never publish on its behalf.
        job.status = 'cancelled';
        job.error = 'Not published: the SocialPulse account is suspended or closed.';
        removeJobMedia(job);
        ctx.writeStore(store);
        continue;
      }
      job.status = 'publishing';
      job.attempts = (job.attempts || 0) + 1;
      ctx.writeStore(store);

      let outcome;
      try {
        const media = (job.media || []).map((m, i) => {
          const f = mediaFile(job.id, i);
          if (!fs.existsSync(f)) throw new SocialError('The media for this scheduled post is missing.');
          return { ...m, data: fs.readFileSync(f) };
        });
        outcome = { ok: true, r: await publishNow(job.email, job.platform, { text: job.text, thread: job.thread || [], media }) };
      } catch (err) {
        outcome = { ok: false, err: friendly(job.platform, err) };
      }
      const s2 = ctx.readStore();
      const j2 = socialStore(s2).jobs.find(j => j.id === job.id);
      if (j2) {
        if (outcome.ok) {
          Object.assign(j2, { status: 'published', publishedAt: new Date().toISOString(), remoteId: outcome.r.id, url: outcome.r.url, warning: outcome.r.warning, error: undefined, nextAttemptAt: undefined });
          removeJobMedia(j2);
          analyticsCache.delete(`${j2.email}|${j2.platform}`);
        } else if (outcome.err.retryable && j2.attempts < MAX_ATTEMPTS) {
          j2.status = 'scheduled';
          j2.error = outcome.err.message;
          j2.nextAttemptAt = new Date(Date.now() + 2 ** j2.attempts * 60_000).toISOString();
        } else {
          j2.status = 'failed';
          j2.error = outcome.err.message;
          removeJobMedia(j2);
        }
        ctx.writeStore(s2);
      }
      processed += 1;
    }
  } finally {
    workerRunning = false;
  }
  return processed;
}

export function startSocialWorker() {
  const tick = () => runDueJobs().catch(err => console.error('[SocialPulse Social] Worker error:', err));
  setInterval(tick, WORKER_INTERVAL_MS);
  setTimeout(tick, 3_000);
}

// ---------------------------------------------------------------------------
// Analytics (cached: X and YouTube charge credits / quota per read)
// ---------------------------------------------------------------------------
const analyticsCache = new Map(); // "email|platform" -> { at, data }

export async function getAnalytics(p, email) {
  provider(p);
  const key = `${email}|${p}`;
  const hit = analyticsCache.get(key);
  if (hit && Date.now() - hit.at < ANALYTICS_TTL_MS) return hit.data;
  const token = await accessToken(email, p);
  const acc = getRecord(email, p);
  let data;
  try {
    data = { ...(await ADAPTERS[p].analytics(token, acc)), fetchedAt: new Date().toISOString() };
  } catch (err) {
    const f = friendly(p, err);
    if (f.code === 'reconnect') markNeedsReconnect(email, p);
    throw f;
  }
  analyticsCache.set(key, { at: Date.now(), data });
  return data;
}
