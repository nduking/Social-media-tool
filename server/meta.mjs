/**
 * Meta Graph API integration (Facebook Pages + Instagram professional accounts).
 *
 * Setup (developers.facebook.com):
 *   - Create an app (type "Business"), add "Facebook Login for Business" and "Instagram Graph API".
 *   - Valid OAuth redirect URI: <SP_PUBLIC_URL>/api/meta/oauth/callback
 *   - Deauthorize callback:     <SP_PUBLIC_URL>/api/meta/deauthorize
 *   - Data deletion callback:   <SP_PUBLIC_URL>/api/meta/data-deletion
 *   - Env: META_APP_ID, META_APP_SECRET (optional META_GRAPH_VERSION, META_LOGIN_CONFIG_ID)
 *   In Development mode only people with a role on the app can connect; App Review is needed for
 *   pages_manage_posts / instagram_content_publish before other users can.
 *
 * Flow: OAuth code -> long-lived user token -> Page tokens (+ linked Instagram account), stored
 * encrypted. Every Graph call carries appsecret_proof. Instagram fetches images from a public URL,
 * so images are served briefly from /api/meta/media/<random>.jpg and deleted after publishing.
 * Alt text is not sent to Meta (parameter support varies by API version; avoids rejected posts).
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { configureSecrets, encryptSecret, decryptSecret } from './secrets.mjs';

const APP_ID = process.env.META_APP_ID || '';
const APP_SECRET = process.env.META_APP_SECRET || '';
const VERSION = process.env.META_GRAPH_VERSION || 'v27.0';
const GRAPH = (process.env.META_GRAPH_BASE || 'https://graph.facebook.com').replace(/\/+$/, '');
const DIALOG = (process.env.META_DIALOG_BASE || 'https://www.facebook.com').replace(/\/+$/, '');
const LOGIN_CONFIG_ID = process.env.META_LOGIN_CONFIG_ID || '';
// Test-only: lets Instagram media URLs be http://localhost (Meta itself can't fetch those).
const ALLOW_INSECURE_MEDIA = process.env.META_ALLOW_INSECURE_MEDIA_URL === 'true' && process.env.NODE_ENV !== 'production';

const SCOPES = [
  'pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'business_management',
  'instagram_basic', 'instagram_content_publish'
];
const STATE_TTL_MS = 10 * 60_000;
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 3;
const WORKER_INTERVAL_MS = 20_000;
const LIMITS = {
  facebook: { text: 63_206, images: 10 },
  instagram: { text: 2_200, images: 10, hashtags: 30, mentions: 20 }
};
const MAX_IMAGE_BYTES = 8_000_000; // Instagram's JPEG limit; Facebook accepts larger but 8 MB is plenty

let ctx = null; // { readStore, writeStore, dataDir, isProduction, publicUrl }

export class MetaError extends Error {
  constructor(message, { status = 400, code = 'meta_error', retryable = false } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

class GraphError extends Error {
  constructor(status, e = {}) {
    super(e.error_user_msg || e.message || `Graph API HTTP ${status}`);
    this.status = status;
    this.code = e.code;
    this.subcode = e.error_subcode;
    this.type = e.type;
  }
}

export const isMetaConfigured = () => Boolean(APP_ID && APP_SECRET);

export function configureMeta({ readStore, writeStore, dataDir, isProduction, publicUrl, isUserActive }) {
  ctx = { readStore, writeStore, dataDir, isProduction, publicUrl: publicUrl.replace(/\/+$/, ''), isUserActive };
  configureSecrets({ dataDir, isProduction });
  fs.mkdirSync(mediaDir(), { recursive: true });
  fs.mkdirSync(jobMediaDir(), { recursive: true });
  recoverInterruptedJobs();
}

const mediaDir = () => path.join(ctx.dataDir, 'meta-public-media');
const jobMediaDir = () => path.join(ctx.dataDir, 'meta-job-media');

function metaStore(store) {
  if (!store.meta || typeof store.meta !== 'object') store.meta = { accounts: {}, jobs: [], deletions: {} };
  if (!store.meta.accounts || typeof store.meta.accounts !== 'object') store.meta.accounts = {};
  if (!Array.isArray(store.meta.jobs)) store.meta.jobs = [];
  if (!store.meta.deletions || typeof store.meta.deletions !== 'object') store.meta.deletions = {};
  return store.meta;
}

// ---------------------------------------------------------------------------
// Graph API client
// ---------------------------------------------------------------------------
const proof = (token) => crypto.createHmac('sha256', APP_SECRET).update(token).digest('hex');

async function graph(method, pathPart, { token, params = {}, form } = {}) {
  const url = new URL(`${GRAPH}/${VERSION}/${pathPart.replace(/^\/+/, '')}`);
  const query = { ...params };
  if (token) { query.access_token = token; query.appsecret_proof = proof(token); }
  let body;
  if (form) {
    body = form;
    if (token) { form.set('access_token', token); form.set('appsecret_proof', proof(token)); }
  } else if (method !== 'GET') {
    body = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]));
  }
  if (method === 'GET' || form) for (const [k, v] of Object.entries(form ? {} : query)) url.searchParams.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url, { method, body, signal: ctrl.signal, redirect: 'error' });
  } catch {
    throw new MetaError('Could not reach Meta. Please try again.', { status: 502, code: 'network', retryable: true });
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new GraphError(res.status, data.error || {});
  return data;
}

// Meta error codes -> user-facing errors. https://developers.facebook.com/docs/graph-api/guides/error-handling
function friendly(err) {
  if (err instanceof MetaError) return err;
  if (err instanceof GraphError) {
    if (err.code === 190) return new MetaError('Your Meta connection expired or was revoked. Reconnect Facebook/Instagram.', { status: 401, code: 'reconnect' });
    if ([4, 17, 32, 613, 80001, 80002].includes(err.code)) return new MetaError('Meta rate limit reached; will retry.', { status: 429, retryable: true });
    if ([1, 2].includes(err.code) || err.status >= 500) return new MetaError('Meta is having trouble right now; will retry.', { status: 502, retryable: true });
    if (err.code === 10 || (err.code >= 200 && err.code < 300)) return new MetaError(`Meta denied permission: ${err.message}`.slice(0, 300), { status: 403, code: 'permission' });
    if (err.code === 9004) return new MetaError('Instagram could not download the image. SP_PUBLIC_URL must be a public HTTPS address.', { status: 400 });
    if (err.code === 368) return new MetaError('Meta blocked this action as possibly abusive. Try again later.', { status: 403 });
    return new MetaError(`Meta rejected the request: ${err.message}`.slice(0, 300), { status: 400 });
  }
  return new MetaError('Unexpected error talking to Meta.', { status: 500, retryable: true });
}

// ---------------------------------------------------------------------------
// OAuth connect flow
// ---------------------------------------------------------------------------
const pendingStates = new Map(); // state -> { email, exp }
const redirectUri = () => `${ctx.publicUrl}/api/meta/oauth/callback`;

export function startConnect(email) {
  if (!isMetaConfigured()) throw new MetaError('Facebook/Instagram is not configured on this server (META_APP_ID / META_APP_SECRET).', { status: 503, code: 'not_configured' });
  const now = Date.now();
  for (const [k, v] of pendingStates) if (v.exp < now) pendingStates.delete(k);
  const state = crypto.randomBytes(24).toString('base64url');
  pendingStates.set(state, { email, exp: now + STATE_TTL_MS });
  const params = new URLSearchParams({ client_id: APP_ID, redirect_uri: redirectUri(), state, response_type: 'code' });
  if (LOGIN_CONFIG_ID) params.set('config_id', LOGIN_CONFIG_ID); else params.set('scope', SCOPES.join(','));
  return { url: `${DIALOG}/${VERSION}/dialog/oauth?${params}`, state, stateTtlSeconds: STATE_TTL_MS / 1000 };
}

// Returns the path to redirect the browser to after the callback.
// The user's session cookie is SameSite=Strict, so it isn't sent on Facebook's cross-site redirect
// back here. The user is identified by the server-side pending state, and the browser is bound to
// it by the SameSite=Lax state cookie (prevents login-CSRF / connecting someone else's account).
export async function finishConnect({ state, cookieState, code, error }) {
  const pending = state ? pendingStates.get(state) : null;
  if (state) pendingStates.delete(state);
  if (error) return '/index.html?meta_error=cancelled';
  if (!pending || pending.exp < Date.now() || !cookieState || !crypto.timingSafeEqual(Buffer.from(crypto.createHash('sha256').update(cookieState).digest()), Buffer.from(crypto.createHash('sha256').update(state).digest())) || !code) {
    return '/index.html?meta_error=invalid_state';
  }
  const email = pending.email;
  if (ctx.isUserActive && !ctx.isUserActive(email)) return '/index.html?meta_error=invalid_state';
  try {
    const short = await graph('GET', 'oauth/access_token', { params: { client_id: APP_ID, client_secret: APP_SECRET, redirect_uri: redirectUri(), code } });
    const long = await graph('GET', 'oauth/access_token', { params: { grant_type: 'fb_exchange_token', client_id: APP_ID, client_secret: APP_SECRET, fb_exchange_token: short.access_token } });
    const userToken = long.access_token;
    const me = await graph('GET', 'me', { token: userToken, params: { fields: 'id,name' } });
    const pages = [];
    let next = 'me/accounts';
    let params = { fields: 'id,name,category,access_token,tasks,instagram_business_account{id,username}', limit: 100 };
    for (let i = 0; next && i < 10; i++) {
      const r = await graph('GET', next, { token: userToken, params });
      for (const p of r.data || []) {
        pages.push({
          id: String(p.id),
          name: String(p.name || 'Page').slice(0, 120),
          category: p.category || '',
          token: encryptSecret(p.access_token),
          canPost: !Array.isArray(p.tasks) || p.tasks.includes('CREATE_CONTENT'),
          ig: p.instagram_business_account ? { id: String(p.instagram_business_account.id), username: p.instagram_business_account.username || '' } : null
        });
      }
      const after = r.paging && r.paging.cursors && r.paging.next ? r.paging.cursors.after : null;
      next = after ? 'me/accounts' : null;
      params = { ...params, after };
    }
    if (!pages.length) return '/index.html?meta_error=no_pages';
    const firstPostable = pages.find(p => p.canPost) || pages[0];
    const withIg = pages.find(p => p.ig && p.canPost);
    const store = ctx.readStore();
    metaStore(store).accounts[email] = {
      userId: String(me.id),
      userName: String(me.name || '').slice(0, 120),
      userToken: encryptSecret(userToken),
      userTokenExpiresAt: long.expires_in ? new Date(Date.now() + long.expires_in * 1000).toISOString() : null,
      pages,
      selectedPageId: firstPostable.id,
      selectedIgPageId: withIg ? withIg.id : null,
      connectedAt: new Date().toISOString(),
      needsReconnect: false
    };
    ctx.writeStore(store);
    return '/index.html?meta=connected';
  } catch (err) {
    console.error('[SocialPulse Meta] connect failed:', err.message);
    return `/index.html?meta_error=${friendly(err).code === 'permission' ? 'permissions' : 'provider_error'}`;
  }
}

export function getAccount(email) {
  const a = metaStore(ctx.readStore()).accounts[email];
  if (!a) return { connected: false, configured: isMetaConfigured() };
  const page = a.pages.find(p => p.id === a.selectedPageId) || null;
  const igPage = a.pages.find(p => p.id === a.selectedIgPageId) || null;
  return {
    configured: isMetaConfigured(),
    connected: true,
    needsReconnect: !!a.needsReconnect,
    userName: a.userName,
    connectedAt: a.connectedAt,
    pages: a.pages.map(p => ({ id: p.id, name: p.name, canPost: p.canPost, instagram: p.ig ? { id: p.ig.id, username: p.ig.username } : null })),
    facebookPage: page ? { id: page.id, name: page.name, canPost: page.canPost } : null,
    instagram: igPage && igPage.ig ? { id: igPage.ig.id, username: igPage.ig.username, pageId: igPage.id } : null
  };
}

export function selectTargets(email, { pageId, igPageId }) {
  const store = ctx.readStore();
  const a = metaStore(store).accounts[email];
  if (!a) throw new MetaError('Connect Facebook/Instagram first.', { status: 409, code: 'not_connected' });
  if (pageId !== undefined) {
    const p = a.pages.find(x => x.id === String(pageId));
    if (!p) throw new MetaError('That Page is not part of your connection.', { status: 404 });
    a.selectedPageId = p.id;
  }
  if (igPageId !== undefined) {
    const p = a.pages.find(x => x.id === String(igPageId) && x.ig);
    if (!p) throw new MetaError('That Instagram account is not part of your connection.', { status: 404 });
    a.selectedIgPageId = p.id;
  }
  ctx.writeStore(store);
  return getAccount(email);
}

export function disconnect(email) {
  const store = ctx.readStore();
  const m = metaStore(store);
  const account = m.accounts[email];
  delete m.accounts[email];
  for (const job of m.jobs) {
    if (job.email === email && job.status === 'scheduled') {
      job.status = 'cancelled';
      job.error = 'Facebook/Instagram disconnected.';
      removeJobMedia(job.id);
    }
  }
  ctx.writeStore(store);
  // Best effort: also remove the app's permissions at Meta, so the stored tokens are dead everywhere.
  let token = null;
  try { token = account && isMetaConfigured() ? decryptSecret(account.userToken) : null; } catch { /* unreadable */ }
  if (token) graph('DELETE', 'me/permissions', { token }).catch(err => console.error('[SocialPulse Meta] permission revoke failed:', err.message));
}

function markNeedsReconnect(email) {
  const store = ctx.readStore();
  const a = metaStore(store).accounts[email];
  if (a) { a.needsReconnect = true; ctx.writeStore(store); }
}

function target(email, platform) {
  const a = metaStore(ctx.readStore()).accounts[email];
  if (!a) throw new MetaError('Connect Facebook/Instagram first.', { status: 409, code: 'not_connected' });
  if (a.needsReconnect) throw new MetaError('Your Meta connection expired or was revoked. Reconnect Facebook/Instagram.', { status: 401, code: 'reconnect' });
  const pageId = platform === 'instagram' ? a.selectedIgPageId : a.selectedPageId;
  const page = a.pages.find(p => p.id === pageId);
  if (!page) throw new MetaError(platform === 'instagram' ? 'No Instagram professional account is linked to your Facebook Pages.' : 'No Facebook Page selected.', { status: 409, code: 'no_target' });
  if (!page.canPost) throw new MetaError(`You don't have permission to create content on "${page.name}".`, { status: 403 });
  let token;
  try { token = decryptSecret(page.token); } catch {
    markNeedsReconnect(email);
    throw new MetaError('Your Meta connection needs to be renewed. Reconnect Facebook/Instagram.', { status: 401, code: 'reconnect' });
  }
  return { page, token, igId: page.ig ? page.ig.id : null };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------
export function validatePostInput(platform, { text, images }) {
  if (platform !== 'facebook' && platform !== 'instagram') throw new MetaError('Platform must be facebook or instagram.');
  const t = String(text || '').replace(/\r\n/g, '\n').trim();
  const imgs = Array.isArray(images) ? images : [];
  const lim = LIMITS[platform];
  if (platform === 'facebook' && !t && !imgs.length) throw new MetaError('Write some text or attach an image.');
  if (platform === 'instagram' && !imgs.length) throw new MetaError('Instagram posts need at least one image.');
  if (Array.from(t).length > lim.text) throw new MetaError(`${platform === 'instagram' ? 'Instagram captions' : 'Facebook posts'} are limited to ${lim.text.toLocaleString()} characters.`);
  if (platform === 'instagram') {
    const tags = (t.match(/(^|\s)#[\p{L}\p{N}_]+/gu) || []).length;
    const mentions = (t.match(/(^|\s)@[\w.]+/g) || []).length;
    if (tags > LIMITS.instagram.hashtags) throw new MetaError(`Instagram allows at most ${LIMITS.instagram.hashtags} hashtags (this caption has ${tags}).`);
    if (mentions > LIMITS.instagram.mentions) throw new MetaError(`Instagram allows at most ${LIMITS.instagram.mentions} @mentions.`);
  }
  if (imgs.length > lim.images) throw new MetaError(`At most ${lim.images} images per post.`);
  const parsed = imgs.map((img, i) => {
    const m = /^data:(image\/(?:jpeg|png|gif|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(img && img.dataUrl || ''));
    if (!m) throw new MetaError(`Image ${i + 1} must be a JPEG, PNG, GIF or WebP.`);
    if (platform === 'instagram' && m[1] !== 'image/jpeg') throw new MetaError(`Instagram only accepts JPEG images (image ${i + 1} is ${m[1].split('/')[1].toUpperCase()}).`);
    const bytes = Buffer.from(m[2], 'base64');
    if (bytes.length > MAX_IMAGE_BYTES) throw new MetaError(`Image ${i + 1} is larger than 8 MB.`);
    return { mime: m[1], data: bytes.toString('base64'), alt: String(img.alt || '').slice(0, 1000) };
  });
  if (platform === 'instagram') {
    const u = new URL(ctx.publicUrl);
    const localHost = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname) || u.hostname.endsWith('.local');
    if (!ALLOW_INSECURE_MEDIA && (u.protocol !== 'https:' || localHost)) {
      throw new MetaError('Instagram downloads images from a public address, but this server runs on ' + ctx.publicUrl + '. Set SP_PUBLIC_URL to a public HTTPS URL (e.g. via an ngrok / Cloudflare tunnel) to post to Instagram.', { status: 409, code: 'public_url_required' });
    }
  }
  return { text: t, images: parsed };
}

// ---------------------------------------------------------------------------
// Temporary public media for Instagram (Meta fetches image_url)
// ---------------------------------------------------------------------------
function exposeImage(img) {
  const name = `${crypto.randomBytes(24).toString('base64url')}.jpg`;
  fs.writeFileSync(path.join(mediaDir(), name), Buffer.from(img.data, 'base64'), { mode: 0o600 });
  return { name, url: `${ctx.publicUrl}/api/meta/media/${name}` };
}

export function readPublicMedia(name) {
  if (!/^[A-Za-z0-9_-]{32}\.jpg$/.test(name)) return null;
  const f = path.join(mediaDir(), name);
  if (!fs.existsSync(f)) return null;
  if (Date.now() - fs.statSync(f).mtimeMs > 24 * 3600_000) { fs.rmSync(f, { force: true }); return null; }
  return fs.readFileSync(f);
}

function removePublicMedia(names) {
  for (const n of names) fs.rmSync(path.join(mediaDir(), n), { force: true });
}

// ---------------------------------------------------------------------------
// Publishing
// ---------------------------------------------------------------------------
async function publishFacebook(t, { text, images }) {
  let postId;
  if (images.length) {
    const ids = [];
    for (const img of images) {
      const form = new FormData();
      form.set('source', new Blob([Buffer.from(img.data, 'base64')], { type: img.mime }), 'image');
      form.set('published', 'false');
      const r = await graph('POST', `${t.page.id}/photos`, { token: t.token, form });
      ids.push(r.id);
    }
    const params = { attached_media: ids.map(id => ({ media_fbid: id })) };
    if (text) params.message = text;
    postId = (await graph('POST', `${t.page.id}/feed`, { token: t.token, params })).id;
  } else {
    const params = { message: text };
    const link = (text.match(/https?:\/\/[^\s<>"']+/) || [])[0];
    if (link) params.link = link.replace(/[.,;:!?)\]}'"]+$/, '');
    postId = (await graph('POST', `${t.page.id}/feed`, { token: t.token, params })).id;
  }
  let url = `https://www.facebook.com/${postId}`;
  try {
    const p = await graph('GET', postId, { token: t.token, params: { fields: 'permalink_url' } });
    if (p.permalink_url) url = p.permalink_url;
  } catch { /* permalink is best effort */ }
  return { id: postId, url };
}

async function waitForContainer(t, containerId) {
  // Instagram processes media asynchronously; poll status_code until FINISHED.
  for (let i = 0; i < 20; i++) {
    const s = await graph('GET', containerId, { token: t.token, params: { fields: 'status_code,status' } });
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new MetaError(`Instagram could not process the media (${s.status || s.status_code}).`);
    await new Promise(r => setTimeout(r, 1500));
  }
  throw new MetaError('Instagram is still processing the media; will retry.', { status: 504, retryable: true });
}

async function publishInstagram(t, { text, images }) {
  if (!t.igId) throw new MetaError('No Instagram professional account is linked to your Facebook Pages.', { status: 409, code: 'no_target' });
  const exposed = images.map(exposeImage);
  try {
    let containerId;
    if (exposed.length === 1) {
      containerId = (await graph('POST', `${t.igId}/media`, { token: t.token, params: { image_url: exposed[0].url, caption: text } })).id;
    } else {
      const children = [];
      for (let i = 0; i < exposed.length; i++) {
        const c = await graph('POST', `${t.igId}/media`, { token: t.token, params: { image_url: exposed[i].url, is_carousel_item: 'true' } });
        await waitForContainer(t, c.id);
        children.push(c.id);
      }
      containerId = (await graph('POST', `${t.igId}/media`, { token: t.token, params: { media_type: 'CAROUSEL', children: children.join(','), caption: text } })).id;
    }
    await waitForContainer(t, containerId);
    const mediaId = (await graph('POST', `${t.igId}/media_publish`, { token: t.token, params: { creation_id: containerId } })).id;
    let url = 'https://www.instagram.com/';
    try {
      const m = await graph('GET', mediaId, { token: t.token, params: { fields: 'permalink' } });
      if (m.permalink) url = m.permalink;
    } catch { /* best effort */ }
    return { id: mediaId, url };
  } finally {
    removePublicMedia(exposed.map(e => e.name));
  }
}

async function publishNow(email, platform, content) {
  const t = target(email, platform);
  try {
    return platform === 'instagram' ? await publishInstagram(t, content) : await publishFacebook(t, content);
  } catch (err) {
    const f = friendly(err);
    if (f.code === 'reconnect') markNeedsReconnect(email);
    throw f;
  }
}

export async function createPost(email, input) {
  const platform = input.platform;
  const content = validatePostInput(platform, input);
  const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;
  if (!scheduledAt) {
    const r = await publishNow(email, platform, content);
    const store = ctx.readStore();
    metaStore(store).jobs.unshift({ id: crypto.randomUUID(), email, platform, text: content.text, imageCount: content.images.length, status: 'published', createdAt: new Date().toISOString(), publishedAt: new Date().toISOString(), remoteId: r.id, url: r.url, attempts: 1 });
    trimJobs(store);
    ctx.writeStore(store);
    return { status: 'published', id: r.id, url: r.url };
  }
  if (isNaN(scheduledAt.getTime())) throw new MetaError('Invalid schedule time.');
  if (scheduledAt.getTime() < Date.now() - 60_000) throw new MetaError('That time has already passed. Pick a future time.');
  if (scheduledAt.getTime() > Date.now() + 365 * 86400_000) throw new MetaError('Posts can be scheduled up to one year ahead.');
  target(email, platform); // validate the connection now, not at publish time
  const id = crypto.randomUUID();
  if (content.images.length) fs.writeFileSync(path.join(jobMediaDir(), `${id}.json`), JSON.stringify(content.images), { mode: 0o600 });
  const store = ctx.readStore();
  metaStore(store).jobs.unshift({ id, email, platform, text: content.text, imageCount: content.images.length, status: 'scheduled', scheduledAt: scheduledAt.toISOString(), createdAt: new Date().toISOString(), attempts: 0 });
  trimJobs(store);
  ctx.writeStore(store);
  return { status: 'scheduled', id, scheduledAt: scheduledAt.toISOString() };
}

function trimJobs(store) {
  const m = metaStore(store);
  const pending = m.jobs.filter(j => j.status === 'scheduled' || j.status === 'publishing');
  const done = m.jobs.filter(j => !(j.status === 'scheduled' || j.status === 'publishing')).slice(0, 500);
  m.jobs = [...pending, ...done].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export function listPosts(email) {
  return metaStore(ctx.readStore()).jobs.filter(j => j.email === email).slice(0, 100).map(({ email: _e, ...j }) => j);
}

export function cancelPost(email, id) {
  const store = ctx.readStore();
  const job = metaStore(store).jobs.find(j => j.id === id && j.email === email);
  if (!job) throw new MetaError('Post not found.', { status: 404 });
  if (job.status !== 'scheduled') throw new MetaError(`This post is already ${job.status}.`, { status: 409 });
  job.status = 'cancelled';
  removeJobMedia(id);
  ctx.writeStore(store);
  return { status: 'cancelled' };
}

function removeJobMedia(id) {
  if (/^[0-9a-f-]{36}$/.test(id)) fs.rmSync(path.join(jobMediaDir(), `${id}.json`), { force: true });
}

// ---------------------------------------------------------------------------
// Scheduler worker
// ---------------------------------------------------------------------------
function recoverInterruptedJobs() {
  const store = ctx.readStore();
  let changed = false;
  for (const job of metaStore(store).jobs) {
    if (job.status === 'publishing') {
      job.status = 'failed';
      job.error = 'Interrupted by a server restart. Check your Page/Instagram before re-posting.';
      changed = true;
    }
  }
  if (changed) ctx.writeStore(store);
  // Drop public media older than a day (left over from crashes).
  for (const f of fs.readdirSync(mediaDir())) {
    const p = path.join(mediaDir(), f);
    if (Date.now() - fs.statSync(p).mtimeMs > 24 * 3600_000) fs.rmSync(p, { force: true });
  }
}

let workerRunning = false;
export async function runDueJobs(now = Date.now()) {
  if (workerRunning) return 0;
  workerRunning = true;
  let processed = 0;
  try {
    for (;;) {
      const store = ctx.readStore();
      const job = metaStore(store).jobs
        .filter(j => j.status === 'scheduled' && Date.parse(j.scheduledAt) <= now && (!j.nextAttemptAt || Date.parse(j.nextAttemptAt) <= now))
        .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))[0];
      if (!job) break;
      if (ctx.isUserActive && !ctx.isUserActive(job.email)) {
        // Suspended, closed or deleted account: never publish on its behalf.
        job.status = 'cancelled';
        job.error = 'Not published: the SocialPulse account is suspended or closed.';
        removeJobMedia(job.id);
        ctx.writeStore(store);
        continue;
      }
      job.status = 'publishing';
      job.attempts = (job.attempts || 0) + 1;
      ctx.writeStore(store);

      let images = [];
      try { if (job.imageCount) images = JSON.parse(fs.readFileSync(path.join(jobMediaDir(), `${job.id}.json`), 'utf8')); } catch { /* missing */ }
      let outcome;
      try {
        if (job.imageCount && !images.length) throw new MetaError('The images for this scheduled post are missing.');
        outcome = { ok: true, r: await publishNow(job.email, job.platform, { text: job.text, images }) };
      } catch (err) {
        outcome = { ok: false, err: friendly(err) };
      }
      const s2 = ctx.readStore();
      const j2 = metaStore(s2).jobs.find(j => j.id === job.id);
      if (j2) {
        if (outcome.ok) {
          Object.assign(j2, { status: 'published', publishedAt: new Date().toISOString(), remoteId: outcome.r.id, url: outcome.r.url, error: undefined, nextAttemptAt: undefined });
          removeJobMedia(job.id);
        } else if (outcome.err.retryable && j2.attempts < MAX_ATTEMPTS) {
          j2.status = 'scheduled';
          j2.error = outcome.err.message;
          j2.nextAttemptAt = new Date(Date.now() + 2 ** j2.attempts * 60_000).toISOString();
        } else {
          j2.status = 'failed';
          j2.error = outcome.err.message;
          removeJobMedia(job.id);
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

export function startMetaWorker() {
  const tick = () => runDueJobs().catch(err => console.error('[SocialPulse Meta] Worker error:', err));
  setInterval(tick, WORKER_INTERVAL_MS);
  setTimeout(tick, 2_500);
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------
export async function getAnalytics(email) {
  const a = metaStore(ctx.readStore()).accounts[email];
  if (!a) throw new MetaError('Connect Facebook/Instagram first.', { status: 409, code: 'not_connected' });
  const out = { facebook: null, instagram: null, fetchedAt: new Date().toISOString() };
  try {
    const page = a.pages.find(p => p.id === a.selectedPageId);
    if (page) {
      const token = decryptSecret(page.token);
      const [info, feed] = await Promise.all([
        graph('GET', page.id, { token, params: { fields: 'name,followers_count,fan_count' } }),
        graph('GET', `${page.id}/published_posts`, { token, params: { fields: 'id,message,created_time,permalink_url,shares,reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0)', limit: 20 } })
      ]);
      const posts = (feed.data || []).map(p => ({
        id: p.id, url: p.permalink_url || `https://www.facebook.com/${p.id}`, text: String(p.message || '').slice(0, 280), createdAt: p.created_time,
        reactions: (p.reactions && p.reactions.summary && p.reactions.summary.total_count) || 0,
        comments: (p.comments && p.comments.summary && p.comments.summary.total_count) || 0,
        shares: (p.shares && p.shares.count) || 0
      }));
      out.facebook = { pageName: info.name || page.name, followers: info.followers_count ?? info.fan_count ?? 0, recentPosts: posts };
    }
    const igPage = a.pages.find(p => p.id === a.selectedIgPageId && p.ig);
    if (igPage) {
      const token = decryptSecret(igPage.token);
      const [info, media] = await Promise.all([
        graph('GET', igPage.ig.id, { token, params: { fields: 'username,followers_count,media_count' } }),
        graph('GET', `${igPage.ig.id}/media`, { token, params: { fields: 'id,caption,timestamp,permalink,like_count,comments_count,media_type', limit: 20 } })
      ]);
      out.instagram = {
        username: info.username || igPage.ig.username,
        followers: info.followers_count || 0,
        mediaCount: info.media_count || 0,
        recentPosts: (media.data || []).map(m => ({ id: m.id, url: m.permalink, text: String(m.caption || '').slice(0, 280), createdAt: m.timestamp, likes: m.like_count || 0, comments: m.comments_count || 0, type: m.media_type }))
      };
    }
  } catch (err) {
    const f = friendly(err);
    if (f.code === 'reconnect') markNeedsReconnect(email);
    throw f;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Meta platform callbacks (required for App Review)
// ---------------------------------------------------------------------------
function parseSignedRequest(signed) {
  const [sig, payload] = String(signed || '').split('.');
  if (!sig || !payload || !APP_SECRET) return null;
  const expected = crypto.createHmac('sha256', APP_SECRET).update(payload).digest();
  const given = Buffer.from(sig.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.algorithm === 'HMAC-SHA256' ? data : null;
  } catch { return null; }
}

function removeByMetaUserId(userId) {
  const store = ctx.readStore();
  const m = metaStore(store);
  let removed = 0;
  for (const [email, acct] of Object.entries(m.accounts)) {
    if (acct.userId === String(userId)) {
      delete m.accounts[email];
      removed += 1;
      for (const job of m.jobs) if (job.email === email && job.status === 'scheduled') { job.status = 'cancelled'; job.error = 'App removed in Facebook settings.'; removeJobMedia(job.id); }
    }
  }
  ctx.writeStore(store);
  return removed;
}

// Called by Meta when a user removes the app from their Facebook settings.
export function handleDeauthorize(signedRequest) {
  const data = parseSignedRequest(signedRequest);
  if (!data || !data.user_id) throw new MetaError('Invalid signed_request', { status: 400 });
  removeByMetaUserId(data.user_id);
  return { ok: true };
}

// Called by Meta when a user requests deletion of their data.
export function handleDataDeletion(signedRequest) {
  const data = parseSignedRequest(signedRequest);
  if (!data || !data.user_id) throw new MetaError('Invalid signed_request', { status: 400 });
  removeByMetaUserId(data.user_id);
  const code = crypto.randomBytes(12).toString('hex');
  const store = ctx.readStore();
  metaStore(store).deletions[code] = { completedAt: new Date().toISOString() };
  ctx.writeStore(store);
  return { url: `${ctx.publicUrl}/api/meta/data-deletion/status?code=${code}`, confirmation_code: code };
}

export function deletionStatus(code) {
  const d = metaStore(ctx.readStore()).deletions[String(code || '')];
  return d ? { status: 'completed', completedAt: d.completedAt } : null;
}
