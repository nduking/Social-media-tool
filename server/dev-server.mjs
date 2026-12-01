import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const PORT = Number(process.env.PORT) || 8080;

// Admin credentials & token: set via env vars in production; dev defaults for local testing.
const ADMIN_EMAIL = (process.env.SP_ADMIN_EMAIL || 'admin@socialpulse.io').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.SP_ADMIN_PASSWORD || 'Admin@2026!';
const ADMIN_TOKEN = process.env.SP_ADMIN_TOKEN || 'sp-dev-admin-2026';
const SESSION_SECRET = process.env.SP_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Password hashing (Node built-in crypto.scryptSync with per-user random salt)
function hashPassword(password) {
  if (!password) return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(plain, stored) {
  if (!stored) return true;
  if (stored.startsWith('scrypt:')) {
    const [, salt, expectedHex] = stored.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(String(plain), salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  if (stored.startsWith('sha256:')) {
    const legacy = 'sha256:' + crypto.createHash('sha256').update('sp-pw-salt-v1:' + String(plain)).digest('hex');
    const a = Buffer.from(legacy);
    const b = Buffer.from(stored);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  // Legacy plaintext compatibility
  return String(plain) === String(stored);
}

function issueUserToken(email) {
  const payload = Buffer.from(JSON.stringify({
    email: String(email).trim().toLowerCase(),
    exp: Date.now() + 7 * 24 * 3600_000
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

function sanitizeCustomer(c) {
  if (!c || typeof c !== 'object') return c;
  const { password, ...safe } = c;
  return safe;
}

// Simple in-memory rate limiter per IP + bucket
const rateBuckets = new Map();
function checkRateLimit(req, res, bucket, maxAttempts = 20, windowMs = 15 * 60_000) {
  const ip = extractClientIp(req) || 'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  let entry = rateBuckets.get(key);
  if (!entry || now - entry.start > windowMs) {
    entry = { count: 0, start: now };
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
  '.ico': 'image/x-icon'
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
      userAccounts: parsed.userAccounts && typeof parsed.userAccounts === 'object' ? parsed.userAccounts : {}
    };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function writeStore(store) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

const geoCache = new Map();

function isPrivateIp(ip) {
  if (!ip) return true;
  const clean = ip.replace(/^::ffff:/, '');
  return clean === '127.0.0.1' || clean === '::1' || clean.startsWith('10.') ||
    clean.startsWith('192.168.') || /^172\.(1[6-9]|2\d|3[01])\./.test(clean);
}

function extractClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  const realIp = req.headers['x-real-ip'];
  if (realIp) return String(realIp).trim();
  return req.socket?.remoteAddress || '';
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

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token, X-User-Token, Authorization'
  });
  res.end(JSON.stringify(data));
}

function requireAdminToken(req, res) {
  const token = (req.headers['x-admin-token'] || '').trim();
  const a = Buffer.from(token);
  const b = Buffer.from(ADMIN_TOKEN);
  if (!token || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized: valid X-Admin-Token header required.' });
    return false;
  }
  return true;
}

function requireUserForEmail(req, res, targetEmail) {
  const adminHeader = (req.headers['x-admin-token'] || '').trim();
  if (adminHeader && adminHeader.length === ADMIN_TOKEN.length &&
      crypto.timingSafeEqual(Buffer.from(adminHeader), Buffer.from(ADMIN_TOKEN))) {
    return true;
  }
  const authHeader = String(req.headers['authorization'] || '');
  const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  const userToken = bearer || String(req.headers['x-user-token'] || '').trim();
  const claims = verifyUserToken(userToken);
  if (!claims || claims.email !== String(targetEmail || '').trim().toLowerCase()) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized: valid user session token required.' });
    return false;
  }
  return true;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 2e6) req.destroy(); });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { resolve({}); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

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
    const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { ok: false, error: 'Valid email is required.' });
    }

    const store = readStore();
    const tier = store.tiers.find(t => t.id === body.plan) || store.tiers[1] || store.tiers[0];
    let cust = store.customers.find(c => c.email.toLowerCase() === email);

    const geo = await lookupGeoForRequest(req, url);
    const currency = (body.currency || geo.currency || 'USD').toUpperCase() === 'NGN' ? 'NGN' : 'USD';
    const countryCode = (body.countryCode || geo.countryCode || 'US').toUpperCase().slice(0, 2);

    if (cust) {
      if (cust.status === 'suspended') return sendJson(res, 403, { ok: false, error: 'Account is suspended.' });
      if (cust.password && (!body.password || !verifyPassword(body.password, cust.password))) {
        return sendJson(res, 409, { ok: false, error: 'An account with this email already exists. Please log in.' });
      }
      cust.tier = tier.id;
      cust.mrr = Number(tier.monthlyPrice) || 59;
      cust.currency = currency;
      cust.countryCode = countryCode;
      if (body.password) cust.password = hashPassword(body.password);
    } else {
      const mNgn = Number(tier.monthlyNgn) || (Number(tier.monthlyPrice) * 1500);
      const trialPriceLabel = currency === 'NGN' ? `₦${mNgn.toLocaleString()}/mo` : `$${tier.monthlyPrice}/mo`;
      cust = {
        id: 'cus-' + Date.now(),
        name: String(body.name || email.split('@')[0]).trim().slice(0, 80),
        company: String(body.company || 'Workspace').trim().slice(0, 100),
        email,
        password: body.password ? hashPassword(body.password) : '',
        tier: tier.id,
        status: 'trialing',
        accounts: 0,
        postsMonth: 0,
        mrr: Number(tier.monthlyPrice) || 59,
        currency,
        countryCode,
        nextBilling: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
        provider: String(body.provider || 'email').slice(0, 32)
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
    return sendJson(res, 200, { ok: true, customer: sanitizeCustomer(cust), token: issueUserToken(cust.email) });
  }

  if (pathname === '/api/public/login' && req.method === 'POST') {
    if (!checkRateLimit(req, res, 'login', 20, 15 * 60_000)) return;
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const provider = String(body.provider || 'email');
    const store = readStore();
    const cust = store.customers.find(c => c.email.toLowerCase() === email);
    if (!cust) return sendJson(res, 404, { ok: false, error: 'No account found for this email. Please sign up first.' });
    if (cust.status === 'suspended') return sendJson(res, 403, { ok: false, error: 'Account is suspended. Please contact support.' });

    if (cust.password) {
      if (provider !== 'email') {
        return sendJson(res, 401, { ok: false, error: 'This account uses password authentication. Please sign in with email and password.' });
      }
      if (!verifyPassword(body.password || '', cust.password)) {
        return sendJson(res, 401, { ok: false, error: 'Incorrect password.' });
      }
      if (!cust.password.startsWith('scrypt:')) {
        cust.password = hashPassword(body.password || '');
        writeStore(store);
      }
    } else if (provider !== 'email' && cust.provider && cust.provider !== provider) {
      return sendJson(res, 401, { ok: false, error: `Please sign in with ${cust.provider}.` });
    }

    return sendJson(res, 200, { ok: true, customer: sanitizeCustomer(cust), token: issueUserToken(cust.email) });
  }

  if (pathname === '/api/admin/login' && req.method === 'POST') {
    if (!checkRateLimit(req, res, 'admin-login', 10, 15 * 60_000)) return;
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      return sendJson(res, 200, {
        ok: true,
        token: ADMIN_TOKEN,
        admin: { role: 'super_admin', email: ADMIN_EMAIL, name: 'Super Admin' }
      });
    }
    return sendJson(res, 401, { ok: false, error: 'Invalid Super Admin credentials.' });
  }

  if (pathname === '/api/admin/logout' && req.method === 'POST') {
    return sendJson(res, 200, { ok: true });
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
    const email = String(body.email || '').trim().toLowerCase();
    const accounts = Array.isArray(body.accounts) ? body.accounts : [];
    if (!email) return sendJson(res, 400, { ok: false, error: 'Email required' });
    if (!requireUserForEmail(req, res, email)) return;

    const store = readStore();
    store.userAccounts[email] = accounts;
    const cust = store.customers.find(c => c.email.toLowerCase() === email);
    if (cust) cust.accounts = accounts.length;
    writeStore(store);
    return sendJson(res, 200, { ok: true, accounts });
  }

  if (pathname === '/api/admin/state' && req.method === 'GET') {
    if (!requireAdminToken(req, res)) return;
    const store = readStore();
    return sendJson(res, 200, {
      ...store,
      customers: store.customers.map(sanitizeCustomer)
    });
  }

  if (pathname === '/api/admin/sync' && req.method === 'POST') {
    if (!requireAdminToken(req, res)) return;
    const body = await readBody(req);
    const store = readStore();
    if (Array.isArray(body.customers) && body.customers.length <= 5000) {
      const existingById = new Map(store.customers.map(c => [c.id, c]));
      store.customers = body.customers
        .filter(c => c && typeof c === 'object' && c.email)
        .map(c => ({
          ...c,
          password: c.password ? hashPassword(c.password) : (existingById.get(c.id)?.password || '')
        }));
    }
    if (Array.isArray(body.tiers) && body.tiers.length > 0 && body.tiers.length <= 20) {
      store.tiers = body.tiers.filter(t => t && typeof t === 'object' && t.id && t.name);
    }
    if (Array.isArray(body.emails) && body.emails.length <= 5000) {
      store.emails = body.emails.filter(e => e && typeof e === 'object');
    }
    writeStore(store);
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
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`[SocialPulse Dev Server] Running at http://localhost:${PORT} (landing.html at /)`);
});
