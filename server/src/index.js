import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import adminRoutes from './routes/adminRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');

// JSON-only API: a document-blocking CSP plus basic hardening headers on every response.
app.use((_req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store'
  });
  next();
});

// CORS: only origins listed in CORS_ORIGINS (comma-separated) may call this API from a browser.
// Webhooks are server-to-server and unaffected. With no list configured, browsers are refused.
const allowedOrigins = String(process.env.CORS_ORIGINS || '')
  .split(',')
  .map(s => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    // Non-browser clients (curl, server-to-server, payment gateways) send no Origin header.
    if (!origin) return callback(null, true);
    return callback(null, allowedOrigins.includes(origin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'X-Admin-Api-Key']
}));

// Preserve rawBody for Stripe / Paystack / Flutterwave / PayPal webhook HMAC verification
app.use(express.json({
  limit: '256kb',
  verify: (req, _res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'socialpulse-billing-api', gateways: ['stripe', 'paypal', 'paystack', 'flutterwave'] });
});

app.use('/api/admin', adminRoutes);
app.use('/api/webhooks', webhookRoutes);

// Map well-known client errors to safe 4xx responses; never return internal error details.
const PG_CLIENT_ERRORS = {
  '23505': [409, 'A record with this value already exists.'],
  '23503': [400, 'A referenced record does not exist.'],
  '23514': [400, 'A value is outside the allowed range.'],
  '23502': [400, 'A required field is missing.'],
  '22P02': [400, 'A value has an invalid format.']
};

app.use((err, req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  const pgMapped = err && PG_CLIENT_ERRORS[err.code];
  if (pgMapped) {
    return res.status(pgMapped[0]).json({ error: pgMapped[1] });
  }
  const errorId = Math.random().toString(36).slice(2, 10);
  console.error(`[SocialPulse API Error ${errorId}] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({
    error: 'Internal server error.',
    errorId,
    ...(IS_PRODUCTION ? {} : { detail: err?.message })
  });
});

app.listen(PORT, () => {
  console.log(`[SocialPulse Billing API] Listening on http://localhost:${PORT}`);
  if (!allowedOrigins.length) {
    console.warn('[SocialPulse Billing API] CORS_ORIGINS is empty: browser requests from other origins will be refused.');
  }
});
