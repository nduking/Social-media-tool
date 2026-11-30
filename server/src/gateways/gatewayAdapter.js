import crypto from 'crypto';

/**
 * Unified Multi-Gateway Payment Adapter
 * Supports: Stripe, PayPal, Paystack, Flutterwave
 */

export async function createCheckoutSession({ provider, customer, tier, billingCycle = 'monthly', currency = 'USD', successUrl, cancelUrl }) {
  const curr = currency.toUpperCase();
  const amountCents = curr === 'NGN'
    ? (billingCycle === 'annual' ? (tier.annual_price_ngn_kobo || tier.annual_price_cents * 1500) * 12 : (tier.monthly_price_ngn_kobo || tier.monthly_price_cents * 1500))
    : (billingCycle === 'annual' ? tier.annual_price_cents * 12 : tier.monthly_price_cents);
  const reference = `SP-${provider.toUpperCase()}-${Date.now()}`;

  switch (provider) {
    case 'stripe': {
      const secret = process.env.STRIPE_SECRET_KEY;
      if (!secret) throw new Error('STRIPE_SECRET_KEY is not configured');
      const params = new URLSearchParams({
        mode: 'subscription',
        'customer_email': customer.email,
        'line_items[0][price_data][currency]': currency.toLowerCase(),
        'line_items[0][price_data][product_data][name]': `SocialPulse ${tier.name} (${billingCycle})`,
        'line_items[0][price_data][unit_amount]': String(amountCents),
        'line_items[0][price_data][recurring][interval]': billingCycle === 'annual' ? 'year' : 'month',
        'line_items[0][quantity]': '1',
        success_url: successUrl || 'https://app.socialpulse.io/billing/success?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: cancelUrl || 'https://app.socialpulse.io/billing/cancel',
        'metadata[customer_id]': customer.id,
        'metadata[tier_id]': tier.id
      });
      const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Stripe checkout failed');
      return { provider, reference: data.id, checkoutUrl: data.url, amountCents, currency };
    }

    case 'paystack': {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      if (!secret) throw new Error('PAYSTACK_SECRET_KEY is not configured');
      const res = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: customer.email,
          amount: amountCents, // Paystack uses kobo/cents
          currency: currency.toUpperCase(),
          reference,
          callback_url: successUrl || 'https://app.socialpulse.io/billing/success',
          metadata: { customer_id: customer.id, tier_id: tier.id, billing_cycle: billingCycle }
        })
      });
      const data = await res.json();
      if (!res.ok || !data.status) throw new Error(data.message || 'Paystack initialize failed');
      return { provider, reference: data.data.reference, checkoutUrl: data.data.authorization_url, amountCents, currency };
    }

    case 'flutterwave': {
      const secret = process.env.FLUTTERWAVE_SECRET_KEY;
      if (!secret) throw new Error('FLUTTERWAVE_SECRET_KEY is not configured');
      const res = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tx_ref: reference,
          amount: (amountCents / 100).toFixed(2),
          currency: currency.toUpperCase(),
          redirect_url: successUrl || 'https://app.socialpulse.io/billing/success',
          customer: { email: customer.email, name: customer.name },
          customizations: { title: `SocialPulse ${tier.name}`, description: `${billingCycle} subscription` },
          meta: { customer_id: customer.id, tier_id: tier.id }
        })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') throw new Error(data.message || 'Flutterwave payment failed');
      return { provider, reference, checkoutUrl: data.data.link, amountCents, currency };
    }

    case 'paypal': {
      const clientId = process.env.PAYPAL_CLIENT_ID;
      const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
      if (!clientId || !clientSecret) throw new Error('PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET not configured');
      const base = process.env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
      const tokenRes = await fetch(`${base}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'grant_type=client_credentials'
      });
      const tokenData = await tokenRes.json();
      const orderRes = await fetch(`${base}/v2/checkout/orders`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenData.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [{
            reference_id: reference,
            custom_id: JSON.stringify({ customer_id: customer.id, tier_id: tier.id }),
            amount: { currency_code: currency.toUpperCase(), value: (amountCents / 100).toFixed(2) }
          }],
          application_context: {
            return_url: successUrl || 'https://app.socialpulse.io/billing/success',
            cancel_url: cancelUrl || 'https://app.socialpulse.io/billing/cancel'
          }
        })
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.message || 'PayPal order failed');
      const approveLink = (orderData.links || []).find(l => l.rel === 'approve')?.href;
      return { provider, reference: orderData.id, checkoutUrl: approveLink, amountCents, currency };
    }

    default:
      throw new Error(`Unsupported payment gateway: ${provider}`);
  }
}

/**
 * Cryptographic Webhook Signature Verification per Provider
 */
export function verifyWebhookSignature(provider, req, secret) {
  const rawBody = req.rawBody || '';

  if (provider === 'stripe') {
    const sigHeader = req.headers['stripe-signature'] || '';
    const parts = Object.fromEntries(sigHeader.split(',').map(kv => kv.split('=')));
    if (!parts.t || !parts.v1 || !secret) return false;
    const expected = crypto.createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
  }

  if (provider === 'paystack') {
    const sig = req.headers['x-paystack-signature'] || '';
    if (!sig || !secret) return false;
    const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
    return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  }

  if (provider === 'flutterwave') {
    const verifHash = req.headers['verif-hash'] || '';
    if (!verifHash || !secret) return false;
    return verifHash.length === secret.length && crypto.timingSafeEqual(Buffer.from(verifHash), Buffer.from(secret));
  }

  if (provider === 'paypal') {
    // PayPal requires transmission-sig + cert/webhook_id; validate presence here & optionally verify via PayPal /v1/notifications/verify-webhook-signature
    return Boolean(req.headers['paypal-transmission-sig'] && req.headers['paypal-transmission-id']);
  }

  return false;
}

/**
 * Normalizes provider-specific webhook payloads into unified SocialPulse billing events
 */
export function normalizeWebhookEvent(provider, payload) {
  if (provider === 'stripe') {
    const obj = payload?.data?.object || {};
    const typeMap = {
      'invoice.payment_succeeded': 'payment.succeeded',
      'checkout.session.completed': 'payment.succeeded',
      'invoice.payment_failed': 'payment.failed',
      'charge.refunded': 'payment.refunded'
    };
    return {
      eventId: payload.id,
      type: typeMap[payload.type] || payload.type,
      customerEmail: obj.customer_email || obj.receipt_email || null,
      customerId: obj.metadata?.customer_id || null,
      tierId: obj.metadata?.tier_id || null,
      txId: obj.payment_intent || obj.id,
      amountCents: obj.amount_paid || obj.amount_total || obj.amount || 0,
      currency: (obj.currency || 'USD').toUpperCase()
    };
  }

  if (provider === 'paystack') {
    const d = payload?.data || {};
    const typeMap = {
      'charge.success': 'payment.succeeded',
      'invoice.payment_failed': 'payment.failed',
      'refund.processed': 'payment.refunded'
    };
    return {
      eventId: String(d.id || d.reference || Date.now()),
      type: typeMap[payload.event] || payload.event,
      customerEmail: d.customer?.email || null,
      customerId: d.metadata?.customer_id || null,
      tierId: d.metadata?.tier_id || null,
      txId: d.reference || String(d.id),
      amountCents: d.amount || 0,
      currency: (d.currency || 'NGN').toUpperCase()
    };
  }

  if (provider === 'flutterwave') {
    const d = payload?.data || {};
    const isSuccess = payload?.event === 'charge.completed' && d.status === 'successful';
    return {
      eventId: String(d.id || d.tx_ref || Date.now()),
      type: isSuccess ? 'payment.succeeded' : (d.status === 'failed' ? 'payment.failed' : payload?.event),
      customerEmail: d.customer?.email || null,
      customerId: d.meta?.customer_id || null,
      tierId: d.meta?.tier_id || null,
      txId: d.tx_ref || String(d.id),
      amountCents: Math.round((Number(d.amount) || 0) * 100),
      currency: (d.currency || 'NGN').toUpperCase()
    };
  }

  if (provider === 'paypal') {
    const r = payload?.resource || {};
    const typeMap = {
      'PAYMENT.CAPTURE.COMPLETED': 'payment.succeeded',
      'PAYMENT.SALE.COMPLETED': 'payment.succeeded',
      'PAYMENT.CAPTURE.DENIED': 'payment.failed',
      'PAYMENT.CAPTURE.REFUNDED': 'payment.refunded'
    };
    let meta = {};
    try { if (r.custom_id) meta = JSON.parse(r.custom_id); } catch {}
    return {
      eventId: payload.id || r.id,
      type: typeMap[payload.event_type] || payload.event_type,
      customerEmail: r.payer?.email_address || null,
      customerId: meta.customer_id || null,
      tierId: meta.tier_id || null,
      txId: r.id,
      amountCents: Math.round((Number(r.amount?.value) || 0) * 100),
      currency: (r.amount?.currency_code || 'USD').toUpperCase()
    };
  }

  return null;
}
