/**
 * Encryption at rest for social account tokens (Bluesky, Meta, ...). AES-256-GCM.
 * Key: SP_ENCRYPTION_KEY (required in production). In development a random key is created once
 * in <dataDir>/.encryption-key (git-ignored).
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

let key = null;

export function configureSecrets({ dataDir, isProduction }) {
  if (key) return;
  const raw = process.env.SP_ENCRYPTION_KEY;
  if (raw) {
    key = crypto.createHash('sha256').update(raw).digest();
    return;
  }
  if (isProduction) throw new Error('SP_ENCRYPTION_KEY must be set in production (encrypts stored social account tokens).');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  const keyFile = path.join(dataDir, '.encryption-key');
  if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  key = crypto.createHash('sha256').update(fs.readFileSync(keyFile, 'utf8').trim()).digest();
}

export function encryptSecret(text) {
  if (!key) throw new Error('Secrets not configured');
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return `v1:${iv.toString('base64')}:${c.getAuthTag().toString('base64')}:${data.toString('base64')}`;
}

export function decryptSecret(stored) {
  if (!key) throw new Error('Secrets not configured');
  const [v, iv, tag, data] = String(stored || '').split(':');
  if (v !== 'v1' || !iv || !tag || !data) throw new Error('Malformed encrypted value');
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([d.update(Buffer.from(data, 'base64')), d.final()]).toString('utf8');
}
