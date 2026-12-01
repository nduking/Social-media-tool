import express from 'express';
import { pool, query } from '../db.js';
import { decryptSecret } from '../crypto.js';
import { verifyWebhookSignature, normalizeWebhookEvent } from '../gateways/gatewayAdapter.js';

const router = express.Router();

const ENV_SECRETS = {
  stripe: () => process.env.STRIPE_WEBHOOK_SECRET,
  paystack: () => process.env.PAYSTACK_SECRET_KEY,
  flutterwave: () => process.env.FLUTTERWAVE_WEBHOOK_HASH,
  paypal: () => process.env.PAYPAL_WEBHOOK_ID
};

/**
 * Unified Webhook Handler
 * POST /api/webhooks/:provider (stripe | paypal | paystack | flutterwave)
 */
router.post('/:provider', async (req, res, next) => {
  const provider = String(req.params.provider || '').toLowerCase();
  if (!['stripe', 'paypal', 'paystack', 'flutterwave'].includes(provider)) {
    return res.status(400).json({ error: 'Unknown payment gateway provider' });
  }

  try {
    const gwRes = await query('SELECT webhook_secret_enc FROM payment_gateways WHERE provider = $1', [provider]);
    const storedSecret = gwRes.rows[0]?.webhook_secret_enc ? decryptSecret(gwRes.rows[0].webhook_secret_enc) : '';
    const secret = ENV_SECRETS[provider]() || storedSecret || '';
    const signatureValid = await verifyWebhookSignature(provider, req, secret);

    if (!signatureValid) {
      return res.status(401).json({ error: `Invalid ${provider} webhook signature` });
    }

    const norm = normalizeWebhookEvent(provider, req.body);
    if (!norm || !norm.eventId) {
      return res.status(400).json({ error: 'Unrecognized webhook payload' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Idempotency check
      const dup = await client.query(
        'INSERT INTO webhook_events (provider, event_id, event_type, signature_valid, payload) VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT (provider, event_id) DO NOTHING RETURNING id',
        [provider, norm.eventId, norm.type, true, JSON.stringify(req.body)]
      );
      if (!dup.rows.length) {
        await client.query('ROLLBACK');
        return res.status(200).json({ received: true, duplicate: true });
      }

      // 2. Resolve customer
      let custRow = null;
      if (norm.customerId) {
        const r = await client.query('SELECT * FROM customers WHERE id = $1', [norm.customerId]);
        custRow = r.rows[0] || null;
      } else if (norm.customerEmail) {
        const r = await client.query('SELECT * FROM customers WHERE email = $1', [norm.customerEmail]);
        custRow = r.rows[0] || null;
      }

      // 3. Apply SaaS Lifecycle State Transitions
      if (custRow) {
        if (norm.type === 'payment.succeeded') {
          const inv = `INV-${Date.now()}`;
          await client.query(
            `INSERT INTO payments (invoice_number, customer_id, tier_id, gateway_provider, gateway_tx_id, amount_cents, currency, status, paid_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,'succeeded',NOW())`,
            [inv, custRow.id, norm.tierId || custRow.tier_id, provider, norm.txId, norm.amountCents, norm.currency]
          );
          await client.query(
            `UPDATE customers SET status = 'active', tier_id = COALESCE($2, tier_id), next_billing_at = NOW() + INTERVAL '30 days', updated_at = NOW() WHERE id = $1`,
            [custRow.id, norm.tierId]
          );
          await client.query(
            `INSERT INTO email_logs (customer_id, recipient, template_key, subject, body)
             VALUES ($1,$2,'receipt',$3,$4)`,
            [custRow.id, custRow.email, `Payment Confirmed (${inv})`, `Thank you! Your ${provider.toUpperCase()} payment succeeded.`]
          );
        } else if (norm.type === 'payment.failed') {
          await client.query(`UPDATE customers SET status = 'past_due', updated_at = NOW() WHERE id = $1`, [custRow.id]);
          await client.query(
            `INSERT INTO email_logs (customer_id, recipient, template_key, subject, body)
             VALUES ($1,$2,'dunning',$3,$4)`,
            [custRow.id, custRow.email, `Action Required: Payment Failed`, `Please update your payment method on ${provider.toUpperCase()} to keep your SocialPulse workspace active.`]
          );
        } else if (norm.type === 'payment.refunded' && norm.txId) {
          await client.query(`UPDATE payments SET status = 'refunded' WHERE gateway_tx_id = $1`, [norm.txId]);
        }
      }

      await client.query('UPDATE payment_gateways SET last_webhook_at = NOW() WHERE provider = $1', [provider]);
      await client.query('COMMIT');
      res.json({ received: true, event: norm.type });
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
});

export default router;
