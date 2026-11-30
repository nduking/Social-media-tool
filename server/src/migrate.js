import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationPath = path.join(__dirname, '..', 'migrations', '001_saas_billing_schema.sql');

async function runMigration() {
  const sql = fs.readFileSync(migrationPath, 'utf8');
  console.log('[SocialPulse Migrate] Running 001_saas_billing_schema.sql...');
  await pool.query(sql);
  console.log('[SocialPulse Migrate] Migration complete.');
  await pool.end();
}

runMigration().catch((err) => {
  console.error('[SocialPulse Migrate] Failed:', err);
  process.exit(1);
});
