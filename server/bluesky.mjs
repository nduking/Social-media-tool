/**
 * Bluesky (AT Protocol) integration for the SocialPulse dev server.
 *
 * - Connect with an *app password* (Bluesky → Settings → Privacy and security → App passwords).
 *   The app password is used once to create a session and is never stored; only the session
 *   tokens are kept, encrypted at rest (AES-256-GCM).
 * - Publish text posts with rich-text facets (links, #hashtags, @mentions) and up to 4 images.
 * - Schedule posts: an in-process worker publishes due posts with retries.
 * - Read public stats (followers, likes/reposts/replies/quotes on recent posts).
 *
 * Zero dependencies: uses Node's fetch, crypto and fs only.
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { configureSecrets, encryptSecret, decryptSecret } from './secrets.mjs';

// Service endpoints (overridable for testing against a mock server).
const APPVIEW = (process.env.SP_BSKY_APPVIEW || 'https://public.api.bsky.app').replace(/\/+$/, '');
const PLC_DIRECTORY = (process.env.SP_PLC_DIRECTORY || 'https://plc.directory').replace(/\/+$/, '');
// Only for local tests with a mock PDS: allows http:// and localhost endpoints.
const ALLOW_INSECURE = process.env.SP_BSKY_ALLOW_INSECURE === 'true' && process.env.NODE_ENV !== 'production';

const MAX_GRAPHEMES = 300;
const MAX_TEXT_BYTES = 3000;
const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 1_000_000; // Bluesky's limit per image blob
const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 15_000;
const WORKER_INTERVAL_MS = 20_000;

let ctx = null; // { readStore, writeStore, dataDir, isProduction }

// ---------------------------------------------------------------------------
// Setup (token encryption lives in ./secrets.mjs, shared with other integrations)
// ---------------------------------------------------------------------------
export function configureBluesky({ readStore, writeStore, dataDir, isProduction, isUserActive }) {
  ctx = { readStore, writeStore, dataDir, isProduction, isUserActive };
  configureSecrets({ dataDir, isProduction });
  fs.mkdirSync(mediaDir(), { recursive: true });
  recoverInterruptedJobs();
}

const encrypt = encryptSecret;
const decrypt = decryptSecret;

function bsky(store) {
  if (!store.bluesky || typeof store.bluesky !== 'object') store.bluesky = { accounts: {}, jobs: [] };
  if (!store.bluesky.accounts || typeof store.bluesky.accounts !== 'object') store.bluesky.accounts = {};
  if (!Array.isArray(store.bluesky.jobs)) store.bluesky.jobs = [];
  return store.bluesky;
}

const mediaDir = () => path.join(ctx.dataDir, 'bsky-media');

// ---------------------------------------------------------------------------
// Errors & HTTP
// ---------------------------------------------------------------------------
export class BlueskyError extends Error {
  constructor(message, { status = 400, code = 'bluesky_error', retryable = false } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

class XrpcError extends Error {
  constructor(status, error, message) {
    super(message || error || `HTTP ${status}`);
    this.status = status;
    this.error = error;
  }
}

// Refuse to call private / loopback hosts: PDS and did:web URLs come from user-controlled data.
function assertSafeUrl(urlString) {
  let u;
  try { u = new URL(urlString); } catch { throw new BlueskyError('Invalid service URL in account identity.'); }
  if (ALLOW_INSECURE) return u;
  if (u.protocol !== 'https:') throw new BlueskyError('Account service must use https.');
  const h = u.hostname.toLowerCase();
  const privateHost = h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') ||
    /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) ||
    h === '::1' || h.startsWith('[') || /^\d+$/.test(h);
  if (privateHost) throw new BlueskyError('Account service points to a private address.');
  return u;
}

async function xrpc(base, nsid, { method = 'GET', token, query, json, body, contentType } = {}) {
  const url = new URL(`${base}/xrpc/${nsid}`);
  if (query) for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (json !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(json); }
  else if (body !== undefined) { headers['Content-Type'] = contentType || 'application/octet-stream'; payload = body; }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url, { method, headers, body: payload, signal: ctrl.signal, redirect: 'error' });
  } catch (err) {
    throw new BlueskyError('Could not reach Bluesky. Please try again.', { status: 502, code: 'network', retryable: true });
  } finally {
    clearTimeout(timer);
  }
  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { /* non-JSON */ }
  if (!res.ok) throw new XrpcError(res.status, data.error, data.message);
  return data;
}

// ---------------------------------------------------------------------------
// Identity: handle -> DID -> PDS
// ---------------------------------------------------------------------------
function normaliseIdentifier(input) {
  const v = String(input || '').trim().replace(/^@/, '').toLowerCase();
  if (!v) throw new BlueskyError('Enter your Bluesky handle, e.g. yourname.bsky.social.');
  if (v.startsWith('did:')) {
    if (!/^did:(plc:[a-z2-7]{24}|web:[a-z0-9.-]+)$/.test(v)) throw new BlueskyError('That DID is not valid.');
    return v;
  }
  if (v.includes('@')) throw new BlueskyError('Use your Bluesky handle (e.g. yourname.bsky.social), not an email address.');
  if (!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]?$/.test(v) || v.length > 253) {
    throw new BlueskyError('That is not a valid Bluesky handle (e.g. yourname.bsky.social).');
  }
  return v;
}

async function resolveHandle(handle) {
  try {
    const r = await xrpc(APPVIEW, 'com.atproto.identity.resolveHandle', { query: { handle } });
    return r.did;
  } catch (err) {
    if (err instanceof XrpcError && err.status === 400) throw new BlueskyError(`Bluesky handle "${handle}" was not found.`);
    throw err;
  }
}

async function resolvePds(did) {
  let docUrl;
  if (did.startsWith('did:plc:')) docUrl = `${PLC_DIRECTORY}/${did}`;
  else if (did.startsWith('did:web:')) docUrl = `https://${did.slice('did:web:'.length)}/.well-known/did.json`;
  else throw new BlueskyError('Unsupported DID method.');
  assertSafeUrl(docUrl);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  let doc;
  try {
    const res = await fetch(docUrl, { signal: ctrl.signal, redirect: 'error' });
    if (!res.ok) throw new BlueskyError('Could not load the account identity document.', { status: 502 });
    doc = await res.json();
  } catch (err) {
    if (err instanceof BlueskyError) throw err;
    throw new BlueskyError('Could not reach the Bluesky identity directory.', { status: 502, retryable: true });
  } finally {
    clearTimeout(timer);
  }
  const svc = (doc.service || []).find(s => s.id === '#atproto_pds' || s.id === `${did}#atproto_pds`);
  if (!svc || typeof svc.serviceEndpoint !== 'string') throw new BlueskyError('This account has no Bluesky server (PDS) listed.');
  return assertSafeUrl(svc.serviceEndpoint).origin;
}

// ---------------------------------------------------------------------------
// Accounts & sessions
// ---------------------------------------------------------------------------
const APP_PASSWORD_RE = /^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/i;

export async function connectAccount(email, identifierInput, appPasswordInput) {
  const identifier = normaliseIdentifier(identifierInput);
  const appPassword = String(appPasswordInput || '').trim();
  if (!APP_PASSWORD_RE.test(appPassword)) {
    throw new BlueskyError('That doesn\'t look like a Bluesky app password (format xxxx-xxxx-xxxx-xxxx). Create one in Bluesky → Settings → Privacy and security → App passwords. Never use your main password here.');
  }
  const did = identifier.startsWith('did:') ? identifier : await resolveHandle(identifier);
  const pds = await resolvePds(did);
  let session;
  try {
    session = await xrpc(pds, 'com.atproto.server.createSession', { method: 'POST', json: { identifier: did, password: appPassword } });
  } catch (err) {
    if (err instanceof XrpcError) {
      if (err.status === 401) throw new BlueskyError('Bluesky rejected the handle or app password. Check both and try again.', { status: 401 });
      if (err.status === 429) throw new BlueskyError('Bluesky is rate-limiting sign-ins. Wait a few minutes and try again.', { status: 429 });
      if (err.error === 'AccountTakedown') throw new BlueskyError('This Bluesky account has been suspended.', { status: 403 });
    }
    throw err;
  }
  if (session.did !== did) throw new BlueskyError('Bluesky returned a different account than requested.', { status: 502 });

  const account = {
    did: session.did,
    handle: session.handle,
    pds,
    accessJwt: encrypt(session.accessJwt),
    refreshJwt: encrypt(session.refreshJwt),
    connectedAt: new Date().toISOString(),
    needsReconnect: false
  };
  const store = ctx.readStore();
  bsky(store).accounts[email] = account;
  ctx.writeStore(store);
  return publicAccount(account);
}

export function disconnectAccount(email) {
  const store = ctx.readStore();
  const b = bsky(store);
  const account = b.accounts[email];
  delete b.accounts[email];
  // Cancel this user's pending posts; they can't be published without an account.
  for (const job of b.jobs) {
    if (job.email === email && job.status === 'scheduled') {
      job.status = 'cancelled';
      job.error = 'Bluesky account disconnected.';
      removeJobMedia(job.id);
    }
  }
  ctx.writeStore(store);
  // Best effort: end the session at the user's PDS so the stored refresh token can't be used again.
  let refreshJwt = null;
  try { refreshJwt = account ? decrypt(account.refreshJwt) : null; } catch { /* unreadable */ }
  if (refreshJwt) xrpc(account.pds, 'com.atproto.server.deleteSession', { method: 'POST', token: refreshJwt })
    .catch(err => console.error('[SocialPulse Bluesky] session revoke failed:', err.message));
}

function publicAccount(a) {
  return a ? { connected: true, did: a.did, handle: a.handle, connectedAt: a.connectedAt, needsReconnect: !!a.needsReconnect } : { connected: false };
}

export function getAccount(email) {
  return publicAccount(bsky(ctx.readStore()).accounts[email]);
}

function saveTokens(email, did, accessJwt, refreshJwt) {
  const store = ctx.readStore();
  const acct = bsky(store).accounts[email];
  if (!acct || acct.did !== did) return; // disconnected meanwhile
  acct.accessJwt = encrypt(accessJwt);
  acct.refreshJwt = encrypt(refreshJwt);
  acct.needsReconnect = false;
  ctx.writeStore(store);
}

function markNeedsReconnect(email, did) {
  const store = ctx.readStore();
  const acct = bsky(store).accounts[email];
  if (acct && acct.did === did) { acct.needsReconnect = true; ctx.writeStore(store); }
}

// Runs fn(session) with a valid access token, refreshing once if it has expired.
async function withSession(email, fn) {
  const acct = bsky(ctx.readStore()).accounts[email];
  if (!acct) throw new BlueskyError('Connect your Bluesky account first.', { status: 409, code: 'not_connected' });
  let accessJwt;
  let refreshJwt;
  try {
    accessJwt = decrypt(acct.accessJwt);
    refreshJwt = decrypt(acct.refreshJwt);
  } catch {
    // Encryption key changed or data corrupted: tokens are unusable.
    markNeedsReconnect(email, acct.did);
    throw new BlueskyError('Your Bluesky connection needs to be renewed. Reconnect with an app password.', { status: 401, code: 'reconnect' });
  }
  const session = { did: acct.did, handle: acct.handle, pds: acct.pds, accessJwt };
  try {
    return await fn(session);
  } catch (err) {
    const expired = err instanceof XrpcError && (err.error === 'ExpiredToken' || err.error === 'InvalidToken' || err.status === 401);
    if (!expired) throw err;
  }
  let refreshed;
  try {
    refreshed = await xrpc(acct.pds, 'com.atproto.server.refreshSession', { method: 'POST', token: refreshJwt });
  } catch (err) {
    if (err instanceof XrpcError && (err.status === 400 || err.status === 401)) {
      markNeedsReconnect(email, acct.did);
      throw new BlueskyError('Your Bluesky session expired. Reconnect your account with a new app password.', { status: 401, code: 'reconnect' });
    }
    throw err;
  }
  saveTokens(email, acct.did, refreshed.accessJwt, refreshed.refreshJwt);
  return fn({ ...session, accessJwt: refreshed.accessJwt });
}

// ---------------------------------------------------------------------------
// Post content: validation, facets, images
// ---------------------------------------------------------------------------
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
export const graphemeLength = (s) => Array.from(segmenter.segment(String(s))).length;
const utf8Len = (s) => Buffer.byteLength(s, 'utf8');

export function validatePostInput({ text, images }) {
  const t = String(text || '').replace(/\r\n/g, '\n').trim();
  const imgs = Array.isArray(images) ? images : [];
  if (!t && !imgs.length) throw new BlueskyError('Write some text or attach an image.');
  const g = graphemeLength(t);
  if (g > MAX_GRAPHEMES) throw new BlueskyError(`Bluesky posts are limited to ${MAX_GRAPHEMES} characters (this one is ${g}).`);
  if (utf8Len(t) > MAX_TEXT_BYTES) {
    // Bluesky also caps posts at 3,000 bytes; complex emoji (e.g. 👨‍👩‍👧‍👦 = 25 bytes) count heavily.
    throw new BlueskyError(`This post is under ${MAX_GRAPHEMES} characters but too large for Bluesky (${utf8Len(t)} of ${MAX_TEXT_BYTES} bytes). Complex emoji use a lot of space; remove some and try again.`);
  }
  if (imgs.length > MAX_IMAGES) throw new BlueskyError(`Bluesky allows at most ${MAX_IMAGES} images per post.`);
  const parsed = imgs.map((img, i) => {
    const m = /^data:(image\/(?:png|jpeg|gif|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(img && img.dataUrl || ''));
    if (!m) throw new BlueskyError(`Image ${i + 1} must be a PNG, JPEG, GIF or WebP.`);
    const bytes = Buffer.from(m[2], 'base64');
    if (bytes.length > MAX_IMAGE_BYTES) throw new BlueskyError(`Image ${i + 1} is ${(bytes.length / 1e6).toFixed(1)} MB; Bluesky allows 1 MB per image.`);
    return { mime: m[1], data: bytes.toString('base64'), alt: String(img.alt || '').slice(0, 1000) };
  });
  return { text: t, images: parsed };
}

// Rich text facets use UTF-8 *byte* offsets.
async function buildFacets(text) {
  const facets = [];
  const byteIndex = (charIdx) => utf8Len(text.slice(0, charIdx));
  const add = (start, end, feature) => facets.push({ index: { byteStart: byteIndex(start), byteEnd: byteIndex(end) }, features: [feature] });

  for (const m of text.matchAll(/https?:\/\/[^\s<>"']+/g)) {
    const uri = m[0].replace(/[.,;:!?)\]}'"]+$/, '');
    try { new URL(uri); } catch { continue; }
    add(m.index, m.index + uri.length, { $type: 'app.bsky.richtext.facet#link', uri });
  }
  for (const m of text.matchAll(/(^|\s)#([^\s#.,;:!?()[\]{}'"<>]{1,64})/gu)) {
    const tag = m[2];
    if (/^\d+$/.test(tag)) continue;
    const start = m.index + m[1].length;
    add(start, start + 1 + tag.length, { $type: 'app.bsky.richtext.facet#tag', tag });
  }
  for (const m of text.matchAll(/(^|\s)@(([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*)/gi)) {
    const handle = m[2].toLowerCase();
    try {
      const did = await resolveHandle(handle);
      const start = m.index + m[1].length;
      add(start, start + 1 + m[2].length, { $type: 'app.bsky.richtext.facet#mention', did });
    } catch { /* unknown handle: leave as plain text */ }
  }
  return facets.sort((a, b) => a.index.byteStart - b.index.byteStart);
}

const postUrl = (handle, uri) => `https://bsky.app/profile/${handle}/post/${String(uri).split('/').pop()}`;

async function publishNow(email, { text, images }) {
  return withSession(email, async (s) => {
    let embed;
    if (images.length) {
      const uploaded = [];
      for (const img of images) {
        const r = await xrpc(s.pds, 'com.atproto.repo.uploadBlob', { method: 'POST', token: s.accessJwt, body: Buffer.from(img.data, 'base64'), contentType: img.mime });
        uploaded.push({ alt: img.alt, image: r.blob });
      }
      embed = { $type: 'app.bsky.embed.images', images: uploaded };
    }
    const facets = await buildFacets(text);
    const record = {
      $type: 'app.bsky.feed.post',
      text,
      createdAt: new Date().toISOString(),
      ...(facets.length ? { facets } : {}),
      ...(embed ? { embed } : {})
    };
    const r = await xrpc(s.pds, 'com.atproto.repo.createRecord', {
      method: 'POST', token: s.accessJwt,
      json: { repo: s.did, collection: 'app.bsky.feed.post', record }
    });
    return { uri: r.uri, cid: r.cid, url: postUrl(s.handle, r.uri) };
  });
}

function friendlyPublishError(err) {
  if (err instanceof BlueskyError) return err;
  if (err instanceof XrpcError) {
    if (err.status === 429) return new BlueskyError('Bluesky rate limit reached; will retry.', { status: 429, retryable: true });
    if (err.status >= 500) return new BlueskyError('Bluesky is having trouble right now; will retry.', { status: 502, retryable: true });
    if (err.error === 'BlobTooLarge') return new BlueskyError('An image is too large for Bluesky (max 1 MB).');
    return new BlueskyError(`Bluesky rejected the post: ${err.message}`.slice(0, 300), { status: 400 });
  }
  return new BlueskyError('Unexpected error while publishing to Bluesky.', { status: 500, retryable: true });
}

// ---------------------------------------------------------------------------
// Posts: publish now or schedule
// ---------------------------------------------------------------------------
export async function createPost(email, input) {
  const { text, images } = validatePostInput(input);
  const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;

  if (!scheduledAt) {
    try {
      const result = await publishNow(email, { text, images });
      const store = ctx.readStore();
      bsky(store).jobs.unshift({ id: crypto.randomUUID(), email, text, imageCount: images.length, status: 'published', createdAt: new Date().toISOString(), publishedAt: new Date().toISOString(), uri: result.uri, url: result.url, attempts: 1 });
      trimJobs(store);
      ctx.writeStore(store);
      return { status: 'published', ...result };
    } catch (err) {
      throw friendlyPublishError(err);
    }
  }

  if (isNaN(scheduledAt.getTime())) throw new BlueskyError('Invalid schedule time.');
  if (scheduledAt.getTime() < Date.now() - 60_000) throw new BlueskyError('That time has already passed. Pick a future time.');
  if (scheduledAt.getTime() > Date.now() + 365 * 86400_000) throw new BlueskyError('Posts can be scheduled up to one year ahead.');
  if (!getAccount(email).connected) throw new BlueskyError('Connect your Bluesky account first.', { status: 409, code: 'not_connected' });

  const id = crypto.randomUUID();
  if (images.length) fs.writeFileSync(path.join(mediaDir(), `${id}.json`), JSON.stringify(images), { mode: 0o600 });
  const store = ctx.readStore();
  bsky(store).jobs.unshift({ id, email, text, imageCount: images.length, status: 'scheduled', scheduledAt: scheduledAt.toISOString(), createdAt: new Date().toISOString(), attempts: 0 });
  trimJobs(store);
  ctx.writeStore(store);
  return { status: 'scheduled', id, scheduledAt: scheduledAt.toISOString() };
}

function trimJobs(store) {
  // Keep all pending jobs plus the most recent 500 finished ones.
  const b = bsky(store);
  const pending = b.jobs.filter(j => j.status === 'scheduled' || j.status === 'publishing');
  const done = b.jobs.filter(j => !(j.status === 'scheduled' || j.status === 'publishing')).slice(0, 500);
  b.jobs = [...pending, ...done].sort((a, c) => String(c.createdAt).localeCompare(String(a.createdAt)));
}

export function listPosts(email) {
  return bsky(ctx.readStore()).jobs
    .filter(j => j.email === email)
    .slice(0, 100)
    .map(({ email: _e, ...j }) => j);
}

export function cancelPost(email, id) {
  const store = ctx.readStore();
  const job = bsky(store).jobs.find(j => j.id === id && j.email === email);
  if (!job) throw new BlueskyError('Post not found.', { status: 404 });
  if (job.status !== 'scheduled') throw new BlueskyError(`This post is already ${job.status}.`, { status: 409 });
  job.status = 'cancelled';
  removeJobMedia(id);
  ctx.writeStore(store);
  return { status: 'cancelled' };
}

function removeJobMedia(id) {
  const f = path.join(mediaDir(), `${id}.json`);
  if (/^[0-9a-f-]{36}$/.test(id) && fs.existsSync(f)) fs.rmSync(f);
}

// ---------------------------------------------------------------------------
// Scheduler worker
// ---------------------------------------------------------------------------
function recoverInterruptedJobs() {
  // A job left "publishing" means the server stopped mid-publish. We can't know whether Bluesky
  // received it, so fail it rather than risk a duplicate post.
  const store = ctx.readStore();
  let changed = false;
  for (const job of bsky(store).jobs) {
    if (job.status === 'publishing') {
      job.status = 'failed';
      job.error = 'Interrupted by a server restart. Check your Bluesky profile before re-posting.';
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
      // Claim one due job synchronously (read -> mark -> write) so it can't be picked twice.
      const store = ctx.readStore();
      const job = bsky(store).jobs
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
      try {
        const f = path.join(mediaDir(), `${job.id}.json`);
        if (job.imageCount) images = JSON.parse(fs.readFileSync(f, 'utf8'));
      } catch { /* media missing: publish text only */ }

      let outcome;
      try {
        outcome = { ok: true, result: await publishNow(job.email, { text: job.text, images }) };
      } catch (err) {
        outcome = { ok: false, err: friendlyPublishError(err) };
      }

      const s2 = ctx.readStore();
      const j2 = bsky(s2).jobs.find(j => j.id === job.id);
      if (j2) {
        if (outcome.ok) {
          Object.assign(j2, { status: 'published', publishedAt: new Date().toISOString(), uri: outcome.result.uri, url: outcome.result.url, error: undefined, nextAttemptAt: undefined });
          removeJobMedia(job.id);
        } else if (outcome.err.retryable && j2.attempts < MAX_ATTEMPTS) {
          j2.status = 'scheduled';
          j2.error = outcome.err.message;
          j2.nextAttemptAt = new Date(Date.now() + 2 ** j2.attempts * 60_000).toISOString(); // 2, 4 min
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

export function startBlueskyWorker() {
  const tick = () => runDueJobs().catch(err => console.error('[SocialPulse Bluesky] Worker error:', err));
  setInterval(tick, WORKER_INTERVAL_MS);
  setTimeout(tick, 2_000);
}

// ---------------------------------------------------------------------------
// Stats (public data from the Bluesky AppView; no auth needed)
// ---------------------------------------------------------------------------
export async function getAnalytics(email) {
  const acct = bsky(ctx.readStore()).accounts[email];
  if (!acct) throw new BlueskyError('Connect your Bluesky account first.', { status: 409, code: 'not_connected' });
  const [profile, feed] = await Promise.all([
    xrpc(APPVIEW, 'app.bsky.actor.getProfile', { query: { actor: acct.did } }),
    xrpc(APPVIEW, 'app.bsky.feed.getAuthorFeed', { query: { actor: acct.did, filter: 'posts_no_replies', limit: 30 } })
  ]).catch((err) => { throw friendlyPublishError(err); });
  const posts = (feed.feed || [])
    .filter(item => !item.reason && item.post && item.post.author && item.post.author.did === acct.did) // skip reposts
    .map(({ post }) => ({
      uri: post.uri,
      url: postUrl(profile.handle || acct.handle, post.uri),
      text: String(post.record && post.record.text || '').slice(0, 280),
      createdAt: post.record && post.record.createdAt,
      likes: post.likeCount || 0,
      reposts: post.repostCount || 0,
      replies: post.replyCount || 0,
      quotes: post.quoteCount || 0
    }));
  const totals = posts.reduce((t, p) => ({ likes: t.likes + p.likes, reposts: t.reposts + p.reposts, replies: t.replies + p.replies, quotes: t.quotes + p.quotes }), { likes: 0, reposts: 0, replies: 0, quotes: 0 });
  return {
    handle: profile.handle || acct.handle,
    displayName: profile.displayName || '',
    avatar: profile.avatar || '',
    followers: profile.followersCount || 0,
    following: profile.followsCount || 0,
    postsCount: profile.postsCount || 0,
    recentPosts: posts,
    recentTotals: totals,
    fetchedAt: new Date().toISOString()
  };
}
