import express from 'express';
import { query } from '../db.js';
import { createCheckoutSession } from '../gateways/gatewayAdapter.js';

const router = express.Router();

// Middleware: Simple Admin API Key guard (set ADMIN_API_KEY in .env)
router.use((req, res, next) => {
  const configured = process.env.ADMIN_API_KEY;
  if (!configured) return next();
  const provided = req.headers['x-admin-api-key'];
  if (provided !== configured) return res.status(401).json({ error: 'Unauthorized admin API request' });
  next();
});

// ============================================================================
// 1. SUBSCRIPTION TIERS & PRICING CRUD
// ============================================================================
router.get('/tiers', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM subscription_tiers ORDER BY monthly_price_cents ASC');
    res.json({ tiers: rows });
  } catch (err) { next(err); }
});

router.post('/tiers', async (req, res, next) => {
  try {
    const { id, name, tagline = '', ribbon = '', monthlyPriceCents, annualPriceCents, accountsLimit = 'Unlimited', seatsLimit = '10+', isPopular = false, features = [] } = req.body;
    const slug = (id || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const { rows } = await query(
      `INSERT INTO subscription_tiers (id, name, tagline, ribbon, monthly_price_cents, annual_price_cents, accounts_limit, seats_limit, is_popular, features)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)
       RETURNING *`,
      [slug, name, tagline, ribbon, monthlyPriceCents, annualPriceCents, accountsLimit, seatsLimit, isPopular, JSON.stringify(features)]
    );
    res.status(201).json({ tier: rows[0] });
  } catch (err) { next(err); }
});

router.put('/tiers/:id', async (req, res, next) => {
  try {
    const { name, tagline, ribbon, monthlyPriceCents, annualPriceCents, accountsLimit, seatsLimit, isPopular, features } = req.body;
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
      [req.params.id, name, tagline, ribbon, monthlyPriceCents, annualPriceCents, accountsLimit, seatsLimit, isPopular, features ? JSON.stringify(features) : null]
    );
    if (!rows.length) return res.status(404).json({ error: 'Tier not found' });
    res.json({ tier: rows[0] });
  } catch (err) { next(err); }
});

router.delete('/tiers/:id', async (req, res, next) => {
  try {
    const used = await query('SELECT COUNT(*)::int AS cnt FROM customers WHERE tier_id = $1', [req.params.id]);
    if (used.rows[0].cnt > 0) return res.status(409).json({ error: 'Cannot delete tier with active customers' });
    await query('DELETE FROM subscription_tiers WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) { next(err); }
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
  } catch (err) { next(err); }
});

router.put('/gateways/:provider', async (req, res, next) => {
  try {
    const { mode = 'sandbox', isConnected = true, publicKey = '', secretKey = '', webhookSecret = '' } = req.body;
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
      [req.params.provider, mode, isConnected, publicKey, secretKey, webhookSecret]
    );
    if (!rows.length) return res.status(404).json({ error: 'Gateway not found' });
    res.json({ gateway: rows[0] });
  } catch (err) { next(err); }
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
  } catch (err) { next(err); }
});

router.post('/customers', async (req, res, next) => {
  try {
    const { name, company = '', email, tierId = 'standard', status = 'trialing', preferredGateway = 'stripe', sendWelcome = true } = req.body;
    const { rows } = await query(
      `INSERT INTO customers (name, company, email, tier_id, status, preferred_gateway, trial_ends_at, next_billing_at)
       VALUES ($1,$2,$3,$4,$5,$6, NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days')
       RETURNING *`,
      [name, company, email, tierId, status, preferredGateway]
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
  } catch (err) { next(err); }
});

router.patch('/customers/:id/tier', async (req, res, next) => {
  try {
    const { tierId } = req.body;
    const { rows } = await query('UPDATE customers SET tier_id = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [req.params.id, tierId]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json({ customer: rows[0] });
  } catch (err) { next(err); }
});

router.patch('/customers/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const { rows } = await query('UPDATE customers SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [req.params.id, status]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json({ customer: rows[0] });
  } catch (err) { next(err); }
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
  } catch (err) { next(err); }
});

router.post('/payments/checkout', async (req, res, next) => {
  try {
    const { customerId, tierId, provider = 'stripe', billingCycle = 'monthly', currency = 'USD', successUrl, cancelUrl } = req.body;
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
  } catch (err) { next(err); }
});

router.post('/payments/:id/refund', async (req, res, next) => {
  try {
    const { rows } = await query(`UPDATE payments SET status = 'refunded' WHERE id = $1 RETURNING *`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Payment not found' });
    res.json({ payment: rows[0] });
  } catch (err) { next(err); }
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
  } catch (err) { next(err); }
});

router.post('/emails/send', async (req, res, next) => {
  try {
    const { customerId = null, recipient, templateKey = 'custom', subject, body } = req.body;
    const { rows } = await query(
      `INSERT INTO email_logs (customer_id, recipient, template_key, subject, body)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [customerId, recipient, templateKey, subject, body]
    );
    res.status(201).json({ email: rows[0] });
  } catch (err) { next(err); }
});

router.patch('/automations/:id', async (req, res, next) => {
  try {
    const { isEnabled } = req.body;
    const { rows } = await query(
      'UPDATE email_automations SET is_enabled = $2, updated_at = NOW() WHERE id = $1 RETURNING *',
      [req.params.id, Boolean(isEnabled)]
    );
    if (!rows.length) return res.status(404).json({ error: 'Automation not found' });
    res.json({ automation: rows[0] });
  } catch (err) { next(err); }
});

export default router;
