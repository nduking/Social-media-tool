import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import adminRoutes from './routes/adminRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());

// Preserve rawBody for Stripe / Paystack / Flutterwave / PayPal webhook HMAC verification
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'socialpulse-billing-api', gateways: ['stripe', 'paypal', 'paystack', 'flutterwave'] });
});

app.use('/api/admin', adminRoutes);
app.use('/api/webhooks', webhookRoutes);

app.use((err, _req, res, _next) => {
  console.error('[SocialPulse API Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`[SocialPulse Billing API] Listening on http://localhost:${PORT}`);
});
