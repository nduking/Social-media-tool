import express from 'express';
import crypto from 'crypto';
import { query } from '../db.js';
import { encryptSecret } from '../crypto.js';
import { createCheckoutSession, refundPayment } from '../gateways/gatewayAdapter.js';

const router = express.Router();

// ---------------------------------------------------------------------------
// Input validation helpers
// ---------------------------------------------------------------------------
const CUSTOMER_STATUSES = ['trialing', 'active', 'past_due', 'suspended', 'cancelled'];
const GATEWAYS = ['stripe', 'paypal', 'paystack', 'flutterwave'];
const GATEWAY_MODES = ['sandbox', 'live'];
const CURRENCIES = ['USD', 'NGN'];
const BILLING_CYCLES = ['monthly', 'annual'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class ValidationError extends Error {}

function bad(message) {
  throw new ValidationError(message);
}

function text(value, field, { max = 200, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) bad(`${field} is required.`);
    return undefined;
  }
  if (typeof value !== 'string') bad(`${field} must be a string.`);
  const v = value.trim();
  if (required && !v) bad(`${field} is required.`);
  if (v.length > max) bad(`${field} must be at most ${max} characters.`);
  return v;
}

function oneOf(value, field, allowed, { required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) bad(`${field} is required.`);
    return undefined;
  }
  if (!allowed.includes(value)) bad(`${field} must be one of: ${allowed.join(', ')}.`);
  return value;
}

function cents(value, field, { required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) bad(`${field} is required.`);
    return undefined;
  }
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 100_000_000) bad(`${field} must be a whole number of cents between 0 and 100000000.`);
  return n;
}

function email(value, field, { required = true } = {}) {
  const v = text(value, field, { max: 254, required });
  if (v !== undefined && !EMAIL_RE.test(v)) bad(`${field} must be a valid email address.`);
  return v === undefined ? v : v.toLowerCase();
}

function features(value) {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.length > 40) bad('features must be a list of at most 40 items.');
  return value.map((f, i) => text(f, `features[${i}]`, { max: 200, required: true }));
}

function bool(value, field) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'boolean') bad(`${field} must be true or false.`);
  return value;
}

// Checkout success/cancel URLs are handed to the payment gateway, which redirects the customer there.
// Only allow our own app origins, or the customer could be sent to an attacker's site after paying.
const REDIRECT_ORIGINS = String(process.env.CHECKOUT_REDIRECT_ORIGINS || process.env.APP_URL || 'https://app.socialpulse.io')
  .split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean);

function redirectUrl(value, field) {
  const v = text(value, field, { max: 2048 });
  if (v === undefined) return undefined;
  let u;
  try { u = new URL(v); } catch { bad(`${field} must be an absolute URL.`); }
  if (u.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && u.protocol === 'http:')) {
    bad(`${field} must use https.`);
  }
  if (!REDIRECT_ORIGINS.includes(u.origin)) bad(`${field} must point to one of: ${REDIRECT_ORIGINS.join(', ')}.`);
  return v;
}

function handleValidation(err, res, next) {
  if (err instanceof ValidationError) return res.status(400).json({ error: err.message });
  return next(err);
}

// Middleware: Admin API Key guard (fails closed unless ALLOW_INSECURE_DEV_ADMIN=true)
router.use((req, res, next) => {
  const configured = process.env.ADMIN_API_KEY;
  if (!configured) {
    if (process.env.ALLOW_INSECURE_DEV_ADMIN === 'true' && process.env.NODE_ENV !== 'production') {
      return next();
    }
    return res.status(503).json({ error: 'ADMIN_API_KEY is not configured on this server.' });
  }
  const provided = String(req.headers['x-admin-api-key'] || '');
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  if (!provided || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Unauthorized admin API request' });
  }
  next();
});

// ============================================================================
// 1. SUBSCRIPTION TIERS & PRICING CRUD
// ============================================================================
router.get('/tiers', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM subscription_tiers ORDER BY monthly_price_cents ASC');
    res.json({ tiers: rows });
  } catch (err) { handleValidation(err, res, next); }
});

router.post('/tiers', async (req, res, next) => {
  try {
    const b = req.body || {};
    const name = text(b.name, 'name', { max: 80, required: true });
    const id = text(b.id, 'id', { max: 64 });
    const slug = (id || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) return res.status(400).json({ error: 'id must contain letters or numbers.' });
    const values = [
      slug,
      name,
      text(b.tagline, 'tagline', { max: 300 }) ?? '',
      text(b.ribbon, 'ribbon', { max: 60 }) ?? '',
      cents(b.monthlyPriceCents, 'monthlyPriceCents', { required: true }),
      cents(b.annualPriceCents, 'annualPriceCents', { required: true }),
      text(b.accountsLimit, 'accountsLimit', { max: 40 }) ?? 'Unlimited',
      text(b.seatsLimit, 'seatsLimit', { max: 40 }) ?? '10+',
      bool(b.isPopular, 'isPopular') ?? false,
      JSON.stringify(features(b.features) ?? [])
    ];
    const { rows } = await query(
      `INSERT INTO subscription_tiers (id, name, tagline, ribbon, monthly_price_cents, annual_price_cents, accounts_limit, seats_limit, is_popular, features)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)
       RETURNING *`,
      values
    );
    res.status(201).json({ tier: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

router.put('/tiers/:id', async (req, res, next) => {
  try {
    const b = req.body || {};
    const name = text(b.name, 'name', { max: 80 });
    const tagline = text(b.tagline, 'tagline', { max: 300 });
    const ribbon = text(b.ribbon, 'ribbon', { max: 60 });
    const monthlyPriceCents = cents(b.monthlyPriceCents, 'monthlyPriceCents');
    const annualPriceCents = cents(b.annualPriceCents, 'annualPriceCents');
    const accountsLimit = text(b.accountsLimit, 'accountsLimit', { max: 40 });
    const seatsLimit = text(b.seatsLimit, 'seatsLimit', { max: 40 });
    const isPopular = bool(b.isPopular, 'isPopular');
    const featureList = features(b.features);
    const { rows } = await query(
      `UPDATE subscription_tiers
       SET name = COALESCE($2, name),
           tagline = COALESCE($3, tagline),
           ribbon = COALESCE($4, ribbon),
           monthly_price_cents = COALESCE($5, monthly_price_cents),
           annual_price_cents = COALESCE($6, annual_price_cents),
           accounts_limit = COALESCE($7, accounts_limit),
           seats_limit = COALESCE($8, seats_limit),
           is_popular = COALESCE($9, is_popular),
           features = COALESCE($10::jsonb, features),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [req.params.id, name ?? null, tagline ?? null, ribbon ?? null, monthlyPriceCents ?? null, annualPriceCents ?? null, accountsLimit ?? null, seatsLimit ?? null, isPopular ?? null, featureList ? JSON.stringify(featureList) : null]
    );
    if (!rows.length) return res.status(404).json({ error: 'Tier not found' });
    res.json({ tier: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

router.delete('/tiers/:id', async (req, res, next) => {
  try {
    const used = await query('SELECT COUNT(*)::int AS cnt FROM customers WHERE tier_id = $1', [req.params.id]);
    if (used.rows[0].cnt > 0) return res.status(409).json({ error: 'Cannot delete tier with active customers' });
    await query('DELETE FROM subscription_tiers WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) { handleValidation(err, res, next); }
});

// ============================================================================
// 2. PAYMENT GATEWAY INTEGRATIONS (Stripe, PayPal, Paystack, Flutterwave)
// ============================================================================
router.get('/gateways', async (_req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT provider, display_name, mode, is_connected, public_key, supported_currencies, last_webhook_at, updated_at FROM payment_gateways ORDER BY provider ASC'
    );
    res.json({ gateways: rows });
  } catch (err) { handleValidation(err, res, next); }
});

router.put('/gateways/:provider', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!GATEWAYS.includes(req.params.provider)) return res.status(404).json({ error: 'Gateway not found' });
    const mode = oneOf(b.mode, 'mode', GATEWAY_MODES) ?? 'sandbox';
    const isConnected = bool(b.isConnected, 'isConnected') ?? true;
    const publicKey = text(b.publicKey, 'publicKey', { max: 500 }) ?? '';
    const secretKey = text(b.secretKey, 'secretKey', { max: 500 }) ?? '';
    const webhookSecret = text(b.webhookSecret, 'webhookSecret', { max: 500 }) ?? '';
    const encSecret = secretKey ? encryptSecret(secretKey) : '';
    const encWebhook = webhookSecret ? encryptSecret(webhookSecret) : '';
    const { rows } = await query(
      `UPDATE payment_gateways
       SET mode = $2,
           is_connected = $3,
           public_key = $4,
           secret_key_encrypted = CASE WHEN $5 <> '' THEN $5 ELSE secret_key_encrypted END,
           webhook_secret_enc = CASE WHEN $6 <> '' THEN $6 ELSE webhook_secret_enc END,
           updated_at = NOW()
       WHERE provider = $1
       RETURNING provider, display_name, mode, is_connected, public_key, supported_currencies, updated_at`,
      [req.params.provider, mode, isConnected, publicKey, encSecret, encWebhook]
    );
    if (!rows.length) return res.status(404).json({ error: 'Gateway not found' });
    res.json({ gateway: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

// ============================================================================
// 3. CUSTOMER ACCOUNTS & LIFECYCLE
// ============================================================================
router.get('/customers', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.*, t.name AS tier_name, t.monthly_price_cents
       FROM customers c
       JOIN subscription_tiers t ON c.tier_id = t.id
       ORDER BY c.created_at DESC`
    );
    res.json({ customers: rows });
  } catch (err) { handleValidation(err, res, next); }
});

router.post('/customers', async (req, res, next) => {
  try {
    const b = req.body || {};
    const name = text(b.name, 'name', { max: 80, required: true });
    const company = text(b.company, 'company', { max: 100 }) ?? '';
    const customerEmail = email(b.email, 'email');
    const tierId = text(b.tierId, 'tierId', { max: 64 }) ?? 'standard';
    const status = oneOf(b.status, 'status', CUSTOMER_STATUSES) ?? 'trialing';
    const preferredGateway = oneOf(b.preferredGateway, 'preferredGateway', GATEWAYS) ?? 'stripe';
    const sendWelcome = bool(b.sendWelcome, 'sendWelcome') ?? true;
    const { rows } = await query(
      `INSERT INTO customers (name, company, email, tier_id, status, preferred_gateway, trial_ends_at, next_billing_at)
       VALUES ($1,$2,$3,$4,$5,$6, NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days')
       RETURNING *`,
      [name, company, customerEmail, tierId, status, preferredGateway]
    );
    const customer = rows[0];
    if (sendWelcome) {
      await query(
        `INSERT INTO email_logs (customer_id, recipient, template_key, subject, body)
         VALUES ($1,$2,'welcome',$3,$4)`,
        [customer.id, customer.email, `Welcome to SocialPulse, ${customer.name}!`, `Your ${tierId} workspace is ready.`]
      );
    }
    res.status(201).json({ customer });
  } catch (err) { handleValidation(err, res, next); }
});

router.patch('/customers/:id/tier', async (req, res, next) => {
  try {
    const tierId = text((req.body || {}).tierId, 'tierId', { max: 64, required: true });
    const { rows } = await query('UPDATE customers SET tier_id = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [req.params.id, tierId]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json({ customer: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

router.patch('/customers/:id/status', async (req, res, next) => {
  try {
    const status = oneOf((req.body || {}).status, 'status', CUSTOMER_STATUSES, { required: true });
    const { rows } = await query('UPDATE customers SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [req.params.id, status]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json({ customer: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

// ============================================================================
// 4. PAYMENTS, CHECKOUT & REFUNDS
// ============================================================================
router.get('/payments', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.*, c.name AS customer_name, c.email AS customer_email
       FROM payments p
       JOIN customers c ON p.customer_id = c.id
       ORDER BY p.created_at DESC`
    );
    res.json({ payments: rows });
  } catch (err) { handleValidation(err, res, next); }
});

router.post('/payments/checkout', async (req, res, next) => {
  try {
    const b = req.body || {};
    const customerId = text(b.customerId, 'customerId', { max: 64, required: true });
    const tierId = text(b.tierId, 'tierId', { max: 64, required: true });
    const provider = oneOf(b.provider, 'provider', GATEWAYS) ?? 'stripe';
    const billingCycle = oneOf(b.billingCycle, 'billingCycle', BILLING_CYCLES) ?? 'monthly';
    const currency = oneOf(typeof b.currency === 'string' ? b.currency.toUpperCase() : b.currency, 'currency', CURRENCIES) ?? 'USD';
    const successUrl = redirectUrl(b.successUrl, 'successUrl');
    const cancelUrl = redirectUrl(b.cancelUrl, 'cancelUrl');
    const custRes = await query('SELECT * FROM customers WHERE id = $1', [customerId]);
    const tierRes = await query('SELECT * FROM subscription_tiers WHERE id = $1', [tierId]);
    if (!custRes.rows.length || !tierRes.rows.length) return res.status(404).json({ error: 'Customer or Tier not found' });

    const session = await createCheckoutSession({
      provider,
      customer: custRes.rows[0],
      tier: tierRes.rows[0],
      billingCycle,
      currency,
      successUrl,
      cancelUrl
    });
    res.json(session);
  } catch (err) { handleValidation(err, res, next); }
});

router.post('/payments/:id/refund', async (req, res, next) => {
  try {
    const existing = await query('SELECT * FROM payments WHERE id = $1', [req.params.id]);
    if (!existing.rows.length) return res.status(404).json({ error: 'Payment not found' });
    const pay = existing.rows[0];
    if (pay.status === 'refunded') return res.status(409).json({ error: 'Payment is already refunded' });
    if (pay.status !== 'succeeded') return res.status(400).json({ error: 'Only succeeded payments can be refunded' });

    const gatewayResult = await refundPayment({
      provider: pay.gateway_provider,
      txId: pay.gateway_tx_id,
      amountCents: pay.amount_cents
    });

    const { rows } = await query(`UPDATE payments SET status = 'refunded' WHERE id = $1 RETURNING *`, [req.params.id]);
    res.json({ payment: rows[0], gatewayRefund: gatewayResult });
  } catch (err) { handleValidation(err, res, next); }
});

// ============================================================================
// 5. LIFECYCLE EMAILS & AUTOMATIONS
// ============================================================================
router.get('/emails', async (_req, res, next) => {
  try {
    const [logs, automations] = await Promise.all([
      query('SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 100'),
      query('SELECT * FROM email_automations ORDER BY id ASC')
    ]);
    res.json({ emails: logs.rows, automations: automations.rows });
  } catch (err) { handleValidation(err, res, next); }
});

router.post('/emails/send', async (req, res, next) => {
  try {
    const b = req.body || {};
    const customerId = text(b.customerId, 'customerId', { max: 64 }) ?? null;
    const recipient = email(b.recipient, 'recipient');
    const templateKey = text(b.templateKey, 'templateKey', { max: 40 }) ?? 'custom';
    const subject = text(b.subject, 'subject', { max: 300, required: true });
    const body = text(b.body, 'body', { max: 20000, required: true });
    const { rows } = await query(
      `INSERT INTO email_logs (customer_id, recipient, template_key, subject, body)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [customerId, recipient, templateKey, subject, body]
    );
    res.status(201).json({ email: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

router.patch('/automations/:id', async (req, res, next) => {
  try {
    const isEnabled = bool((req.body || {}).isEnabled, 'isEnabled');
    if (isEnabled === undefined) return res.status(400).json({ error: 'isEnabled is required.' });
    const { rows } = await query(
      'UPDATE email_automations SET is_enabled = $2, updated_at = NOW() WHERE id = $1 RETURNING *',
      [req.params.id, isEnabled]
    );
    if (!rows.length) return res.status(404).json({ error: 'Automation not found' });
    res.json({ automation: rows[0] });
  } catch (err) { handleValidation(err, res, next); }
});

export default router;
