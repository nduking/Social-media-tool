#!/usr/bin/env node
/**
 * Exposes the dev server through an ngrok tunnel on the address in SP_PUBLIC_URL.
 *
 *   npm run tunnel        (in another terminal: npm run dev)
 *
 * Needs ngrok installed and signed in once with `ngrok config add-authtoken <token>`.
 * SP_PUBLIC_URL must be your ngrok domain (free accounts get one fixed domain, e.g.
 * https://example-name.ngrok-free.dev), because OAuth providers only redirect to addresses
 * registered in advance. Then also set in server/.env:
 *   SP_TRUST_PROXY_HOPS=1   (rate limits see the visitor's address, not ngrok's)
 *   SP_COOKIE_SECURE=true   (the public address is HTTPS)
 */
import { spawn } from 'child_process';

const port = Number(process.env.SP_DEV_PORT) || 8080;
const raw = (process.env.SP_PUBLIC_URL || '').trim();

let url;
try { url = new URL(raw); } catch { /* reported below */ }
if (!url || url.protocol !== 'https:' || /^(localhost|127\.)/.test(url.hostname)) {
  console.error(`SP_PUBLIC_URL must be your https ngrok domain (currently "${raw || 'unset'}"). Set it in server/.env.`);
  process.exit(1);
}
if (process.env.SP_TRUST_PROXY_HOPS !== '1') console.warn('Note: set SP_TRUST_PROXY_HOPS=1 in server/.env when running behind the tunnel.');
if (process.env.SP_COOKIE_SECURE !== 'true') console.warn('Note: set SP_COOKIE_SECURE=true in server/.env when running behind the tunnel.');

console.log(`Tunnel: ${url.origin} -> http://localhost:${port}`);
console.log('Open the app at the tunnel address (sign-in and account connections redirect there).');
const child = spawn('ngrok', ['http', String(port), `--url=${url.origin}`], { stdio: 'inherit' });
child.on('error', (err) => {
  console.error(err.code === 'ENOENT' ? 'ngrok is not installed (macOS: brew install ngrok).' : err.message);
  process.exit(1);
});
child.on('exit', (code) => process.exit(code ?? 0));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
