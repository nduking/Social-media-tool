import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  configureBluesky, startBlueskyWorker, BlueskyError,
  connectAccount as bskyConnect, disconnectAccount as bskyDisconnect, getAccount as bskyGetAccount,
  createPost as bskyCreatePost, listPosts as bskyListPosts, cancelPost as bskyCancelPost,
  getAnalytics as bskyGetAnalytics
} from './bluesky.mjs';
import {
  configureMeta, startMetaWorker, MetaError, isMetaConfigured,
  startConnect as metaStartConnect, finishConnect as metaFinishConnect, getAccount as metaGetAccount,
  selectTargets as metaSelectTargets, disconnect as metaDisconnect, createPost as metaCreatePost,
  listPosts as metaListPosts, cancelPost as metaCancelPost, getAnalytics as metaGetAnalytics,
  readPublicMedia as metaReadPublicMedia, handleDeauthorize as metaDeauthorize,
  handleDataDeletion as metaDataDeletion, deletionStatus as metaDeletionStatus
} from './meta.mjs';
import {
  configureSocial, startSocialWorker, SocialError, SOCIAL_PLATFORMS,
  startConnect as socialStartConnect, finishConnect as socialFinishConnect, getAccounts as socialGetAccounts,
  updateSettings as socialUpdateSettings, disconnect as socialDisconnect, createPost as socialCreatePost,
  listPosts as socialListPosts, cancelPost as socialCancelPost, getAnalytics as socialGetAnalytics
} from './social.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const PORT = Number(process.env.SP_DEV_PORT || process.env.PORT) || 8080;

// Admin credentials: there are no hardcoded defaults.
// - SP_ADMIN_EMAIL / SP_ADMIN_PASSWORD must be set in production (server refuses to start otherwise).
// - In local dev, if SP_ADMIN_PASSWORD is unset, a random one-time password is generated and printed at startup.
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ADMIN_EMAIL = (process.env.SP_ADMIN_EMAIL || 'admin@socialpulse.io').trim().toLowerCase();
let ADMIN_PASSWORD = process.env.SP_ADMIN_PASSWORD || '';
if (!ADMIN_PASSWORD) {
  if (IS_PRODUCTION) {
    console.error('[SocialPulse] SP_ADMIN_PASSWORD must be set in production. Refusing to start.');
    process.exit(1);
  }
  ADMIN_PASSWORD = crypto.randomBytes(12).toString('base64url');
  console.warn(`[SocialPulse] SP_ADMIN_PASSWORD not set. Generated dev admin password for ${ADMIN_EMAIL}: ${ADMIN_PASSWORD}`);
} else if (ADMIN_PASSWORD.length < 12) {
  console.error('[SocialPulse] SP_ADMIN_PASSWORD must be at least 12 characters. Refusing to start.');
  process.exit(1);
}
const SESSION_SECRET = process.env.SP_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Admin sessions: random, expiring, revocable tokens (in-memory; cleared on restart).
const ADMIN_SESSION_TTL_MS = 8 * 3600_000;
const adminSessions = new Map(); // token -> expiresAt

function issueAdminSession() {
  const token = crypto.randomBytes(32).toString('base64url');
  adminSessions.set(token, Date.now() + ADMIN_SESSION_TTL_MS);
  return token;
}

function isValidAdminToken(token) {
  if (!token) return false;
  const exp = adminSessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

// Constant-time string comparison that does not leak length.
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const MIN_PASSWORD_LENGTH = 8;

// Session tokens live in HttpOnly cookies so page scripts (and any injected XSS) cannot read them.
const ADMIN_COOKIE = 'sp_admin_token';
const USER_COOKIE = 'sp_user_token';
const USER_SESSION_TTL_MS = 7 * 24 * 3600_000;
const COOKIE_SECURE = IS_PRODUCTION || process.env.SP_COOKIE_SECURE === 'true';

function parseCookies(req) {
  const out = {};
  const header = String(req.headers.cookie || '');
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    if (!key) continue;
    try { out[key] = decodeURIComponent(part.slice(idx + 1).trim()); } catch { /* skip malformed */ }
  }
  return out;
}

function sessionCookie(name, value, maxAgeMs) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/api',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`
  ];
  if (COOKIE_SECURE) attrs.push('Secure');
  return attrs.join('; ');
}

function clearCookie(name) {
  return `${name}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`;
}

// ============================================================================
// OAuth 2.0 / OpenID Connect sign-in (Google & Microsoft)
// Authorization Code flow + PKCE (S256) + state (bound to the browser via cookie) + nonce.
// Configure via env vars; a provider is enabled only when its client ID and secret are set:
//   SP_PUBLIC_URL            e.g. https://app.example.com (default http://localhost:PORT)
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
//   MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET, MICROSOFT_TENANT (default "common")
// Redirect URI to register with each provider: <SP_PUBLIC_URL>/api/auth/<google|microsoft>/callback
// ============================================================================
const PUBLIC_URL = (process.env.SP_PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const MICROSOFT_TENANT = process.env.MICROSOFT_TENANT || 'common';
const OAUTH_STATE_COOKIE = 'sp_oauth_state';
const OAUTH_STATE_TTL_MS = 10 * 60_000;

const OAUTH_PROVIDERS = {
  google: {
    label: 'Google',
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    extraParams: { prompt: 'select_account' },
    isValidIssuer: (iss) => iss === 'https://accounts.google.com' || iss === 'accounts.google.com'
  },
  microsoft: {
    label: 'Microsoft',
    clientId: process.env.MICROSOFT_CLIENT_ID || '',
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET || '',
    authorizeUrl: `https://login.microsoftonline.com/${encodeURIComponent(MICROSOFT_TENANT)}/oauth2/v2.0/authorize`,
    tokenUrl: `https://login.microsoftonline.com/${encodeURIComponent(MICROSOFT_TENANT)}/oauth2/v2.0/token`,
    scope: 'openid email profile',
    extraParams: { prompt: 'select_account' },
    // Multi-tenant issuer is tenant-specific: https://login.microsoftonline.com/{tid}/v2.0
    isValidIssuer: (iss, claims) =>
      typeof claims.tid === 'string' && /^[0-9a-f-]{36}$/i.test(claims.tid) &&
      iss === `https://login.microsoftonline.com/${claims.tid}/v2.0` &&
      (MICROSOFT_TENANT === 'common' || MICROSOFT_TENANT === 'organizations' ||
       MICROSOFT_TENANT === 'consumers' || MICROSOFT_TENANT === claims.tid)
  }
};

function isOAuthProviderEnabled(key) {
  const p = OAUTH_PROVIDERS[key];
  return Boolean(p && p.clientId && p.clientSecret);
}

const pendingOAuth = new Map(); // state -> { provider, verifier, nonce, plan, exp }

function prunePendingOAuth() {
  const now = Date.now();
  for (const [k, v] of pendingOAuth) if (v.exp < now) pendingOAuth.delete(k);
  // Bound memory if someone floods /start
  while (pendingOAuth.size > 10_000) pendingOAuth.delete(pendingOAuth.keys().next().value);
}

function oauthRedirectUri(providerKey) {
  return `${PUBLIC_URL}/api/auth/${providerKey}/callback`;
}

function decodeJwtPayload(jwt) {
  const parts = String(jwt || '').split('.');
  if (parts.length !== 3) throw new Error('Malformed ID token');
  return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
}

function redirect(res, location, cookies = []) {
  res.writeHead(302, { Location: location, 'Cache-Control': 'no-store', ...(cookies.length ? { 'Set-Cookie': cookies } : {}) });
  res.end();
}

function oauthFail(res, code) {
  // Only fixed error codes are reflected (no attacker-controlled text in the URL).
  return redirect(res, `/landing.html?oauth_error=${encodeURIComponent(code)}`, [
    `${OAUTH_STATE_COOKIE}=; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`
  ]);
}

function startOAuth(res, providerKey, url) {
  const p = OAUTH_PROVIDERS[providerKey];
  if (!isOAuthProviderEnabled(providerKey)) return oauthFail(res, 'not_configured');
  prunePendingOAuth();
  const state = crypto.randomBytes(24).toString('base64url');
  const nonce = crypto.randomBytes(24).toString('base64url');
  const verifier = crypto.randomBytes(48).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const plan = str(url.searchParams.get('plan'), 64);
  pendingOAuth.set(state, { provider: providerKey, verifier, nonce, plan, exp: Date.now() + OAUTH_STATE_TTL_MS });

  const params = new URLSearchParams({
    client_id: p.clientId,
    redirect_uri: oauthRedirectUri(providerKey),
    response_type: 'code',
    scope: p.scope,
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    ...p.extraParams
  });
  // SameSite=Lax (not Strict) so the cookie is sent on the provider's top-level redirect back to us.
  const stateCookie = `${OAUTH_STATE_COOKIE}=${state}; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=${OAUTH_STATE_TTL_MS / 1000}${COOKIE_SECURE ? '; Secure' : ''}`;
  return redirect(res, `${p.authorizeUrl}?${params}`, [stateCookie]);
}

async function exchangeCodeForIdentity(providerKey, code, pending) {
  const p = OAUTH_PROVIDERS[providerKey];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  let tokenRes;
  try {
    tokenRes = await fetch(p.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: oauthRedirectUri(providerKey),
        client_id: p.clientId,
        client_secret: p.clientSecret,
        code_verifier: pending.verifier
      }),
      signal: ctrl.signal
    });
  } finally {
    clearTimeout(timer);
  }
  const data = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !data.id_token) throw new Error(`Token exchange failed (${tokenRes.status})`);

  // The ID token was received directly from the provider's token endpoint over TLS using our
  // client secret, so per OIDC Core §3.1.3.7(6) TLS server validation may stand in for a JWS
  // signature check. All remaining claim checks are enforced below.
  const claims = decodeJwtPayload(data.id_token);
  const now = Math.floor(Date.now() / 1000);
  const audOk = Array.isArray(claims.aud) ? claims.aud.includes(p.clientId) : claims.aud === p.clientId;
  if (!audOk) throw new Error('ID token audience mismatch');
  if (!p.isValidIssuer(claims.iss, claims)) throw new Error('ID token issuer mismatch');
  if (typeof claims.exp !== 'number' || claims.exp < now - 60) throw new Error('ID token expired');
  if (!claims.nonce || !safeEqual(claims.nonce, pending.nonce)) throw new Error('ID token nonce mismatch');
  if (!claims.sub) throw new Error('ID token missing subject');

  let email = '';
  let emailVerified = false;
  if (providerKey === 'google') {
    email = String(claims.email || '').trim().toLowerCase();
    emailVerified = claims.email_verified === true || claims.email_verified === 'true';
  } else {
    // Microsoft's email claim is not guaranteed to be verified (it can be set by any tenant admin).
    email = String(claims.email || claims.preferred_username || '').trim().toLowerCase();
    emailVerified = false;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Provider did not return an email');

  return {
    identityKey: `${claims.iss}|${claims.sub}`,
    email: email.slice(0, 160),
    emailVerified,
    name: String(claims.name || claims.given_name || email.split('@')[0]).trim().slice(0, 80)
  };
}

async function finishOAuth(req, res, providerKey, url) {
  const state = str(url.searchParams.get('state'), 200);
  const code = str(url.searchParams.get('code'), 4096);
  const cookieState = parseCookies(req)[OAUTH_STATE_COOKIE] || '';
  if (url.searchParams.get('error')) return oauthFail(res, 'cancelled');

  const pending = state ? pendingOAuth.get(state) : null;
  if (state) pendingOAuth.delete(state); // single use
  // state must match both the server-side record and this browser's cookie (prevents login CSRF).
  if (!pending || !cookieState || !safeEqual(cookieState, state) ||
      pending.provider !== providerKey || pending.exp < Date.now() || !code) {
    return oauthFail(res, 'invalid_state');
  }

  let identity;
  try {
    identity = await exchangeCodeForIdentity(providerKey, code, pending);
  } catch (err) {
    console.error(`[SocialPulse OAuth] ${providerKey} sign-in failed:`, err.message);
    return oauthFail(res, 'provider_error');
  }

  purgeOrphanIntegrations(identity.email); // before the read-modify-write below
  const store = readStore();
  let passwordRemoved = false;
  let cust = store.customers.find(c => c.oauth && c.oauth[providerKey] === identity.identityKey);
  if (!cust) {
    const byEmail = store.customers.find(c => String(c.email || '').toLowerCase() === identity.email);
    if (byEmail) {
      // Link to an existing account only when the provider vouches for the email.
      if (!identity.emailVerified) return oauthFail(res, 'account_exists');
      cust = byEmail;
      cust.oauth = { ...(cust.oauth || {}), [providerKey]: identity.identityKey };
      if (cust.emailVerified !== true && cust.password) {
        // The account was created with a password by someone who never proved they own this
        // address; the provider has just proved that this person does. The verified owner takes
        // the account over: the unverified password stops working and every existing session ends.
        // (Otherwise anyone could pre-register a victim's email and keep a way in after they arrive.)
        cust.password = '';
        cust.sessionVersion = (Number(cust.sessionVersion) || 0) + 1;
        passwordRemoved = true;
      }
      cust.emailVerified = true;
    } else {
      const tier = store.tiers.find(t => t.id === pending.plan) || store.tiers[1] || store.tiers[0];
      cust = {
        id: 'cus-' + crypto.randomUUID(),
        name: identity.name,
        company: 'Workspace',
        email: identity.email,
        password: '',
        tier: tier.id,
        status: 'trialing',
        accounts: 0,
        postsMonth: 0,
        mrr: Number(tier.monthlyPrice) || 59,
        currency: 'USD',
        countryCode: 'US',
        nextBilling: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
        provider: providerKey,
        oauth: { [providerKey]: identity.identityKey },
        emailVerified: identity.emailVerified,
        sessionVersion: 0
      };
      store.customers.unshift(cust);
      const now = new Date();
      store.emails.unshift({
        id: 'em-' + Date.now(),
        sentAt: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
        recipient: cust.email,
        template: 'Welcome Email',
        subject: `Welcome to SocialPulse ${tier.name}, ${cust.name}! (14-Day Free Trial)`,
        status: 'Delivered'
      });
    }
    writeStore(store);
  }
  if (isInactiveCustomer(cust)) return oauthFail(res, 'suspended');

  return redirect(res, `/landing.html?oauth=success${passwordRemoved ? '&notice=password_removed' : ''}`, [
    sessionCookie(USER_COOKIE, issueUserToken(cust), USER_SESSION_TTL_MS),
    `${OAUTH_STATE_COOKIE}=; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`
  ]);
}

// CSRF defence in depth (cookies are already SameSite=Strict): reject cross-origin state-changing requests.
function isCrossOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host !== String(req.headers.host || '');
  } catch {
    return true;
  }
}

// Password hashing (Node built-in crypto.scryptSync with per-user random salt)
function hashPassword(password) {
  if (!password) return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(plain, stored) {
  if (!stored) return false;
  if (stored.startsWith('scrypt:')) {
    const [, salt, expectedHex] = stored.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(String(plain), salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  if (stored.startsWith('sha256:')) {
    // Legacy unsalted format: accepted once so the login handler can upgrade it to scrypt.
    const legacy = 'sha256:' + crypto.createHash('sha256').update('sp-pw-salt-v1:' + String(plain)).digest('hex');
    return safeEqual(legacy, stored);
  }
  // Any other format (including legacy plaintext) is never accepted; see migrateLegacyPasswords().
  return false;
}

// One-time startup migration: plaintext passwords are hashed with scrypt in place, so they are
// never compared or kept as plaintext. (sha256 hashes can't be converted without the password;
// they are upgraded to scrypt on the user's next successful login.)
function migrateLegacyPasswords() {
  if (!fs.existsSync(STORE_PATH)) return;
  const store = readStore();
  let migrated = 0;
  for (const c of store.customers) {
    if (typeof c.password !== 'string' || !c.password) continue;
    if (c.password.startsWith('scrypt:') || c.password.startsWith('sha256:')) continue;
    c.password = hashPassword(c.password);
    migrated += 1;
  }
  if (migrated) {
    writeStore(store);
    console.warn(`[SocialPulse] Migrated ${migrated} plaintext password(s) to scrypt.`);
  }
}

// The token names the customer record (cid) and its session version (sv). Bumping
// customer.sessionVersion ends every session at once (logout, suspension, account takeover by the
// verified owner), and a deleted-then-recreated customer with the same email gets a new id, so
// old tokens stop working.
function issueUserToken(cust) {
  const payload = Buffer.from(JSON.stringify({
    email: String(cust.email).trim().toLowerCase(),
    cid: String(cust.id),
    sv: Number(cust.sessionVersion) || 0,
    exp: Date.now() + USER_SESSION_TTL_MS
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyUserToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.email || (data.exp && Date.now() > data.exp)) return null;
    return data;
  } catch {
    return null;
  }
}

// Statuses that lose access to the app and its integrations. ('past_due' keeps access as a grace period.)
const INACTIVE_STATUSES = new Set(['suspended', 'cancelled', 'canceled', 'deleted']);
const isInactiveCustomer = (c) => INACTIVE_STATUSES.has(String(c && c.status || '').toLowerCase());
const findCustomerByEmail = (store, email) => store.customers.find(c => String(c.email || '').toLowerCase() === String(email || '').toLowerCase());

// Checks a user session against the live customer record, not just the signature.
// Returns { email, cust } or { status, code, error }.
function resolveUserSession(token) {
  const claims = verifyUserToken(token);
  if (!claims) return { status: 401, code: 'not_signed_in', error: 'Sign in to continue.' };
  const cust = findCustomerByEmail(readStore(), claims.email);
  if (!cust || String(cust.id) !== claims.cid || (Number(cust.sessionVersion) || 0) !== claims.sv) {
    return { status: 401, code: 'session_expired', error: 'Your session has ended. Please sign in again.' };
  }
  if (isInactiveCustomer(cust)) return { status: 403, code: 'account_inactive', error: 'This account is suspended or closed. Please contact support.' };
  return { email: claims.email, cust };
}

// Used by the publishing workers: scheduled posts of suspended or closed accounts are not published.
function isUserActive(email) {
  const cust = findCustomerByEmail(readStore(), email);
  return !!cust && !isInactiveCustomer(cust);
}

// Removes every social connection and queued post held for an email, revoking access where the
// network supports it. Each call below does its own synchronous read-modify-write, so never call
// this between another readStore() and writeStore().
function purgeIntegrations(email) {
  const e = String(email || '').toLowerCase();
  if (!e) return;
  bskyDisconnect(e);
  metaDisconnect(e);
  for (const p of SOCIAL_PLATFORMS) socialDisconnect(p, e);
  const store = readStore();
  if (store.userAccounts[e]) { delete store.userAccounts[e]; writeStore(store); }
}

// Integration data must never outlive its customer: a new sign-up with the same email would inherit it.
function purgeOrphanIntegrations(onlyEmail = null) {
  const store = readStore();
  const known = new Set(store.customers.map(c => String(c.email || '').toLowerCase()));
  const held = new Set([
    ...Object.keys(store.userAccounts || {}),
    ...Object.keys((store.bluesky && store.bluesky.accounts) || {}),
    ...Object.keys((store.meta && store.meta.accounts) || {}),
    ...Object.keys((store.social && store.social.accounts) || {}),
    ...[store.bluesky, store.meta, store.social].flatMap(m => (m && Array.isArray(m.jobs) ? m.jobs : []).filter(j => j.status === 'scheduled').map(j => j.email))
  ].map(e => String(e).toLowerCase()));
  let purged = 0;
  for (const e of held) {
    if (known.has(e) || (onlyEmail && e !== String(onlyEmail).toLowerCase())) continue;
    purgeIntegrations(e);
    purged += 1;
  }
  if (purged) console.log(`[SocialPulse Dev Server] Removed social connections of ${purged} account(s) that no longer exist.`);
}

function sanitizeCustomer(c) {
  if (!c || typeof c !== 'object') return c;
  const { password, oauth, sessionVersion, ...safe } = c;
  return safe;
}

// Simple in-memory rate limiter per IP + bucket
const rateBuckets = new Map();
const RATE_BUCKET_MAX_KEYS = 50_000;
function pruneRateBuckets(now) {
  for (const [k, v] of rateBuckets) if (now - v.start > v.windowMs) rateBuckets.delete(k);
  while (rateBuckets.size > RATE_BUCKET_MAX_KEYS) rateBuckets.delete(rateBuckets.keys().next().value);
}
setInterval(() => pruneRateBuckets(Date.now()), 60_000).unref();

function checkRateLimit(req, res, bucket, maxAttempts = 20, windowMs = 15 * 60_000) {
  const ip = extractClientIp(req) || 'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  if (rateBuckets.size > RATE_BUCKET_MAX_KEYS) pruneRateBuckets(now);
  let entry = rateBuckets.get(key);
  if (!entry || now - entry.start > windowMs) {
    entry = { count: 0, start: now, windowMs };
  }
  entry.count += 1;
  rateBuckets.set(key, entry);
  if (entry.count > maxAttempts) {
    sendJson(res, 429, { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
    return false;
  }
  return true;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const DEFAULT_STORE = {
  tiers: [
    {
      id: 'individual', name: 'Individual', ribbon: '',
      tagline: 'For solo creators, freelancers & personal brands getting started.',
      monthlyPrice: 19, annualPrice: 15, monthlyNgn: 28500, annualNgn: 22500,
      accountsLimit: '3', seatsLimit: '1 Seat', popular: false,
      features: ['3 Social Accounts (X, Instagram, Facebook)', '30 Scheduled Posts / month', 'Visual Content Calendar & Notable Dates', 'Basic Analytics (7d & 30d overview)', 'AI Best Times to Post', 'Dark, Light & Auto Theme Modes']
    },
    {
      id: 'standard', name: 'Standard', ribbon: 'Most Popular',
      tagline: 'For growing brands & marketing teams automating multi-channel growth.',
      monthlyPrice: 59, annualPrice: 49, monthlyNgn: 88500, annualNgn: 73500,
      accountsLimit: '10', seatsLimit: '3 Seats', popular: true,
      features: ['10 Social Accounts (All 5 platforms)', 'Unlimited Scheduling + Bulk CSV Upload', '3 Team Seats Included', 'Unified Social Inbox (DMs, Comments, Mentions)', 'RSS Auto-Posting with Images & Snippets', 'AI Video Script & Caption Studios', 'Full Analytics (Custom Dates + WoW/MoM/QoQ)']
    },
    {
      id: 'platinum', name: 'Platinum', ribbon: 'All Features Unlocked',
      tagline: 'For agencies & revenue teams demanding full automation, ads & attribution.',
      monthlyPrice: 149, annualPrice: 119, monthlyNgn: 223500, annualNgn: 178500,
      accountsLimit: 'Unlimited', seatsLimit: '15+ Seats', popular: false,
      features: ['Unlimited Social Accounts & 15+ Team Seats', 'Everything in Standard, plus:', 'Multi-Platform Ad Manager (Google, Microsoft & Native SSO)', 'Social Listening & Buzz Alerts across Custom Topics', 'Evergreen Content Library & Auto-Recycling Queue', 'Team Approval Workflows & Reviewer Notes', 'CRM Lead Attribution & 1-Click Executive Board Reports']
    }
  ],
  customers: [
    { id: 'cus-101', name: 'Elena Vance', company: 'CloudScale Inc.', email: 'elena@cloudscale.io', tier: 'platinum', status: 'active', accounts: 5, postsMonth: 186, mrr: 149, nextBilling: '2026-12-10' },
    { id: 'cus-102', name: 'Marcus Chen', company: 'DevCraft Studio', email: 'marcus@devcraft.dev', tier: 'standard', status: 'active', accounts: 3, postsMonth: 64, mrr: 59, nextBilling: '2026-12-04' },
    { id: 'cus-103', name: 'Priya Nair', company: 'FinFlow Labs', email: 'priya@finflow.co', tier: 'platinum', status: 'past_due', accounts: 5, postsMonth: 210, mrr: 149, nextBilling: '2026-11-24' }
  ],
  emails: [
    { id: 'em-1', sentAt: '2026-11-26 09:15', recipient: 'elena@cloudscale.io', template: 'Welcome Email', subject: 'Welcome to SocialPulse Platinum, Elena!', status: 'Delivered' }
  ],
  userAccounts: {}
};

function readStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf8');
      return structuredClone(DEFAULT_STORE);
    }
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return {
      tiers: Array.isArray(parsed.tiers) && parsed.tiers.length ? parsed.tiers : DEFAULT_STORE.tiers,
      customers: Array.isArray(parsed.customers) ? parsed.customers : DEFAULT_STORE.customers,
      emails: Array.isArray(parsed.emails) ? parsed.emails : DEFAULT_STORE.emails,
      userAccounts: parsed.userAccounts && typeof parsed.userAccounts === 'object' ? parsed.userAccounts : {},
      bluesky: parsed.bluesky && typeof parsed.bluesky === 'object' ? parsed.bluesky : { accounts: {}, jobs: [] },
      meta: parsed.meta && typeof parsed.meta === 'object' ? parsed.meta : { accounts: {}, jobs: [], deletions: {} },
      social: parsed.social && typeof parsed.social === 'object' ? parsed.social : { accounts: {}, jobs: [] }
    };
  } catch (err) {
    // Never fall back to defaults here: the next write would silently wipe all real data.
    throw new Error(`Data store is unreadable (${STORE_PATH}): ${err.message}`);
  }
}

// Concurrency rule: every read-modify-write of the store must run synchronously
// (readStore -> mutate -> writeStore with no `await` in between). Node runs that section
// without interleaving, so concurrent requests can't overwrite each other's changes.
function writeStore(store) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  // Atomic replace: a crash mid-write can't leave a truncated/corrupt store.json.
  const tmp = `${STORE_PATH}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, STORE_PATH);
}

const geoCache = new Map();

function isPrivateIp(ip) {
  if (!ip) return true;
  const clean = ip.replace(/^::ffff:/, '');
  return clean === '127.0.0.1' || clean === '::1' || clean.startsWith('10.') ||
    clean.startsWith('192.168.') || /^172\.(1[6-9]|2\d|3[01])\./.test(clean);
}

// Number of reverse proxies in front of this server (e.g. 1 behind nginx/Cloudflare/a load balancer).
// 0 (default) = connected directly to clients, so forwarding headers are ignored: any client can forge them.
const TRUST_PROXY_HOPS = Math.max(0, Math.min(10, Number.parseInt(process.env.SP_TRUST_PROXY_HOPS || '0', 10) || 0));

function extractClientIp(req) {
  const socketIp = req.socket?.remoteAddress || '';
  if (TRUST_PROXY_HOPS === 0) return socketIp;
  // Each trusted proxy appends the address it received the request from, so the client is
  // N entries from the right. Entries further left were supplied by the client and are ignored.
  const chain = String(req.headers['x-forwarded-for'] || '')
    .split(',').map(s => s.trim()).filter(Boolean);
  if (chain.length >= TRUST_PROXY_HOPS) return chain[chain.length - TRUST_PROXY_HOPS];
  return socketIp;
}

async function lookupGeoForRequest(req, url) {
  const override = (url.searchParams.get('country') || '').trim().toUpperCase();
  if (override && /^[A-Z]{2}$/.test(override)) {
    return {
      countryCode: override,
      countryName: override === 'NG' ? 'Nigeria' : override,
      currency: override === 'NG' ? 'NGN' : 'USD',
      isNigeria: override === 'NG',
      source: 'query-override'
    };
  }

  const headerCountry = (
    req.headers['cf-ipcountry'] ||
    req.headers['x-vercel-ip-country'] ||
    req.headers['cloudfront-viewer-country'] ||
    req.headers['x-country-code'] ||
    req.headers['x-geo-country'] ||
    ''
  ).toString().trim().toUpperCase();

  if (headerCountry && /^[A-Z]{2}$/.test(headerCountry) && headerCountry !== 'XX') {
    return {
      countryCode: headerCountry,
      countryName: headerCountry === 'NG' ? 'Nigeria' : headerCountry,
      currency: headerCountry === 'NG' ? 'NGN' : 'USD',
      isNigeria: headerCountry === 'NG',
      source: 'proxy-header'
    };
  }

  const clientIp = extractClientIp(req).replace(/^::ffff:/, '');
  const cacheKey = isPrivateIp(clientIp) ? '__self__' : clientIp;
  const cached = geoCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 3600_000) return cached.data;

  try {
    const endpoint = cacheKey === '__self__'
      ? 'https://ipwho.is/'
      : `https://ipwho.is/${encodeURIComponent(clientIp)}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const r = await fetch(endpoint, { signal: ctrl.signal });
    clearTimeout(timer);
    if (r.ok) {
      const j = await r.json();
      if (j && j.success !== false && j.country_code) {
        const cc = String(j.country_code).toUpperCase();
        const data = {
          countryCode: cc,
          countryName: j.country || cc,
          currency: cc === 'NG' ? 'NGN' : 'USD',
          isNigeria: cc === 'NG',
          source: 'ipwho.is'
        };
        geoCache.set(cacheKey, { ts: Date.now(), data });
        return data;
      }
    }
  } catch { /* fallback below */ }

  return {
    countryCode: 'US',
    countryName: 'International',
    currency: 'USD',
    isNigeria: false,
    source: 'default-fallback'
  };
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY', // prevents clickjacking of the admin console and login forms
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

// ---------------------------------------------------------------------------
// Content-Security-Policy for the HTML pages.
// - Scripts: only this origin plus the two pinned CDN packages (also SRI-locked in the HTML).
//   No 'unsafe-inline' / 'unsafe-eval', so injected <script>, on*= handlers and javascript: URLs
//   are blocked even if an XSS bug slips through.
// - Styles keep 'unsafe-inline': the pages use many style="" attributes. CSS injection is far
//   lower risk than script; removing this needs those attributes moved into the stylesheets.
// - Images allow any https: host because RSS feeds supply arbitrary cover images.
// SP_CSP_REPORT_ONLY=true sends it as Content-Security-Policy-Report-Only (log, don't block).
// ---------------------------------------------------------------------------
const CSP_REPORT_ONLY = process.env.SP_CSP_REPORT_ONLY === 'true';
const PAGE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://unpkg.com/lucide@1.85.0/ https://cdn.jsdelivr.net/npm/chart.js@4.6.2/",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob:",
  "connect-src 'self' https://api.rss2json.com",
  "object-src 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(COOKIE_SECURE ? ['upgrade-insecure-requests'] : []),
  'report-uri /api/csp-report'
].join('; ');
const PAGE_CSP_HEADER = CSP_REPORT_ONLY ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';
// API responses are data, never documents: forbid everything if one is ever rendered directly.
const API_CSP = "default-src 'none'; frame-ancestors 'none'";

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    // No CORS headers: the API is only used same-origin by this app's pages.
    ...SECURITY_HEADERS,
    'Content-Security-Policy': API_CSP,
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function getAdminTokenFromRequest(req) {
  // HttpOnly cookie for the browser console; X-Admin-Token header kept for scripted API use.
  return parseCookies(req)[ADMIN_COOKIE] || String(req.headers['x-admin-token'] || '').trim();
}

function requireAdminToken(req, res) {
  const token = getAdminTokenFromRequest(req);
  if (!isValidAdminToken(token)) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized: valid X-Admin-Token header required.' });
    return false;
  }
  return true;
}

function requireUserForEmail(req, res, targetEmail) {
  if (isValidAdminToken(getAdminTokenFromRequest(req))) return true;
  const authHeader = String(req.headers['authorization'] || '');
  const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  const userToken = parseCookies(req)[USER_COOKIE] || bearer || String(req.headers['x-user-token'] || '').trim();
  const session = resolveUserSession(userToken);
  if (session.error) {
    sendJson(res, session.status, { ok: false, error: session.error, code: session.code });
    return false;
  }
  if (session.email !== String(targetEmail || '').trim().toLowerCase()) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized: valid user session token required.' });
    return false;
  }
  return true;
}

// Oversized bodies resolve to { __tooLarge: true } so routes can return a clear 413.
// Raw body as a string (for application/x-www-form-urlencoded callbacks from Meta).
function readRawBody(req, maxBytes = 100_000) {
  return new Promise((resolve) => {
    let raw = '';
    let done = false;
    req.on('data', chunk => {
      if (done) return;
      raw += chunk;
      if (raw.length > maxBytes) { done = true; resolve(''); req.destroy(); }
    });
    req.on('error', () => { if (!done) { done = true; resolve(''); } });
    req.on('end', () => { if (!done) { done = true; resolve(raw); } });
  });
}

function readBody(req, maxBytes = 2e6) {
  return new Promise((resolve) => {
    let raw = '';
    let done = false;
    req.on('data', chunk => {
      if (done) return;
      raw += chunk;
      if (raw.length > maxBytes) {
        done = true;
        resolve({ __tooLarge: true });
        req.destroy();
      }
    });
    req.on('error', () => { if (!done) { done = true; resolve({}); } });
    req.on('end', () => {
      if (done) return;
      done = true;
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { resolve({}); }
    });
  });
}

// Connected social accounts are user-supplied: keep only known fields with bounded, typed values.
const MAX_CONNECTED_ACCOUNTS = 50;
function sanitizeConnectedAccount(a) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
  const platform = str(a.platform, 32).toLowerCase();
  if (!/^[a-z0-9_-]{1,32}$/.test(platform)) return null;
  const connectedAt = str(a.connectedAt, 40);
  const syncDepthDays = Number(a.syncDepthDays);
  return {
    platform,
    handle: str(a.handle, 100),
    username: str(a.username, 100),
    hasCredentials: a.hasCredentials === true,
    connectedAt: connectedAt && !Number.isNaN(Date.parse(connectedAt)) ? new Date(connectedAt).toISOString() : new Date().toISOString(),
    syncDepthDays: Number.isFinite(syncDepthDays) ? Math.max(0, Math.min(3650, Math.round(syncDepthDays))) : 30,
    active: a.active !== false
  };
}

// Coerce untrusted JSON input to a trimmed string (objects/numbers/null never reach string methods).
function str(value, maxLen = 200) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).trim().slice(0, maxLen);
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    // No CORS: cross-origin preflights get no Access-Control-Allow-* headers and therefore fail.
    res.writeHead(204, SECURITY_HEADERS);
    return res.end();
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  // CSP violation reports (sent by the browser; changes no state, so exempt from the origin check).
  if (pathname === '/api/csp-report' && req.method === 'POST') {
    if (!checkRateLimit(req, res, 'csp-report', 100, 15 * 60_000)) return;
    const body = await readBody(req);
    const r = (body && typeof body === 'object' && body['csp-report']) || {};
    console.warn('[SocialPulse CSP]', JSON.stringify({
      page: str(r['document-uri'], 300),
      directive: str(r['violated-directive'] || r['effective-directive'], 100),
      blocked: str(r['blocked-uri'], 300),
      source: str(r['source-file'], 300),
      line: Number(r['line-number']) || undefined
    }));
    res.writeHead(204, SECURITY_HEADERS);
    return res.end();
  }

  if (pathname.startsWith('/api/') && req.method !== 'GET' && isCrossOrigin(req)) {
    return sendJson(res, 403, { ok: false, error: 'Cross-origin request rejected.' });
  }

  // API Routes
  if (pathname === '/api/geo' && req.method === 'GET') {
    const geo = await lookupGeoForRequest(req, url);
    return sendJson(res, 200, geo);
  }

  if (pathname === '/api/public/tiers' && req.method === 'GET') {
    const store = readStore();
    return sendJson(res, 200, { tiers: store.tiers });
  }

  if (pathname === '/api/public/register' && req.method === 'POST') {
    if (!checkRateLimit(req, res, 'register', 15, 15 * 60_000)) return;
    const body = await readBody(req);
    const email = str(body.email, 160).toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { ok: false, error: 'Valid email is required.' });
    }
    const provider = str(body.provider, 32) || 'email';
    if (provider !== 'email') {
      return sendJson(res, 400, { ok: false, error: 'Social sign-in is not available yet. Please sign up with email and password.' });
    }
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < MIN_PASSWORD_LENGTH || password.length > 200) {
      return sendJson(res, 400, { ok: false, error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
    }

    // Await the geo lookup BEFORE reading the store, so read-modify-write below has no await in it.
    const geo = await lookupGeoForRequest(req, url);
    purgeOrphanIntegrations(email); // a new account never inherits leftovers of a deleted one

    const store = readStore();
    const plan = str(body.plan, 64);
    const tier = store.tiers.find(t => t.id === plan) || store.tiers[1] || store.tiers[0];
    let cust = store.customers.find(c => String(c.email || '').toLowerCase() === email);

    const currency = (str(body.currency, 8) || geo.currency || 'USD').toUpperCase() === 'NGN' ? 'NGN' : 'USD';
    const countryCode = (str(body.countryCode, 8) || geo.countryCode || 'US').toUpperCase().slice(0, 2);

    if (cust) {
      // Never modify an existing account through sign-up (prevents takeover & free plan changes).
      return sendJson(res, 409, { ok: false, error: 'An account with this email already exists. Please log in.' });
    } else {
      const mNgn = Number(tier.monthlyNgn) || (Number(tier.monthlyPrice) * 1500);
      const trialPriceLabel = currency === 'NGN' ? `₦${mNgn.toLocaleString()}/mo` : `$${tier.monthlyPrice}/mo`;
      cust = {
        id: 'cus-' + crypto.randomUUID(),
        name: str(body.name, 80) || email.split('@')[0],
        company: str(body.company, 100) || 'Workspace',
        email,
        password: hashPassword(password),
        tier: tier.id,
        status: 'trialing',
        accounts: 0,
        postsMonth: 0,
        mrr: Number(tier.monthlyPrice) || 59,
        currency,
        countryCode,
        nextBilling: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
        provider: 'email',
        emailVerified: false, // nobody has proved they own this address
        sessionVersion: 0
      };
      store.customers.unshift(cust);
      const now = new Date();
      store.emails.unshift({
        id: 'em-' + Date.now(),
        sentAt: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
        recipient: email,
        template: 'Welcome Email',
        subject: `Welcome to SocialPulse ${tier.name}, ${cust.name}! (14-Day Free Trial · ${trialPriceLabel})`,
        status: 'Delivered'
      });
    }
    writeStore(store);
    return sendJson(res, 200, { ok: true, customer: sanitizeCustomer(cust) }, {
      'Set-Cookie': sessionCookie(USER_COOKIE, issueUserToken(cust), USER_SESSION_TTL_MS)
    });
  }

  if (pathname === '/api/public/login' && req.method === 'POST') {
    if (!checkRateLimit(req, res, 'login', 20, 15 * 60_000)) return;
    const body = await readBody(req);
    const email = str(body.email, 160).toLowerCase();
    const provider = str(body.provider, 32) || 'email';
    const password = typeof body.password === 'string' ? body.password : '';
    if (provider !== 'email') {
      // Social sign-in is not implemented server-side; a client-supplied provider name proves nothing.
      return sendJson(res, 400, { ok: false, error: 'Social sign-in is not available yet. Please sign in with email and password.' });
    }
    const store = readStore();
    const cust = store.customers.find(c => String(c.email || '').toLowerCase() === email);
    // Same response for unknown email, missing password and wrong password (no account enumeration).
    if (!cust || !cust.password || !password || !verifyPassword(password, cust.password)) {
      return sendJson(res, 401, { ok: false, error: 'Incorrect email or password.' });
    }
    if (isInactiveCustomer(cust)) return sendJson(res, 403, { ok: false, error: 'This account is suspended or closed. Please contact support.', code: 'account_inactive' });
    if (!cust.password.startsWith('scrypt:')) {
      cust.password = hashPassword(password);
      writeStore(store);
    }

    return sendJson(res, 200, { ok: true, customer: sanitizeCustomer(cust) }, {
      'Set-Cookie': sessionCookie(USER_COOKIE, issueUserToken(cust), USER_SESSION_TTL_MS)
    });
  }

  // OAuth: which providers are configured, start, and callback
  if (pathname === '/api/auth/providers' && req.method === 'GET') {
    return sendJson(res, 200, {
      providers: Object.keys(OAUTH_PROVIDERS).filter(isOAuthProviderEnabled)
    });
  }
  const oauthMatch = pathname.match(/^\/api\/auth\/(google|microsoft)\/(start|callback)$/);
  if (oauthMatch && req.method === 'GET') {
    const [, providerKey, step] = oauthMatch;
    if (step === 'start') {
      if (!checkRateLimit(req, res, 'oauth-start', 60, 15 * 60_000)) return;
      return startOAuth(res, providerKey, url);
    }
    return finishOAuth(req, res, providerKey, url);
  }

  // Current customer from the HttpOnly session cookie (used to hydrate the UI after OAuth).
  if (pathname === '/api/public/me' && req.method === 'GET') {
    const session = resolveUserSession(parseCookies(req)[USER_COOKIE] || '');
    if (session.error) return sendJson(res, session.status, { ok: false, error: session.error, code: session.code });
    return sendJson(res, 200, { ok: true, customer: sanitizeCustomer(session.cust) });
  }

  if (pathname === '/api/public/logout' && req.method === 'POST') {
    // Signing out ends every session of this account (a copied cookie stops working too).
    const claims = verifyUserToken(parseCookies(req)[USER_COOKIE] || '');
    if (claims) {
      const store = readStore();
      const cust = findCustomerByEmail(store, claims.email);
      if (cust && String(cust.id) === claims.cid && (Number(cust.sessionVersion) || 0) === claims.sv) {
        cust.sessionVersion = (Number(cust.sessionVersion) || 0) + 1;
        writeStore(store);
      }
    }
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie(USER_COOKIE) });
  }

  if (pathname === '/api/admin/login' && req.method === 'POST') {
    if (!checkRateLimit(req, res, 'admin-login', 10, 15 * 60_000)) return;
    const body = await readBody(req);
    const email = str(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const emailOk = safeEqual(email, ADMIN_EMAIL);
    const passwordOk = safeEqual(password, ADMIN_PASSWORD);
    if (emailOk && passwordOk) {
      return sendJson(res, 200, {
        ok: true,
        expiresInMs: ADMIN_SESSION_TTL_MS,
        admin: { role: 'super_admin', email: ADMIN_EMAIL, name: 'Super Admin' }
      }, {
        'Set-Cookie': sessionCookie(ADMIN_COOKIE, issueAdminSession(), ADMIN_SESSION_TTL_MS)
      });
    }
    return sendJson(res, 401, { ok: false, error: 'Invalid Super Admin credentials.' });
  }

  if (pathname === '/api/admin/logout' && req.method === 'POST') {
    const token = getAdminTokenFromRequest(req);
    if (token) adminSessions.delete(token);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie(ADMIN_COOKIE) });
  }

  // ---------------------------------------------------------------------------
  // Bluesky integration (requires a signed-in customer; see server/bluesky.mjs)
  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // Meta (Facebook Pages + Instagram). See server/meta.mjs.
  // ---------------------------------------------------------------------------
  if (pathname.startsWith('/api/meta/')) {
    const metaFail = (err) => {
      if (err instanceof MetaError) return sendJson(res, err.status || 400, { ok: false, error: err.message, code: err.code });
      throw err;
    };
    try {
      // Public, unguessable, short-lived image URLs that Instagram downloads from.
      const mediaMatch = pathname.match(/^\/api\/meta\/media\/([A-Za-z0-9_-]{32}\.jpg)$/);
      if (mediaMatch && req.method === 'GET') {
        const buf = metaReadPublicMedia(mediaMatch[1]);
        if (!buf) { res.writeHead(404, SECURITY_HEADERS); return res.end(); }
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': buf.length, 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
        return res.end(buf);
      }
      // Server-to-server callbacks from Meta (signed_request, verified with the app secret).
      if ((pathname === '/api/meta/deauthorize' || pathname === '/api/meta/data-deletion') && req.method === 'POST') {
        if (!checkRateLimit(req, res, 'meta-callback', 120, 15 * 60_000)) return;
        const signed = new URLSearchParams(await readRawBody(req)).get('signed_request');
        const out = pathname === '/api/meta/deauthorize' ? metaDeauthorize(signed) : metaDataDeletion(signed);
        return sendJson(res, 200, out);
      }
      if (pathname === '/api/meta/data-deletion/status' && req.method === 'GET') {
        const st = metaDeletionStatus(url.searchParams.get('code'));
        return sendJson(res, st ? 200 : 404, st ? { ok: true, ...st } : { ok: false, error: 'Unknown confirmation code.' });
      }
      // OAuth callback: identified by the pending state, not the (SameSite=Strict) session cookie.
      if (pathname === '/api/meta/oauth/callback' && req.method === 'GET') {
        const dest = await metaFinishConnect({
          state: str(url.searchParams.get('state'), 200),
          cookieState: parseCookies(req).sp_meta_state || '',
          code: str(url.searchParams.get('code'), 2000),
          error: url.searchParams.get('error')
        });
        res.writeHead(302, { Location: dest, 'Cache-Control': 'no-store', 'Set-Cookie': `sp_meta_state=; Path=/api/meta; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`, ...SECURITY_HEADERS });
        return res.end();
      }

      const session = resolveUserSession(parseCookies(req)[USER_COOKIE] || '');
      if (session.error) {
        if (pathname === '/api/meta/connect/start') { res.writeHead(302, { Location: `/landing.html?oauth_error=${session.code === 'account_inactive' ? 'suspended' : 'signin_required'}` }); return res.end(); }
        return sendJson(res, session.status, { ok: false, error: session.error, code: session.code, configured: isMetaConfigured() });
      }
      const email = session.email;
      if (pathname === '/api/meta/connect/start' && req.method === 'GET') {
        if (!checkRateLimit(req, res, 'meta-connect', 20, 15 * 60_000)) return;
        let start;
        try { start = metaStartConnect(email); } catch (err) {
          res.writeHead(302, { Location: `/index.html?meta_error=${err.code === 'not_configured' ? 'not_configured' : 'provider_error'}` }); return res.end();
        }
        res.writeHead(302, { Location: start.url, 'Cache-Control': 'no-store', 'Set-Cookie': `sp_meta_state=${start.state}; Path=/api/meta; HttpOnly; SameSite=Lax; Max-Age=${start.stateTtlSeconds}${COOKIE_SECURE ? '; Secure' : ''}`, ...SECURITY_HEADERS });
        return res.end();
      }
      if (pathname === '/api/meta/account' && req.method === 'GET') return sendJson(res, 200, { ok: true, account: metaGetAccount(email) });
      if (pathname === '/api/meta/select' && req.method === 'POST') {
        const body = await readBody(req, 10_000);
        return sendJson(res, 200, { ok: true, account: metaSelectTargets(email, { pageId: body.pageId, igPageId: body.igPageId }) });
      }
      if (pathname === '/api/meta/disconnect' && req.method === 'POST') { metaDisconnect(email); return sendJson(res, 200, { ok: true }); }
      if (pathname === '/api/meta/posts' && req.method === 'GET') return sendJson(res, 200, { ok: true, posts: metaListPosts(email) });
      if (pathname === '/api/meta/posts' && req.method === 'POST') {
        if (!checkRateLimit(req, res, 'meta-post', 60, 15 * 60_000)) return;
        const body = await readBody(req, 50e6); // up to 10 images of 8 MB, base64-encoded
        if (body.__tooLarge) return sendJson(res, 413, { ok: false, error: 'Images are too large (8 MB per image, 10 images max).' });
        const result = await metaCreatePost(email, {
          platform: body.platform,
          text: typeof body.text === 'string' ? body.text : '',
          images: Array.isArray(body.images) ? body.images : [],
          scheduledAt: body.scheduledAt || null
        });
        return sendJson(res, 200, { ok: true, ...result });
      }
      const cancelMeta = pathname.match(/^\/api\/meta\/posts\/([0-9a-f-]{36})$/);
      if (cancelMeta && req.method === 'DELETE') return sendJson(res, 200, { ok: true, ...metaCancelPost(email, cancelMeta[1]) });
      if (pathname === '/api/meta/analytics' && req.method === 'GET') {
        if (!checkRateLimit(req, res, 'meta-analytics', 120, 15 * 60_000)) return;
        return sendJson(res, 200, { ok: true, analytics: await metaGetAnalytics(email) });
      }
      return sendJson(res, 404, { ok: false, error: 'Not found.' });
    } catch (err) {
      return metaFail(err);
    }
  }

  // ---------------------------------------------------------------------------
  // LinkedIn, X, TikTok, YouTube (OAuth 2.0). See server/social.mjs.
  // ---------------------------------------------------------------------------
  if (pathname.startsWith('/api/social/')) {
    const socialFail = (err) => {
      if (err instanceof SocialError) return sendJson(res, err.status || 400, { ok: false, error: err.message, code: err.code });
      throw err;
    };
    const m = pathname.match(/^\/api\/social\/([a-z]+)\/(oauth\/callback|connect\/start|disconnect|settings|analytics)$/);
    const platform = m && SOCIAL_PLATFORMS.includes(m[1]) ? m[1] : null;
    const action = platform ? m[2] : null;
    const stateCookie = platform ? `sp_${platform}_state` : '';
    const cookieAttrs = platform ? `Path=/api/social/${platform}; HttpOnly; SameSite=Lax${COOKIE_SECURE ? '; Secure' : ''}` : '';
    try {
      // OAuth callback: identified by the pending state, not the (SameSite=Strict) session cookie.
      if (action === 'oauth/callback' && req.method === 'GET') {
        const dest = await socialFinishConnect(platform, {
          state: str(url.searchParams.get('state'), 200),
          cookieState: parseCookies(req)[stateCookie] || '',
          code: str(url.searchParams.get('code'), 2000),
          error: url.searchParams.get('error')
        });
        res.writeHead(302, { Location: dest, 'Cache-Control': 'no-store', 'Set-Cookie': `${stateCookie}=; ${cookieAttrs}; Max-Age=0`, ...SECURITY_HEADERS });
        return res.end();
      }
      const session = resolveUserSession(parseCookies(req)[USER_COOKIE] || '');
      if (session.error) {
        if (action === 'connect/start') { res.writeHead(302, { Location: `/landing.html?oauth_error=${session.code === 'account_inactive' ? 'suspended' : 'signin_required'}` }); return res.end(); }
        return sendJson(res, session.status, { ok: false, error: session.error, code: session.code });
      }
      const email = session.email;
      if (action === 'connect/start' && req.method === 'GET') {
        if (!checkRateLimit(req, res, 'social-connect', 30, 15 * 60_000)) return;
        let start;
        try { start = socialStartConnect(platform, email); } catch (err) {
          res.writeHead(302, { Location: `/index.html?platform=${platform}&social_error=${err.code === 'not_configured' ? 'not_configured' : 'provider_error'}` }); return res.end();
        }
        res.writeHead(302, { Location: start.url, 'Cache-Control': 'no-store', 'Set-Cookie': `${stateCookie}=${start.state}; ${cookieAttrs}; Max-Age=${start.stateTtlSeconds}`, ...SECURITY_HEADERS });
        return res.end();
      }
      if (action === 'disconnect' && req.method === 'POST') { socialDisconnect(platform, email); return sendJson(res, 200, { ok: true }); }
      if (action === 'settings' && req.method === 'POST') {
        const body = await readBody(req, 10_000);
        return sendJson(res, 200, { ok: true, account: socialUpdateSettings(platform, email, { privacy: body.privacy }) });
      }
      if (action === 'analytics' && req.method === 'GET') {
        if (!checkRateLimit(req, res, 'social-analytics', 240, 15 * 60_000)) return;
        return sendJson(res, 200, { ok: true, analytics: await socialGetAnalytics(platform, email) });
      }
      if (pathname === '/api/social/accounts' && req.method === 'GET') return sendJson(res, 200, { ok: true, accounts: socialGetAccounts(email) });
      if (pathname === '/api/social/posts' && req.method === 'GET') return sendJson(res, 200, { ok: true, posts: socialListPosts(email) });
      if (pathname === '/api/social/posts' && req.method === 'POST') {
        if (!checkRateLimit(req, res, 'social-post', 60, 15 * 60_000)) return;
        const body = await readBody(req, 80e6); // one 50 MB video or up to 20 images, base64-encoded
        if (body.__tooLarge) return sendJson(res, 413, { ok: false, error: 'Attachments are too large (videos up to 50 MB, images up to 8 MB).' });
        if (!SOCIAL_PLATFORMS.includes(body.platform)) return sendJson(res, 400, { ok: false, error: 'Unknown platform.' });
        const result = await socialCreatePost(email, {
          platform: body.platform,
          text: typeof body.text === 'string' ? body.text : '',
          thread: Array.isArray(body.thread) ? body.thread.filter(t => typeof t === 'string') : [],
          media: Array.isArray(body.media) ? body.media : [],
          scheduledAt: body.scheduledAt || null
        });
        return sendJson(res, 200, { ok: true, ...result });
      }
      const cancelSocial = pathname.match(/^\/api\/social\/posts\/([0-9a-f-]{36})$/);
      if (cancelSocial && req.method === 'DELETE') return sendJson(res, 200, { ok: true, ...socialCancelPost(email, cancelSocial[1]) });
      return sendJson(res, 404, { ok: false, error: 'Not found.' });
    } catch (err) {
      return socialFail(err);
    }
  }

  if (pathname.startsWith('/api/bluesky/')) {
    const session = resolveUserSession(parseCookies(req)[USER_COOKIE] || '');
    if (session.error) return sendJson(res, session.status, { ok: false, error: session.error, code: session.code });
    const email = session.email;
    const fail = (err) => {
      if (err instanceof BlueskyError) return sendJson(res, err.status || 400, { ok: false, error: err.message, code: err.code });
      throw err;
    };
    try {
      if (pathname === '/api/bluesky/account' && req.method === 'GET') {
        return sendJson(res, 200, { ok: true, account: bskyGetAccount(email) });
      }
      if (pathname === '/api/bluesky/connect' && req.method === 'POST') {
        if (!checkRateLimit(req, res, 'bsky-connect', 10, 15 * 60_000)) return;
        const body = await readBody(req, 10_000);
        const account = await bskyConnect(email, body.identifier, body.appPassword);
        return sendJson(res, 200, { ok: true, account });
      }
      if (pathname === '/api/bluesky/disconnect' && req.method === 'POST') {
        bskyDisconnect(email);
        return sendJson(res, 200, { ok: true });
      }
      if (pathname === '/api/bluesky/posts' && req.method === 'GET') {
        return sendJson(res, 200, { ok: true, posts: bskyListPosts(email) });
      }
      if (pathname === '/api/bluesky/posts' && req.method === 'POST') {
        if (!checkRateLimit(req, res, 'bsky-post', 60, 15 * 60_000)) return;
        const body = await readBody(req, 6e6); // up to 4 images of 1 MB, base64-encoded
        if (body.__tooLarge) return sendJson(res, 413, { ok: false, error: 'Images are too large (Bluesky allows 1 MB per image, 4 images max).' });
        const result = await bskyCreatePost(email, {
          text: typeof body.text === 'string' ? body.text : '',
          images: Array.isArray(body.images) ? body.images : [],
          scheduledAt: body.scheduledAt || null
        });
        return sendJson(res, 200, { ok: true, ...result });
      }
      const cancelMatch = pathname.match(/^\/api\/bluesky\/posts\/([0-9a-f-]{36})$/);
      if (cancelMatch && req.method === 'DELETE') {
        return sendJson(res, 200, { ok: true, ...bskyCancelPost(email, cancelMatch[1]) });
      }
      if (pathname === '/api/bluesky/analytics' && req.method === 'GET') {
        if (!checkRateLimit(req, res, 'bsky-analytics', 120, 15 * 60_000)) return;
        return sendJson(res, 200, { ok: true, analytics: await bskyGetAnalytics(email) });
      }
      return sendJson(res, 404, { ok: false, error: 'Not found.' });
    } catch (err) {
      return fail(err);
    }
  }

  if (pathname === '/api/user/accounts' && req.method === 'GET') {
    const email = String(url.searchParams.get('email') || '').trim().toLowerCase();
    if (!email) return sendJson(res, 400, { ok: false, error: 'Email required' });
    if (!requireUserForEmail(req, res, email)) return;
    const store = readStore();
    return sendJson(res, 200, { accounts: store.userAccounts[email] || [] });
  }

  if (pathname === '/api/user/accounts' && req.method === 'POST') {
    const body = await readBody(req);
    const email = str(body.email, 160).toLowerCase();
    if (!email) return sendJson(res, 400, { ok: false, error: 'Email required' });
    if (!requireUserForEmail(req, res, email)) return;
    if (!Array.isArray(body.accounts) || body.accounts.length > MAX_CONNECTED_ACCOUNTS) {
      return sendJson(res, 400, { ok: false, error: `Accounts must be a list of at most ${MAX_CONNECTED_ACCOUNTS} items.` });
    }
    const accounts = body.accounts.map(sanitizeConnectedAccount).filter(Boolean);

    const store = readStore();
    store.userAccounts[email] = accounts;
    const cust = store.customers.find(c => String(c.email || '').toLowerCase() === email);
    if (cust) cust.accounts = accounts.length;
    writeStore(store);
    return sendJson(res, 200, { ok: true, accounts });
  }

  if (pathname === '/api/admin/state' && req.method === 'GET') {
    if (!requireAdminToken(req, res)) return;
    // Social account sessions and users' queued posts are not admin data: leave them out.
    const { bluesky: _bluesky, meta: _meta, social: _social, ...store } = readStore();
    return sendJson(res, 200, {
      ...store,
      customers: store.customers.map(sanitizeCustomer)
    });
  }

  if (pathname === '/api/admin/sync' && req.method === 'POST') {
    if (!requireAdminToken(req, res)) return;
    const body = await readBody(req);
    purgeOrphanIntegrations(); // so a customer added below can't inherit a deleted one's leftovers
    const store = readStore();
    if (Array.isArray(body.customers) && body.customers.length <= 5000) {
      // Only explicitly named customers are deleted. A customer missing from the list is kept: the
      // admin page's copy may be older than a sign-up that happened since it loaded.
      const deleteIds = new Set(Array.isArray(body.deletedCustomerIds) ? body.deletedCustomerIds.map(String) : []);
      const incoming = new Map(body.customers
        .filter(c => c && typeof c === 'object' && c.id && c.email)
        .map(c => [String(c.id), c]));
      // Credentials, identity and session state are server-owned: never accept them from the browser.
      // (The browser's copy may hold client-side hashes; re-hashing those would lock users out.
      // An old sessionVersion would revive ended sessions; a changed email would re-point the account.)
      const strip = ({ oauth: _o, password: _p, sessionVersion: _sv, emailVerified: _ev, email: _e, id: _id, ...rest }) => rest;
      const existingEmails = new Set(store.customers.map(c => String(c.email || '').toLowerCase()));
      const kept = store.customers.filter(c => !deleteIds.has(String(c.id))).map(existing => {
        const c = incoming.get(String(existing.id));
        if (!c) return existing;
        const next = { ...existing, ...strip(c) };
        // Suspending or closing an account ends its sessions; reactivating it needs a fresh sign-in.
        if (!isInactiveCustomer(existing) && isInactiveCustomer(next)) next.sessionVersion = (Number(existing.sessionVersion) || 0) + 1;
        return next;
      });
      const keptIds = new Set(store.customers.map(c => String(c.id)));
      const added = [...incoming.values()]
        .filter(c => !keptIds.has(String(c.id)) && !deleteIds.has(String(c.id)))
        .map(c => ({ ...strip(c), id: String(c.id), email: String(c.email).trim().toLowerCase(), password: '', emailVerified: false, sessionVersion: 0 }))
        .filter(c => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) && !existingEmails.has(c.email));
      store.customers = [...added, ...kept];
    }
    if (Array.isArray(body.tiers) && body.tiers.length > 0 && body.tiers.length <= 20) {
      store.tiers = body.tiers.filter(t => t && typeof t === 'object' && t.id && t.name);
    }
    if (Array.isArray(body.emails) && body.emails.length <= 5000) {
      store.emails = body.emails.filter(e => e && typeof e === 'object');
    }
    writeStore(store);
    purgeOrphanIntegrations(); // deleted customers lose their social connections and queued posts
    return sendJson(res, 200, { ok: true });
  }

  // Static File Serving (default "/" -> landing.html)
  // Harden path traversal & block private server/dotfile paths.
  const rawRel = pathname === '/' ? '/landing.html' : pathname;
  const normalizedRel = path.posix.normalize('/' + rawRel.replace(/\\/g, '/'));
  if (normalizedRel.startsWith('/server') || normalizedRel.includes('/.')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  const resolved = path.resolve(ROOT_DIR, '.' + normalizedRel);
  const rootWithSep = ROOT_DIR.endsWith(path.sep) ? ROOT_DIR : ROOT_DIR + path.sep;
  if (resolved !== ROOT_DIR && !resolved.startsWith(rootWithSep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  let filePath = resolved;
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not Found');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    ...SECURITY_HEADERS,
    ...(ext === '.html' ? { [PAGE_CSP_HEADER]: PAGE_CSP } : {})
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error('[SocialPulse Dev Server] Request error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: 'Internal server error.' });
    } else {
      res.end();
    }
  });
});

migrateLegacyPasswords();
configureBluesky({ readStore, writeStore, dataDir: DATA_DIR, isProduction: IS_PRODUCTION, isUserActive });
startBlueskyWorker();
configureMeta({ readStore, writeStore, dataDir: DATA_DIR, isProduction: IS_PRODUCTION, publicUrl: PUBLIC_URL, isUserActive });
startMetaWorker();
configureSocial({ readStore, writeStore, dataDir: DATA_DIR, isProduction: IS_PRODUCTION, publicUrl: PUBLIC_URL, isUserActive });
startSocialWorker();
purgeOrphanIntegrations();

server.listen(PORT, () => {
  console.log(`[SocialPulse Dev Server] Running at http://localhost:${PORT} (landing.html at /)`);
});
