import crypto from 'crypto';

const PREFIX = 'enc:v1:';

function deriveKey(raw) {
  return raw ? crypto.createHash('sha256').update(raw).digest() : null;
}

// ENCRYPTION_KEY is a dedicated secret for gateway credentials at rest. It is deliberately
// separate from ADMIN_API_KEY, which is sent with every admin request and so is more exposed.
function getEncryptionKey() {
  return deriveKey(process.env.ENCRYPTION_KEY || '');
}

// Older versions fell back to ADMIN_API_KEY. That key is still tried for *decryption only*, so
// existing secrets keep working; re-save them in the admin console to re-encrypt with ENCRYPTION_KEY.
function getLegacyDecryptionKey() {
  return deriveKey(process.env.ADMIN_API_KEY || '');
}

/**
 * Encrypts a gateway secret with AES-256-GCM using ENCRYPTION_KEY.
 * Fails closed in production if ENCRYPTION_KEY is not configured.
 */
export function encryptSecret(plaintext) {
  if (!plaintext) return '';
  const key = getEncryptionKey();
  if (!key) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('ENCRYPTION_KEY must be configured in production to store gateway secrets.');
    }
    console.warn('[SocialPulse crypto] ENCRYPTION_KEY is not set; storing gateway secret unencrypted (development only).');
    return String(plaintext);
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

function decryptWithKey(key, ivB64, tagB64, dataB64) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64')), decipher.final()]).toString('utf8');
}

/**
 * Decrypts a gateway secret stored by encryptSecret; passes through legacy plaintext values.
 */
export function decryptSecret(stored) {
  if (!stored) return '';
  const str = String(stored);
  if (!str.startsWith(PREFIX)) return str;
  const parts = str.slice(PREFIX.length).split(':');
  if (parts.length !== 3) throw new Error('Malformed encrypted secret.');

  const keys = [getEncryptionKey(), getLegacyDecryptionKey()].filter(Boolean);
  if (!keys.length) throw new Error('ENCRYPTION_KEY is required to decrypt stored gateway secrets.');
  for (const key of keys) {
    try {
      return decryptWithKey(key, ...parts);
    } catch { /* try next key */ }
  }
  throw new Error('Unable to decrypt stored gateway secret with the configured ENCRYPTION_KEY.');
}
