#!/usr/bin/env node
/**
 * Verifies the Google sign-in (OAuth) configuration without needing a browser or a user login.
 *
 *   npm run verify:google        (from the server/ folder; reads server/.env)
 *
 * Checks:
 *  1. GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are set and look like Google credentials
 *  2. Google recognises the client ID and accepts the secret
 *     (a token request with a dummy code: "invalid_grant" = credentials OK, "invalid_client" = wrong)
 *  3. The redirect URI the dev server will use is registered for this client
 *     (Google's consent page reports "redirect_uri_mismatch" otherwise)
 *
 * The client secret is never printed. Only Google's own endpoints are contacted.
 */

const PORT = Number(process.env.SP_DEV_PORT || process.env.PORT) || 8080;
const PUBLIC_URL = (process.env.SP_PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const REDIRECT_URI = `${PUBLIC_URL}/api/auth/google/callback`;
const CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const CLIENT_SECRET = (process.env.GOOGLE_CLIENT_SECRET || '').trim();

let failures = 0;
const ok = (msg) => console.log(`  ✅ ${msg}`);
const warn = (msg) => console.log(`  ⚠️  ${msg}`);
const fail = (msg) => { failures += 1; console.log(`  ❌ ${msg}`); };
const mask = (s) => (s.length > 12 ? `${s.slice(0, 7)}…${s.slice(-3)}` : '…');

async function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

console.log('\nGoogle sign-in configuration check\n');

// ---------------------------------------------------------------------------
console.log('1. Settings');
if (!CLIENT_ID) fail('GOOGLE_CLIENT_ID is not set (add it to server/.env).');
else if (!/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(CLIENT_ID)) fail(`GOOGLE_CLIENT_ID doesn't look like a Google client ID (expected "<numbers>-<id>.apps.googleusercontent.com").`);
else ok(`GOOGLE_CLIENT_ID is set (${CLIENT_ID.split('-')[0]}-….apps.googleusercontent.com)`);

if (!CLIENT_SECRET) fail('GOOGLE_CLIENT_SECRET is not set (add it to server/.env).');
else if (!CLIENT_SECRET.startsWith('GOCSPX-')) warn(`GOOGLE_CLIENT_SECRET is set (${mask(CLIENT_SECRET)}) but doesn't start with "GOCSPX-" like current Google secrets.`);
else ok(`GOOGLE_CLIENT_SECRET is set (${mask(CLIENT_SECRET)})`);

console.log(`  ℹ️  Redirect URI the dev server will use: ${REDIRECT_URI}`);
if (!process.env.SP_PUBLIC_URL && !process.env.SP_DEV_PORT && process.env.PORT) {
  warn(`SP_PUBLIC_URL and SP_DEV_PORT are not set, so the dev server falls back to PORT=${process.env.PORT} (the billing API's port). Set SP_DEV_PORT=8080 and SP_PUBLIC_URL in server/.env.`);
}

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.log(`\nResult: not configured. Fill in the Google section of server/.env (see .env.example), then re-run.\n`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
console.log('\n2. Client ID and secret (asking Google)');
try {
  const res = await fetchWithTimeout('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: 'verification-dummy-code',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: REDIRECT_URI
    })
  });
  const data = await res.json().catch(() => ({}));
  if (data.error === 'invalid_grant') {
    ok('Google recognises the client ID and accepted the secret.');
  } else if (data.error === 'invalid_client') {
    fail(/not found/i.test(data.error_description || '')
      ? 'Google does not know this client ID (deleted, mistyped, or from another project).'
      : 'Google rejected the client secret for this client ID (wrong or rotated secret).');
  } else if (data.error === 'unauthorized_client') {
    fail('This client is not allowed to use the authorization-code flow. Create a client of type "Web application".');
  } else if (data.error === 'redirect_uri_mismatch') {
    ok('Client ID and secret accepted.');
    fail(`Redirect URI not registered: ${REDIRECT_URI}`);
  } else {
    warn(`Unexpected answer from Google (HTTP ${res.status}): ${data.error || 'no error code'} ${data.error_description || ''}`.trim());
  }
} catch (err) {
  fail(`Could not reach Google's token endpoint: ${err.message}`);
}

// ---------------------------------------------------------------------------
console.log('\n3. Redirect URI registration (asking Google)');
try {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile'
  });
  const res = await fetchWithTimeout(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, { redirect: 'manual' });
  const location = res.headers.get('location') || '';
  const authError = location ? new URL(location).searchParams.get('authError') : null;
  if (authError) {
    // Google encodes the error as base64 (protobuf); the error code is plain text inside it.
    const decoded = Buffer.from(authError.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1');
    const code = (decoded.match(/[a-z_]{6,}/) || ['unknown_error'])[0];
    if (code === 'redirect_uri_mismatch') {
      fail(`Redirect URI is NOT registered for this client: ${REDIRECT_URI}\n     Add it under Google Cloud Console → APIs & Services → Credentials → your OAuth client → Authorized redirect URIs.`);
    } else if (code === 'invalid_client' || code === 'deleted_client' || code === 'disabled_client') {
      fail(`Google reports "${code}" for this client ID.`);
    } else {
      fail(`Google's sign-in page reports "${code}".`);
    }
  } else if (res.status >= 300 && res.status < 400 && location) {
    ok(`Redirect URI is registered: ${REDIRECT_URI}`);
  } else if (res.status === 200) {
    ok(`Google showed its sign-in page, so the redirect URI is accepted: ${REDIRECT_URI}`);
  } else {
    warn(`Unexpected response from Google's sign-in page (HTTP ${res.status}).`);
  }
} catch (err) {
  fail(`Could not reach Google's sign-in page: ${err.message}`);
}

// ---------------------------------------------------------------------------
console.log(failures
  ? `\nResult: ${failures} problem(s) found. Fix them and re-run.\n`
  : '\nResult: Google sign-in is configured correctly. Restart the dev server (npm run dev) to pick up the settings.\n');
console.log('Reminder: while the OAuth consent screen is in "Testing" mode, only the test users listed there can sign in.\n');
process.exit(failures ? 1 : 0);
