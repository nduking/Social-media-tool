-- ============================================================================
-- SocialPulse SaaS Billing, Tiers, Multi-Gateway & Lifecycle Email Migration
-- PostgreSQL 15+
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Subscription Tiers (Dynamic SaaS Plans)
CREATE TABLE IF NOT EXISTS subscription_tiers (
  id                  TEXT PRIMARY KEY,                -- e.g., 'individual', 'standard', 'platinum', 'enterprise'
  name                TEXT NOT NULL,
  tagline             TEXT NOT NULL DEFAULT '',
  ribbon              TEXT NOT NULL DEFAULT '',
  monthly_price_cents     INTEGER NOT NULL CHECK (monthly_price_cents >= 0),
  annual_price_cents      INTEGER NOT NULL CHECK (annual_price_cents >= 0),
  monthly_price_ngn_kobo  BIGINT NOT NULL DEFAULT 0 CHECK (monthly_price_ngn_kobo >= 0),
  annual_price_ngn_kobo   BIGINT NOT NULL DEFAULT 0 CHECK (annual_price_ngn_kobo >= 0),
  currency                TEXT NOT NULL DEFAULT 'USD',
  accounts_limit      TEXT NOT NULL DEFAULT '3',
  seats_limit         TEXT NOT NULL DEFAULT '1 Seat',
  is_popular          BOOLEAN NOT NULL DEFAULT FALSE,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  features            JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default Individual, Standard & Platinum tiers
INSERT INTO subscription_tiers (id, name, tagline, ribbon, monthly_price_cents, annual_price_cents, monthly_price_ngn_kobo, annual_price_ngn_kobo, accounts_limit, seats_limit, is_popular, features)
VALUES
  ('individual', 'Individual', 'For solo creators, freelancers & personal brands getting started.', '', 1900, 1500, 2850000, 2250000, '3', '1 Seat', FALSE,
   '["3 Social Accounts (X, Instagram, Facebook)", "30 Scheduled Posts / month", "Visual Content Calendar", "Basic Analytics (7d & 30d)", "AI Best Times to Post"]'::jsonb),
  ('standard', 'Standard', 'For growing brands & marketing teams automating multi-channel growth.', 'Most Popular', 5900, 4900, 8850000, 7350000, '10', '3 Seats', TRUE,
   '["10 Social Accounts (All 5 platforms)", "Unlimited Scheduling + Bulk CSV", "3 Team Seats Included", "Unified Social Inbox", "RSS Auto-Posting", "AI Video Script & Caption Studios", "Full Analytics & Comparisons"]'::jsonb),
  ('platinum', 'Platinum', 'For agencies & revenue teams demanding full automation, ads & attribution.', 'All Features Unlocked', 14900, 11900, 22350000, 17850000, 'Unlimited', '15+ Seats', FALSE,
   '["Unlimited Social Accounts & 15+ Team Seats", "Everything in Standard", "Multi-Platform Ad Manager", "Social Listening & Buzz Alerts", "Evergreen Library & Auto-Recycling", "Team Approval Workflows", "CRM Lead Attribution & 1-Click PDF Reports"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- 2. Customer Accounts
CREATE TABLE IF NOT EXISTS customers (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                  TEXT NOT NULL,
  company               TEXT NOT NULL DEFAULT '',
  email                 TEXT NOT NULL UNIQUE,
  tier_id               TEXT NOT NULL REFERENCES subscription_tiers(id) ON UPDATE CASCADE,
  status                TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'suspended', 'cancelled')),
  billing_cycle         TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'annual')),
  preferred_gateway     TEXT DEFAULT 'stripe' CHECK (preferred_gateway IN ('stripe', 'paypal', 'paystack', 'flutterwave')),
  external_customer_ids JSONB NOT NULL DEFAULT '{}'::jsonb, -- { stripe: 'cus_...', paystack: 'CUS_...' }
  accounts_used         INTEGER NOT NULL DEFAULT 0,
  posts_this_month      INTEGER NOT NULL DEFAULT 0,
  trial_ends_at         TIMESTAMPTZ,
  next_billing_at       TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Payment Gateway Configurations (Stripe, PayPal, Paystack, Flutterwave)
CREATE TABLE IF NOT EXISTS payment_gateways (
  provider              TEXT PRIMARY KEY CHECK (provider IN ('stripe', 'paypal', 'paystack', 'flutterwave')),
  display_name          TEXT NOT NULL,
  mode                  TEXT NOT NULL DEFAULT 'sandbox' CHECK (mode IN ('sandbox', 'live')),
  is_connected          BOOLEAN NOT NULL DEFAULT FALSE,
  public_key            TEXT NOT NULL DEFAULT '',
  secret_key_encrypted  TEXT NOT NULL DEFAULT '',
  webhook_secret_enc    TEXT NOT NULL DEFAULT '',
  supported_currencies  JSONB NOT NULL DEFAULT '["USD"]'::jsonb,
  last_webhook_at       TIMESTAMPTZ,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO payment_gateways (provider, display_name, mode, is_connected, supported_currencies)
VALUES
  ('stripe', 'Stripe Billing', 'sandbox', FALSE, '["USD","EUR","GBP","CAD","AUD"]'::jsonb),
  ('paypal', 'PayPal Commerce', 'sandbox', FALSE, '["USD","EUR","GBP"]'::jsonb),
  ('paystack', 'Paystack', 'sandbox', FALSE, '["NGN","GHS","ZAR","KES","USD"]'::jsonb),
  ('flutterwave', 'Flutterwave', 'sandbox', FALSE, '["NGN","USD","GBP","EUR","KES","GHS","ZAR"]'::jsonb)
ON CONFLICT (provider) DO NOTHING;

-- 4. Payments & Invoices Ledger
CREATE TABLE IF NOT EXISTS payments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number    TEXT NOT NULL UNIQUE,
  customer_id       UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  tier_id           TEXT NOT NULL REFERENCES subscription_tiers(id),
  gateway_provider  TEXT NOT NULL CHECK (gateway_provider IN ('stripe', 'paypal', 'paystack', 'flutterwave')),
  gateway_tx_id     TEXT,
  amount_cents      INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency          TEXT NOT NULL DEFAULT 'USD',
  payment_method    TEXT NOT NULL DEFAULT 'card',
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'past_due', 'failed', 'refunded')),
  paid_at           TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- 5. Idempotent Webhook Events Log
CREATE TABLE IF NOT EXISTS webhook_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider        TEXT NOT NULL CHECK (provider IN ('stripe', 'paypal', 'paystack', 'flutterwave')),
  event_id        TEXT NOT NULL,
  event_type      TEXT NOT NULL,
  signature_valid BOOLEAN NOT NULL DEFAULT FALSE,
  payload         JSONB NOT NULL,
  processed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, event_id)
);

-- 6. Lifecycle Email Automations & Delivery Logs
CREATE TABLE IF NOT EXISTS email_automations (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  is_enabled  BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO email_automations (id, title, description, is_enabled) VALUES
  ('auto-welcome', 'Welcome Email on Sign-Up', 'Sent immediately when a new customer registers or starts a trial.', TRUE),
  ('auto-reminder', 'Upcoming Renewal Reminder', 'Sent 3 days before scheduled subscription billing.', TRUE),
  ('auto-dunning', 'Failed Payment / Dunning Notice', 'Sent automatically when a gateway charge fails.', TRUE),
  ('auto-trial', 'Trial Expiring Soon (48h)', 'Sent 48 hours before trial expiration.', TRUE),
  ('auto-receipt', 'Payment & Upgrade Receipt', 'Sent on successful charge confirmation.', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS email_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   UUID REFERENCES customers(id) ON DELETE SET NULL,
  recipient     TEXT NOT NULL,
  template_key  TEXT NOT NULL,
  subject       TEXT NOT NULL,
  body          TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'delivered',
  sent_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
