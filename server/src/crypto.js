import crypto from 'crypto';

const PREFIX = 'enc:v1:';

function getKey() {
  const raw = process.env.ENCRYPTION_KEY || process.env.ADMIN_API_KEY || '';
  if (!raw) return null;
  return crypto.createHash('sha256').update(raw).digest();
}

/**
 * Encrypts a gateway secret with AES-256-GCM when ENCRYPTION_KEY (or ADMIN_API_KEY) is set.
 * Fails closed in production if no encryption key is configured.
 */
export function encryptSecret(plaintext) {
  if (!plaintext) return '';
  const key = getKey();
  if (!key) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('ENCRYPTION_KEY must be configured in production to store gateway secrets.');
    }
    return String(plaintext);
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

/**
 * Decrypts a gateway secret stored by encryptSecret; passes through legacy plaintext values.
 */
export function decryptSecret(stored) {
  if (!stored) return '';
  const str = String(stored);
  if (!str.startsWith(PREFIX)) return str;
  const key = getKey();
  if (!key) {
    throw new Error('ENCRYPTION_KEY is required to decrypt stored gateway secrets.');
  }
  const parts = str.slice(PREFIX.length).split(':');
  if (parts.length !== 3) throw new Error('Malformed encrypted secret.');
  const [ivB64, tagB64, dataB64] = parts;
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64')), decipher.final()]);
  return decrypted.toString('utf8');
}
