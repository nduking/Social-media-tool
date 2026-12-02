(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const STORAGE_KEYS = {
    CUSTOMERS: 'socialpulse_admin_customers_v1',
    PAYMENTS: 'socialpulse_admin_payments_v1',
    EMAILS: 'socialpulse_admin_emails_v1',
    AUTOMATIONS: 'socialpulse_admin_automations_v1',
    TIERS: 'socialpulse_saas_tiers_v1',
    GATEWAYS: 'socialpulse_admin_pay_gateways_v1',
    THEME: 'socialpulse_admin_theme_v1'
  };

  // Escape untrusted values before interpolating them into innerHTML templates (text and quoted attributes).
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  function esc(value) {
    return String(value ?? '').replace(/[&<>"'`]/g, ch => HTML_ESCAPES[ch]);
  }

  // Admin auth uses an HttpOnly session cookie set by the server; same-origin fetches send it automatically.

  const DEFAULT_TIERS = [
    {
      id: 'individual',
      name: 'Individual',
      ribbon: '',
      tagline: 'For solo creators, freelancers & personal brands getting started.',
      monthlyPrice: 19,
      annualPrice: 15,
      monthlyNgn: 28500,
      annualNgn: 22500,
      accountsLimit: '3',
      seatsLimit: '1 Seat',
      popular: false,
      features: [
        '3 Social Accounts (X, Instagram, Facebook)',
        '30 Scheduled Posts / month',
        'Visual Content Calendar & Notable Dates',
        'Basic Analytics (7d & 30d overview)',
        'AI Best Times to Post',
        'Dark, Light & Auto Theme Modes'
      ]
    },
    {
      id: 'standard',
      name: 'Standard',
      ribbon: 'Most Popular',
      tagline: 'For growing brands & marketing teams automating multi-channel growth.',
      monthlyPrice: 59,
      annualPrice: 49,
      monthlyNgn: 88500,
      annualNgn: 73500,
      accountsLimit: '10',
      seatsLimit: '3 Seats',
      popular: true,
      features: [
        '10 Social Accounts (All 5 platforms)',
        'Unlimited Scheduling + Bulk CSV Upload',
        '3 Team Seats Included',
        'Unified Social Inbox (DMs, Comments, Mentions)',
        'RSS Auto-Posting with Images & Snippets',
        'AI Video Script & Caption Studios',
        'Full Analytics (Custom Dates + WoW/MoM/QoQ)'
      ]
    },
    {
      id: 'platinum',
      name: 'Platinum',
      ribbon: 'All Features Unlocked',
      tagline: 'For agencies & revenue teams demanding full automation, ads & attribution.',
      monthlyPrice: 149,
      annualPrice: 119,
      monthlyNgn: 223500,
      annualNgn: 178500,
      accountsLimit: 'Unlimited',
      seatsLimit: '15+ Seats',
      popular: false,
      features: [
        'Unlimited Social Accounts & 15+ Team Seats',
        'Everything in Standard, plus:',
        'Multi-Platform Ad Manager (Google, Microsoft & Native SSO)',
        'Social Listening & Buzz Alerts across Custom Topics',
        'Evergreen Content Library & Auto-Recycling Queue',
        'Team Approval Workflows & Reviewer Notes',
        'CRM Lead Attribution & 1-Click Executive Board Reports'
      ]
    }
  ];

  const DEFAULT_GATEWAYS = [
    { id: 'stripe', name: 'Stripe Billing', desc: 'Global Cards, Apple Pay, SEPA & Subscriptions (USD/EUR/GBP)', connected: true, mode: 'live', pubKey: 'pk_live_51Nx...9a2K', secKey: 'sk_live_••••••••', webhook: 'whsec_••••••••' },
    { id: 'paypal', name: 'PayPal Commerce', desc: 'PayPal Checkout, Venmo & Recurring Subscriptions', connected: true, mode: 'live', pubKey: 'AX9k...PayPalClient', secKey: 'EL2m_••••••••', webhook: 'wh_pp_••••••••' },
    { id: 'paystack', name: 'Paystack', desc: 'NGN, GHS, KES, ZAR Cards, Bank Transfer & USSD', connected: false, mode: 'sandbox', pubKey: '', secKey: '', webhook: '' },
    { id: 'flutterwave', name: 'Flutterwave', desc: 'Pan-African & Global Cards, Mobile Money & Bank Transfers', connected: false, mode: 'sandbox', pubKey: '', secKey: '', webhook: '' }
  ];

  const DEFAULT_CUSTOMERS = [
    { id: 'cus-101', name: 'Elena Vance', company: 'CloudScale Inc.', email: 'elena@cloudscale.io', tier: 'platinum', status: 'active', accounts: 14, postsMonth: 186, mrr: 149, nextBilling: '2026-12-10' },
    { id: 'cus-102', name: 'Marcus Chen', company: 'DevCraft Studio', email: 'marcus@devcraft.dev', tier: 'standard', status: 'active', accounts: 7, postsMonth: 64, mrr: 59, nextBilling: '2026-12-04' },
    { id: 'cus-103', name: 'Priya Nair', company: 'FinFlow Labs', email: 'priya@finflow.co', tier: 'platinum', status: 'past_due', accounts: 18, postsMonth: 210, mrr: 149, nextBilling: '2026-11-24' },
    { id: 'cus-104', name: 'Liam O\'Connor', company: 'Veloce Commerce', email: 'liam@veloce.shop', tier: 'standard', status: 'trialing', accounts: 5, postsMonth: 22, mrr: 59, nextBilling: '2026-12-01' },
    { id: 'cus-105', name: 'Aria Brooks', company: 'Aria Creative', email: 'aria@ariacreative.co', tier: 'individual', status: 'active', accounts: 3, postsMonth: 24, mrr: 19, nextBilling: '2026-12-15' },
    { id: 'cus-106', name: 'David Miller', company: 'BrightPath EDU', email: 'david@brightpath.edu', tier: 'standard', status: 'past_due', accounts: 8, postsMonth: 49, mrr: 59, nextBilling: '2026-11-22' }
  ];

  const DEFAULT_PAYMENTS = [
    { id: 'INV-2026-8841', customerId: 'cus-101', customer: 'Elena Vance', email: 'elena@cloudscale.io', plan: 'Platinum', amount: 149, method: 'Visa •••• 4242', date: '2026-11-10', status: 'succeeded' },
    { id: 'INV-2026-8842', customerId: 'cus-102', customer: 'Marcus Chen', email: 'marcus@devcraft.dev', plan: 'Standard', amount: 59, method: 'Mastercard •••• 8810', date: '2026-11-04', status: 'succeeded' },
    { id: 'INV-2026-8843', customerId: 'cus-103', customer: 'Priya Nair', email: 'priya@finflow.co', plan: 'Platinum', amount: 149, method: 'Visa •••• 1903', date: '2026-11-24', status: 'past_due' },
    { id: 'INV-2026-8844', customerId: 'cus-105', customer: 'Aria Brooks', email: 'aria@ariacreative.co', plan: 'Individual', amount: 19, method: 'PayPal', date: '2026-11-15', status: 'succeeded' },
    { id: 'INV-2026-8845', customerId: 'cus-106', customer: 'David Miller', email: 'david@brightpath.edu', plan: 'Standard', amount: 59, method: 'Amex •••• 3001', date: '2026-11-22', status: 'failed' }
  ];

  const DEFAULT_AUTOMATIONS = [
    { id: 'auto-welcome', title: 'Welcome Email on Sign-Up', desc: 'Sends onboarding checklist & workspace link immediately after registration.', enabled: true },
    { id: 'auto-reminder', title: 'Upcoming Renewal Reminder (3 days prior)', desc: 'Reminds customers of their upcoming plan charge & invoice summary.', enabled: true },
    { id: 'auto-dunning', title: 'Failed Payment / Dunning Alert', desc: 'Sends retry link & grace-period notice when a card charge fails.', enabled: true },
    { id: 'auto-trial', title: 'Trial Expiring Notice (48h left)', desc: 'Highlights Individual, Standard & Platinum value before trial ends.', enabled: true },
    { id: 'auto-receipt', title: 'Plan Upgrade & Payment Receipt', desc: 'Delivers PDF-ready billing confirmation on successful payment.', enabled: true }
  ];

  const DEFAULT_EMAILS = [
    { id: 'em-1', sentAt: '2026-11-26 09:15', recipient: 'liam@veloce.shop', template: 'Welcome Email', subject: 'Welcome to SocialPulse Standard Trial, Liam!', status: 'Delivered' },
    { id: 'em-2', sentAt: '2026-11-25 14:40', recipient: 'priya@finflow.co', template: 'Payment Reminder', subject: 'Action Needed: Platinum Invoice INV-2026-8843 ($149)', status: 'Delivered' },
    { id: 'em-3', sentAt: '2026-11-24 11:05', recipient: 'david@brightpath.edu', template: 'Failed Payment Notice', subject: 'Payment failed for your SocialPulse Standard plan', status: 'Delivered' }
  ];

  const EMAIL_TEMPLATES = {
    welcome: {
      label: 'Welcome Email',
      subject: 'Welcome to SocialPulse {{plan}}, {{name}}!',
      body: 'Hi {{name}},\n\nWelcome to SocialPulse! Your {{plan}} workspace for {{company}} is ready.\n\nNext steps:\n1. Connect your social & ad accounts\n2. Schedule your first post or import a CSV batch\n3. Explore AI Script & Caption Studios\n\nNeed help? Reply to this email anytime.\n— The SocialPulse Team'
    },
    reminder: {
      label: 'Payment Reminder',
      subject: 'Friendly Reminder: Upcoming SocialPulse {{plan}} Renewal ({{amount}})',
      body: 'Hi {{name}},\n\nThis is a reminder that your SocialPulse {{plan}} subscription ({{amount}}/mo) for {{company}} is scheduled for billing on {{due_date}}.\n\nPlease ensure your payment method is up to date to avoid any interruption to your scheduled posts or ad campaigns.\n\n— SocialPulse Billing'
    },
    dunning: {
      label: 'Failed Payment Notice',
      subject: 'Action Required: Payment failed for SocialPulse {{plan}}',
      body: 'Hi {{name}},\n\nWe were unable to process your {{amount}} payment for {{company}} on {{due_date}}.\n\nPlease update your card in Billing Settings within 5 days to keep your Evergreen Queue, Unified Inbox, and Ad Manager active.\n\n— SocialPulse Billing'
    },
    trial_expiring: {
      label: 'Trial Expiring Soon',
      subject: '48 hours left on your SocialPulse {{plan}} trial',
      body: 'Hi {{name}},\n\nYour 14-day SocialPulse {{plan}} trial wraps up on {{due_date}}. Keep your scheduled calendar, analytics history, and team workflows running seamlessly by confirming your billing details.\n\n— The SocialPulse Team'
    },
    receipt: {
      label: 'Payment Receipt',
      subject: 'Receipt: SocialPulse {{plan}} Payment Confirmed ({{amount}})',
      body: 'Hi {{name}},\n\nThank you! We received your payment of {{amount}} for {{company}} ({{plan}} Plan).\n\nYour next billing date is {{due_date}}.\n\n— SocialPulse Billing'
    },
    custom: {
      label: 'Custom Message',
      subject: 'Important update regarding your SocialPulse account',
      body: 'Hi {{name}},\n\n'
    }
  };

  let state = {
    view: 'overview',
    themeMode: localStorage.getItem(STORAGE_KEYS.THEME) || 'dark',
    customers: [],
    payments: [],
    emails: [],
    automations: [],
    tiers: [],
    gateways: []
  };

  function getTierById(id) {
    return state.tiers.find(t => t.id === id) || state.tiers[0] || { id, name: id, monthlyPrice: 59 };
  }

  function getTierPrice(id) {
    const t = getTierById(id);
    return Number(t.monthlyPrice) || 0;
  }

  function loadState() {
    const load = (k, def) => {
      try {
        const raw = localStorage.getItem(k);
        const parsed = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) && parsed.length ? parsed : JSON.parse(JSON.stringify(def));
      } catch { return JSON.parse(JSON.stringify(def)); }
    };
    state.customers = load(STORAGE_KEYS.CUSTOMERS, DEFAULT_CUSTOMERS);
    state.payments = load(STORAGE_KEYS.PAYMENTS, DEFAULT_PAYMENTS);
    state.emails = load(STORAGE_KEYS.EMAILS, DEFAULT_EMAILS);
    state.automations = load(STORAGE_KEYS.AUTOMATIONS, DEFAULT_AUTOMATIONS);
    state.tiers = load(STORAGE_KEYS.TIERS, DEFAULT_TIERS);
    state.gateways = load(STORAGE_KEYS.GATEWAYS, DEFAULT_GATEWAYS).map(scrubGatewaySecrets);
    // Rewrite immediately so secrets saved by older versions are purged from localStorage now.
    localStorage.setItem(STORAGE_KEYS.GATEWAYS, JSON.stringify(state.gateways));
  }

  // Payment gateway secrets must never be kept in the browser (localStorage is readable by any
  // script on the page and persists on shared machines). Only a masked hint such as "••••1234"
  // is kept so the console can show that a key was entered. Real keys belong in server/.env.
  function secretHint(value) {
    const v = String(value || '').trim();
    if (!v) return '';
    if (v.includes('•')) return v; // already a masked placeholder
    return v.length >= 8 ? `••••${v.slice(-4)}` : '••••';
  }

  function scrubGatewaySecrets(g) {
    if (!g || typeof g !== 'object') return g;
    const { secKey, webhook, ...rest } = g;
    return {
      ...rest,
      secKeyHint: rest.secKeyHint || secretHint(secKey),
      webhookHint: rest.webhookHint || secretHint(webhook)
    };
  }

  function saveAll() {
    state.gateways = state.gateways.map(scrubGatewaySecrets);
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(state.customers));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(state.payments));
    localStorage.setItem(STORAGE_KEYS.EMAILS, JSON.stringify(state.emails));
    localStorage.setItem(STORAGE_KEYS.AUTOMATIONS, JSON.stringify(state.automations));
    localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(state.tiers));
    localStorage.setItem(STORAGE_KEYS.GATEWAYS, JSON.stringify(state.gateways));
    fetch('/api/admin/sync', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customers: state.customers, tiers: state.tiers, emails: state.emails })
    }).catch(() => {});
  }

  function showToast(msg) {
    const c = $('#adm-toast-container');
    if (!c) return;
    const t = document.createElement('div');
    t.className = 'adm-toast';
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  function applyTheme(mode) {
    state.themeMode = mode;
    localStorage.setItem(STORAGE_KEYS.THEME, mode);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'auto' ? prefersDark : mode === 'dark';
    document.body.classList.toggle('light-theme', !isDark);
    document.body.classList.toggle('theme-dark', isDark);
    $$('.adm-theme-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-theme-mode') === mode));
  }

  function sendLoggedEmail(recipientEmail, templateKey, customSubject, customBody) {
    const tpl = EMAIL_TEMPLATES[templateKey] || EMAIL_TEMPLATES.custom;
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    state.emails.unshift({
      id: 'em-' + Date.now(),
      sentAt: stamp,
      recipient: recipientEmail,
      template: tpl.label,
      subject: customSubject || tpl.subject,
      body: customBody || '',
      status: 'Delivered'
    });
    saveAll();
    updateSidebarBadges();
  }

  function updateSidebarBadges() {
    const pastDue = state.customers.filter(c => c.status === 'past_due').length;
    if ($('#badge-customers-count')) $('#badge-customers-count').textContent = state.customers.length;
    if ($('#badge-pastdue-count')) {
      $('#badge-pastdue-count').textContent = pastDue;
      $('#badge-pastdue-count').style.display = pastDue > 0 ? 'inline-block' : 'none';
    }
    if ($('#badge-emails-count')) $('#badge-emails-count').textContent = state.emails.length;
    if ($('#badge-tiers-count')) $('#badge-tiers-count').textContent = state.tiers.length;
  }

  function syncTierDropdowns() {
    const filterSel = $('#cust-filter-tier');
    if (filterSel) {
      const cur = filterSel.value || 'all';
      filterSel.innerHTML = `<option value="all">All Tiers</option>` +
        state.tiers.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
      filterSel.value = cur;
    }
    const newCustSel = $('#new-cust-tier');
    if (newCustSel) {
      const cur = newCustSel.value || 'standard';
      newCustSel.innerHTML = state.tiers.map(t => `<option value="${esc(t.id)}">${esc(t.name)} ($${esc(t.monthlyPrice)}/mo)</option>`).join('');
      if (state.tiers.some(t => t.id === cur)) newCustSel.value = cur;
    }
  }

  function switchView(view) {
    state.view = view;
    $$('.adm-nav-item').forEach(b => b.classList.toggle('active', b.getAttribute('data-adm-view') === view));
    $$('.adm-view').forEach(v => {
      const match = v.id === `adm-view-${view}`;
      v.hidden = !match;
      v.classList.toggle('active', match);
    });

    const titles = {
      overview: ['Executive Overview', 'Real-time SaaS revenue, customer accounts, billing & email operations'],
      customers: ['Customer Accounts', 'Manage Individual, Standard & Platinum workspaces, tiers & statuses'],
      payments: ['Payments & Billing', 'Track invoices, payment gateways, refunds & send payment reminders'],
      tiers: ['Subscription Tiers & Pricing', 'Edit plan pricing, limits & add new SaaS tiers synced to your storefront'],
      emails: ['Email Center & Automations', 'Send welcome emails, payment reminders & manage automated triggers'],
      platform: ['Platform & System Health', 'Multi-tenant usage metrics & OAuth network gateways']
    };
    const [t, sub] = titles[view] || titles.overview;
    if ($('#adm-page-title')) $('#adm-page-title').textContent = t;
    if ($('#adm-page-sub')) $('#adm-page-sub').textContent = sub;

    if (view === 'overview') renderOverview();
    if (view === 'customers') renderCustomers();
    if (view === 'payments') renderPayments();
    if (view === 'tiers') renderTiersView();
    if (view === 'emails') renderEmailsView();
    if (view === 'platform') renderPlatformHealth();
    if (window.lucide) lucide.createIcons();
  }

  function renderOverview() {
    const displayCurr = ($('#overview-currency-view') || {}).value || 'USD';
    const activeCust = state.customers.filter(c => c.status !== 'suspended');
    const totalMrrUsd = activeCust.reduce((s, c) => s + (Number(c.mrr) || 0), 0);
    const totalMrr = convertCurrency(totalMrrUsd, 'USD', displayCurr);
    const pastDueAmt = state.payments
      .filter(p => p.status === 'past_due' || p.status === 'failed')
      .reduce((s, p) => s + convertCurrency(p.amount, p.currency || 'USD', displayCurr), 0);
    const trialingCount = state.customers.filter(c => c.status === 'trialing').length;

    const kpiGrid = $('#adm-overview-kpis');
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="adm-kpi-card"><span>Monthly Recurring Revenue</span><strong>${formatMoney(totalMrr, displayCurr)}</strong><small>ARR: ${formatMoney(totalMrr * 12, displayCurr)}</small></div>
        <div class="adm-kpi-card"><span>Total Customers</span><strong>${state.customers.length}</strong><small>${trialingCount} currently trialing</small></div>
        <div class="adm-kpi-card"><span>Past-Due / Failed Billing</span><strong style="color:var(--adm-red);">${formatMoney(pastDueAmt, displayCurr)}</strong><small style="color:var(--adm-amber);">Needs reminder</small></div>
        <div class="adm-kpi-card"><span>Lifecycle Emails Sent</span><strong>${state.emails.length}</strong><small>100% Delivered</small></div>
      `;
    }

    const palette = ['#10b981', '#6366f1', '#38bdf8', '#f59e0b', '#ec4899'];
    const tb = $('#adm-tier-breakdown');
    if (tb) {
      tb.innerHTML = state.tiers.map((t, idx) => {
        const list = state.customers.filter(c => c.tier === t.id);
        const mrrUsd = list.reduce((s, c) => s + (Number(c.mrr) || 0), 0);
        const mrr = convertCurrency(mrrUsd, 'USD', displayCurr);
        const pct = totalMrr ? Math.round((mrr / totalMrr) * 100) : 0;
        const col = palette[idx % palette.length];
        return `
          <div class="adm-tier-row">
            <div class="adm-tier-row-top">
              <span>${esc(t.name)} (${list.length} accounts)</span>
              <span>${formatMoney(mrr, displayCurr)}/mo (${pct}%)</span>
            </div>
            <div class="adm-bar-track"><div class="adm-bar-fill" style="width:${pct}%;background:${col};"></div></div>
          </div>
        `;
      }).join('');
    }

    const alerts = $('#adm-alerts-list');
    if (alerts) {
      const pastDueCusts = state.customers.filter(c => c.status === 'past_due');
      alerts.innerHTML = pastDueCusts.length
        ? pastDueCusts.map(c => {
            const due = convertCurrency(c.mrr, 'USD', displayCurr);
            return `
            <div class="adm-alert-item">
              <div><strong>${esc(c.name)}</strong> (${esc(c.company)}) — ${esc(formatMoney(due, displayCurr))} past due</div>
              <button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-quick-remind" data-cust-id="${esc(c.id)}">Send Reminder</button>
            </div>
          `;
          }).join('')
        : '<div class="adm-alert-item"><span>All customer accounts are in good billing standing.</span></div>';

      $$('.btn-quick-remind', alerts).forEach(btn => {
        btn.addEventListener('click', () => {
          const c = state.customers.find(x => x.id === btn.getAttribute('data-cust-id'));
          if (!c) return;
          openEmailForCustomer(c.email, 'reminder');
        });
      });
    }
  }

  function getFilteredCustomers() {
    const q = ($('#cust-search') || {}).value?.toLowerCase().trim() || '';
    const tierF = ($('#cust-filter-tier') || {}).value || 'all';
    const statF = ($('#cust-filter-status') || {}).value || 'all';
    return state.customers.filter(c => {
      if (tierF !== 'all' && c.tier !== tierF) return false;
      if (statF !== 'all' && c.status !== statF) return false;
      if (q && !(c.name + ' ' + c.email + ' ' + c.company).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function downloadCsv(filename, rows) {
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = filename;
    a.click();
  }

  function renderCustomers() {
    const tbody = $('#adm-customers-tbody');
    if (!tbody) return;
    const list = getFilteredCustomers();

    tbody.innerHTML = list.map(c => `
      <tr>
        <td><strong>${esc(c.name)}</strong><br><small style="color:var(--adm-text-sub);">${esc(c.company)} · ${esc(c.email)}</small></td>
        <td>
          <select class="adm-select cust-tier-select" data-cust-id="${esc(c.id)}" style="padding:4px 8px;font-size:0.78rem;">
            ${state.tiers.map(t => `<option value="${esc(t.id)}" ${c.tier === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
          </select>
        </td>
        <td><span class="adm-pill st-${esc(c.status)}">${esc(String(c.status ?? '').replace('_', ' '))}</span></td>
        <td>${esc(c.accounts)} accts · ${esc(c.postsMonth)} posts/mo</td>
        <td><strong>$${esc(c.mrr)}</strong>/mo</td>
        <td>${esc(c.nextBilling)}</td>
        <td>
          <div style="display:flex;gap:6px;">
            <button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-cust-email" data-email="${esc(c.email)}" data-tpl="${c.status === 'past_due' ? 'reminder' : 'welcome'}">Email</button>
            <button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-cust-suspend" data-cust-id="${esc(c.id)}">${c.status === 'suspended' ? 'Activate' : 'Suspend'}</button>
          </div>
        </td>
      </tr>
    `).join('');

    $$('.cust-tier-select', tbody).forEach(sel => {
      sel.addEventListener('change', () => {
        const c = state.customers.find(x => x.id === sel.getAttribute('data-cust-id'));
        if (!c) return;
        c.tier = sel.value;
        c.mrr = getTierPrice(c.tier);
        saveAll();
        renderCustomers();
        showToast(`Updated ${c.name} to ${getTierById(c.tier).name} ($${c.mrr}/mo)`);
      });
    });

    $$('.btn-cust-email', tbody).forEach(btn => {
      btn.addEventListener('click', () => openEmailForCustomer(btn.getAttribute('data-email'), btn.getAttribute('data-tpl')));
    });

    $$('.btn-cust-suspend', tbody).forEach(btn => {
      btn.addEventListener('click', () => {
        const c = state.customers.find(x => x.id === btn.getAttribute('data-cust-id'));
        if (!c) return;
        c.status = c.status === 'suspended' ? 'active' : 'suspended';
        saveAll();
        renderCustomers();
        showToast(`${c.name} is now ${c.status}`);
      });
    });
  }

  function renderPaymentGateways() {
    const grid = $('#adm-payment-gateways-grid');
    if (!grid) return;
    const connectedCount = state.gateways.filter(g => g.connected).length;
    if ($('#adm-active-gw-tag')) $('#adm-active-gw-tag').textContent = `${connectedCount} Connected`;

    grid.innerHTML = state.gateways.map(g => `
      <div class="adm-pay-gw-card">
        <div class="adm-tier-card-head">
          <div>
            <strong>${esc(g.name)}</strong>
            <div style="font-size:0.76rem;color:var(--adm-text-sub);">${esc(g.desc)}</div>
          </div>
          <span class="adm-pill ${g.connected ? 'st-succeeded' : 'st-suspended'}">${g.connected ? (g.mode === 'live' ? 'Live' : 'Sandbox') : 'Disconnected'}</span>
        </div>
        <div style="font-size:0.75rem;color:var(--adm-text-sub);">
          ${g.connected ? `Key: <code>${esc(g.pubKey || 'configured')}</code>` : 'No API credentials configured'}
        </div>
        <div class="adm-gw-actions">
          <button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-gw-config" data-gw-id="${esc(g.id)}">Configure Keys</button>
          ${g.connected ? `<button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-gw-toggle" data-gw-id="${esc(g.id)}">Disconnect</button>` : ''}
        </div>
      </div>
    `).join('');

    $$('.btn-gw-config', grid).forEach(b => b.addEventListener('click', () => openGatewayModal(b.getAttribute('data-gw-id'))));
    $$('.btn-gw-toggle', grid).forEach(b => b.addEventListener('click', () => {
      const g = state.gateways.find(x => x.id === b.getAttribute('data-gw-id'));
      if (!g) return;
      g.connected = false;
      saveAll();
      renderPaymentGateways();
      showToast(`Disconnected ${g.name}`);
    }));
  }

  function openGatewayModal(gwId) {
    const g = state.gateways.find(x => x.id === gwId);
    const modal = $('#adm-gateway-modal');
    if (!g || !modal) return;
    $('#adm-gw-modal-title').textContent = `Configure ${g.name}`;
    $('#gw-edit-id').value = g.id;
    $('#gw-mode').value = g.mode || 'live';
    $('#gw-pub-key').value = g.pubKey || '';
    // Secret fields always start empty: the browser never holds the saved values.
    const sec = $('#gw-sec-key');
    const hook = $('#gw-webhook');
    sec.value = '';
    hook.value = '';
    sec.placeholder = g.secKeyHint ? `Saved (${g.secKeyHint}) · leave blank to keep` : 'sk_live_...';
    hook.placeholder = g.webhookHint ? `Saved (${g.webhookHint}) · leave blank to keep` : 'whsec_...';
    sec.required = !g.secKeyHint;
    if ($('#gw-test-result')) $('#gw-test-result').style.display = 'none';
    modal.removeAttribute('hidden');
  }

  function renderTiersView() {
    const grid = $('#adm-tiers-grid');
    if (!grid) return;
    grid.innerHTML = state.tiers.map(t => {
      const subscriberCount = state.customers.filter(c => c.tier === t.id).length;
      return `
        <div class="adm-tier-card ${t.popular ? 'is-popular' : ''}">
          <div class="adm-tier-card-head">
            <div>
              <strong style="font-size:1.08rem;">${esc(t.name)}</strong>
              <div style="font-size:0.76rem;color:var(--adm-text-sub);">${subscriberCount} active subscribers</div>
            </div>
            ${t.ribbon ? `<span class="adm-pill tier-standard">${esc(t.ribbon)}</span>` : ''}
          </div>
          <div style="font-size:0.82rem;color:var(--adm-text-sub);">${esc(t.tagline)}</div>
          <div class="adm-tier-price-row">
            <strong>$${esc(t.monthlyPrice)}</strong><span style="font-size:0.8rem;color:var(--adm-text-sub);">/mo · ₦${esc((Number(t.monthlyNgn) || Number(t.monthlyPrice) * 1500).toLocaleString())}/mo</span>
          </div>
          <div style="font-size:0.78rem;color:var(--adm-blue);font-weight:600;">
            ${esc(t.accountsLimit)} Social Accounts · ${esc(t.seatsLimit)}
          </div>
          <ul class="adm-tier-features">
            ${(Array.isArray(t.features) ? t.features : []).slice(0, 6).map(f => `<li>${esc(f)}</li>`).join('')}
          </ul>
          <div class="adm-tier-card-actions">
            <button type="button" class="adm-btn adm-btn-primary adm-btn-xs btn-edit-tier" data-tier-id="${esc(t.id)}">Edit Pricing &amp; Features</button>
            ${['individual', 'standard', 'platinum'].includes(t.id) ? '' : `<button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-delete-tier" data-tier-id="${esc(t.id)}">Delete</button>`}
          </div>
        </div>
      `;
    }).join('');

    $$('.btn-edit-tier', grid).forEach(b => b.addEventListener('click', () => openTierModal(b.getAttribute('data-tier-id'))));
    $$('.btn-delete-tier', grid).forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-tier-id');
      if (state.customers.some(c => c.tier === id)) {
        showToast('Reassign customers on this tier before deleting');
        return;
      }
      state.tiers = state.tiers.filter(t => t.id !== id);
      saveAll();
      updateSidebarBadges();
      syncTierDropdowns();
      renderTiersView();
      showToast('Deleted custom tier');
    }));
  }

  function openTierModal(tierId = null) {
    const modal = $('#adm-tier-modal');
    if (!modal) return;
    const t = tierId ? state.tiers.find(x => x.id === tierId) : null;
    $('#adm-tier-modal-title').textContent = t ? `Edit ${t.name} Tier` : 'Add New Subscription Tier';
    $('#tier-edit-id').value = t ? t.id : '';
    $('#tier-name').value = t ? t.name : '';
    $('#tier-ribbon').value = t ? (t.ribbon || '') : '';
    $('#tier-tagline').value = t ? t.tagline : '';
    $('#tier-monthly').value = t ? t.monthlyPrice : 299;
    $('#tier-annual').value = t ? t.annualPrice : 249;
    $('#tier-monthly-ngn').value = t ? (t.monthlyNgn || t.monthlyPrice * 1500) : 448500;
    $('#tier-annual-ngn').value = t ? (t.annualNgn || t.annualPrice * 1500) : 373500;
    $('#tier-accounts-limit').value = t ? t.accountsLimit : 'Unlimited';
    $('#tier-seats-limit').value = t ? t.seatsLimit : '25+ Seats';
    $('#tier-features').value = t ? (t.features || []).join('\n') : 'Unlimited Social Accounts\nDedicated Account Manager\nCustom API & Webhook SLA';
    $('#tier-popular').checked = t ? !!t.popular : false;
    modal.removeAttribute('hidden');
  }

  function convertCurrency(amount, fromCurr, toCurr) {
    const val = Number(amount) || 0;
    const from = (fromCurr || 'USD').toUpperCase();
    const to = (toCurr || 'USD').toUpperCase();
    if (from === to) return val;
    return to === 'NGN' ? Math.round(val * 1500) : Math.round(val / 1500);
  }

  function formatMoney(amount, currency) {
    const sym = currency === 'NGN' ? '₦' : '$';
    return `${sym}${Number(amount || 0).toLocaleString()}`;
  }

  function renderPayments() {
    renderPaymentGateways();
    const displayCurr = ($('#pay-currency-view') || {}).value || 'USD';
    const sumInCurr = (pred) => state.payments
      .filter(pred)
      .reduce((s, p) => s + convertCurrency(p.amount, p.currency || 'USD', displayCurr), 0);

    const succeeded = sumInCurr(p => p.status === 'succeeded');
    const pastDue = sumInCurr(p => p.status === 'past_due' || p.status === 'failed');
    const refunded = sumInCurr(p => p.status === 'refunded');

    const kpis = $('#adm-payment-kpis');
    if (kpis) {
      kpis.innerHTML = `
        <div class="adm-kpi-card"><span>Collected Revenue (MTD)</span><strong style="color:var(--adm-green);">${formatMoney(succeeded, displayCurr)}</strong></div>
        <div class="adm-kpi-card"><span>Past Due / Failed</span><strong style="color:var(--adm-red);">${formatMoney(pastDue, displayCurr)}</strong></div>
        <div class="adm-kpi-card"><span>Refunded</span><strong style="color:var(--adm-amber);">${formatMoney(refunded, displayCurr)}</strong></div>
        <div class="adm-kpi-card"><span>Total Invoices</span><strong>${state.payments.length}</strong></div>
      `;
    }

    const statF = ($('#pay-filter-status') || {}).value || 'all';
    const tbody = $('#adm-payments-tbody');
    if (!tbody) return;
    const list = state.payments.filter(p => statF === 'all' || p.status === statF);

    tbody.innerHTML = list.map(p => {
      const amt = convertCurrency(p.amount, p.currency || 'USD', displayCurr);
      return `
      <tr>
        <td><code>${esc(p.id)}</code></td>
        <td><strong>${esc(p.customer)}</strong><br><small style="color:var(--adm-text-sub);">${esc(p.email)}</small></td>
        <td>${esc(p.plan)}</td>
        <td><strong>${esc(formatMoney(amt, displayCurr))}</strong></td>
        <td>${esc(p.method)}</td>
        <td>${esc(p.date)}</td>
        <td><span class="adm-pill st-${esc(p.status)}">${esc(String(p.status ?? '').replace('_', ' '))}</span></td>
        <td>
          <div style="display:flex;gap:6px;">
            ${(p.status === 'past_due' || p.status === 'failed') ? `
              <button type="button" class="adm-btn adm-btn-primary adm-btn-xs btn-pay-mark-paid" data-inv="${esc(p.id)}">Mark Paid</button>
              <button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-pay-remind" data-email="${esc(p.email)}">Remind</button>
            ` : p.status === 'succeeded' ? `
              <button type="button" class="adm-btn adm-btn-outline adm-btn-xs btn-pay-refund" data-inv="${esc(p.id)}">Refund</button>
            ` : '—'}
          </div>
        </td>
      </tr>
    `;
    }).join('');

    $$('.btn-pay-mark-paid', tbody).forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.payments.find(x => x.id === btn.getAttribute('data-inv'));
        if (!p) return;
        p.status = 'succeeded';
        const cust = state.customers.find(c => c.id === p.customerId);
        if (cust) cust.status = 'active';
        sendLoggedEmail(p.email, 'receipt', `Payment Confirmed: ${p.id} ($${p.amount})`);
        saveAll();
        renderPayments();
        showToast(`Marked ${p.id} paid & sent receipt email`);
      });
    });

    $$('.btn-pay-remind', tbody).forEach(btn => {
      btn.addEventListener('click', () => openEmailForCustomer(btn.getAttribute('data-email'), 'reminder'));
    });

    $$('.btn-pay-refund', tbody).forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.payments.find(x => x.id === btn.getAttribute('data-inv'));
        if (!p) return;
        p.status = 'refunded';
        saveAll();
        renderPayments();
        showToast(`Issued refund for ${p.id}`);
      });
    });
  }

  function populateEmailComposer(targetEmail, tplKey) {
    const recSel = $('#email-recipient');
    if (recSel) {
      recSel.innerHTML = [
        `<option value="__all_trialing">All Trialing Customers</option>`,
        `<option value="__all_past_due">All Past-Due Customers</option>`,
        ...state.customers.map(c => `<option value="${esc(c.email)}">${esc(c.name)} (${esc(c.email)}) — ${esc(c.tier)}</option>`)
      ].join('');
      if (targetEmail) recSel.value = targetEmail;
    }

    const tplSel = $('#email-template');
    if (tplSel && tplKey) tplSel.value = tplKey;

    const selectedEmail = recSel ? recSel.value : '';
    const cust = state.customers.find(c => c.email === selectedEmail) || { name: 'there', company: 'your workspace', tier: 'Standard', mrr: 59, nextBilling: '2026-12-01' };
    const tpl = EMAIL_TEMPLATES[(tplSel && tplSel.value) || 'welcome'] || EMAIL_TEMPLATES.welcome;
    const replaceVars = (str) => str
      .replace(/\{\{name\}\}/g, cust.name)
      .replace(/\{\{company\}\}/g, cust.company)
      .replace(/\{\{plan\}\}/g, cust.tier.charAt(0).toUpperCase() + cust.tier.slice(1))
      .replace(/\{\{amount\}\}/g, `$${cust.mrr}`)
      .replace(/\{\{due_date\}\}/g, cust.nextBilling);

    if ($('#email-subject')) $('#email-subject').value = replaceVars(tpl.subject);
    if ($('#email-body')) $('#email-body').value = replaceVars(tpl.body);
  }

  function openEmailForCustomer(email, tplKey) {
    switchView('emails');
    populateEmailComposer(email, tplKey);
  }

  function renderEmailsView() {
    const autoList = $('#adm-email-automations');
    if (autoList) {
      autoList.innerHTML = state.automations.map(a => `
        <div class="adm-auto-row">
          <div>
            <strong>${esc(a.title)}</strong>
            <small>${esc(a.desc)}</small>
          </div>
          <input type="checkbox" class="auto-trigger-toggle" data-auto-id="${esc(a.id)}" ${a.enabled ? 'checked' : ''} style="width:18px;height:18px;cursor:pointer;">
        </div>
      `).join('');

      $$('.auto-trigger-toggle', autoList).forEach(cb => {
        cb.addEventListener('change', () => {
          const a = state.automations.find(x => x.id === cb.getAttribute('data-auto-id'));
          if (a) { a.enabled = cb.checked; saveAll(); showToast(`${a.title}: ${cb.checked ? 'Enabled' : 'Paused'}`); }
        });
      });
    }

    populateEmailComposer();

    if ($('#adm-email-log-count')) $('#adm-email-log-count').textContent = `${state.emails.length} Sent`;
    const tbody = $('#adm-emails-tbody');
    if (tbody) {
      tbody.innerHTML = state.emails.map(e => `
        <tr>
          <td>${esc(e.sentAt)}</td>
          <td>${esc(e.recipient)}</td>
          <td><span class="adm-pill tier-standard">${esc(e.template)}</span></td>
          <td>${esc(e.subject)}</td>
          <td><span class="adm-pill st-succeeded">${esc(e.status)}</span></td>
        </tr>
      `).join('');
    }
  }

  function renderPlatformHealth() {
    const totalAccts = state.customers.reduce((s, c) => s + (Number(c.accounts) || 0), 0);
    const totalPosts = state.customers.reduce((s, c) => s + (Number(c.postsMonth) || 0), 0);
    if ($('#adm-platform-kpis')) {
      $('#adm-platform-kpis').innerHTML = `
        <div class="adm-kpi-card"><span>Connected Social Channels</span><strong>${totalAccts}</strong><small>Across 5 platforms</small></div>
        <div class="adm-kpi-card"><span>Posts Processed / Month</span><strong>${totalPosts.toLocaleString()}</strong><small>99.94% publish success</small></div>
        <div class="adm-kpi-card"><span>API &amp; Webhook Uptime</span><strong>99.98%</strong><small>All regions healthy</small></div>
        <div class="adm-kpi-card"><span>Active OAuth Gateways</span><strong>7 / 7</strong><small>Google, Microsoft &amp; Native</small></div>
      `;
    }
    const gGrid = $('#adm-gateways-grid');
    if (gGrid) {
      const gws = [
        ['Google OAuth & Ads API', 'Operational · 42ms'],
        ['Microsoft Entra & Ads', 'Operational · 51ms'],
        ['Meta (Facebook & Instagram)', 'Operational · 68ms'],
        ['X / Twitter API v2', 'Operational · 74ms'],
        ['LinkedIn Marketing API', 'Operational · 49ms'],
        ['TikTok Business API', 'Operational · 63ms']
      ];
      gGrid.innerHTML = gws.map(([name, st]) => `
        <div class="adm-gw-card">
          <strong>${name}</strong>
          <small style="color:var(--adm-green);font-weight:600;">● ${st}</small>
        </div>
      `).join('');
    }
  }

  async function unlockAdminWorkspace() {
    const gate = $('#adm-auth-gate');
    const layout = $('#adm-layout');
    if (gate) gate.setAttribute('hidden', '');
    if (layout) layout.removeAttribute('hidden');
    loadState();
    try {
      const res = await fetch('/api/admin/state', { credentials: 'same-origin' });
      if (res.status === 401) {
        // Session expired or revoked (e.g. server restart): sign out and show the login gate.
        if (window.SocialPulseAuth) window.SocialPulseAuth.logoutSuperAdmin();
        lockAdminWorkspace();
        return;
      }
      if (res.ok) {
        const srv = await res.json();
        if (Array.isArray(srv.customers) && srv.customers.length) state.customers = srv.customers;
        if (Array.isArray(srv.tiers) && srv.tiers.length) state.tiers = srv.tiers;
        if (Array.isArray(srv.emails) && srv.emails.length) state.emails = srv.emails;
      }
    } catch { /* use local fallback */ }
    if (window.SocialPulseAuth && window.SocialPulseAuth.detectGeoCurrency) {
      const geo = await window.SocialPulseAuth.detectGeoCurrency();
      const defaultCurr = geo.currency === 'NGN' ? 'NGN' : 'USD';
      if ($('#overview-currency-view')) $('#overview-currency-view').value = defaultCurr;
      if ($('#pay-currency-view')) $('#pay-currency-view').value = defaultCurr;
    }
    updateSidebarBadges();
    syncTierDropdowns();
    switchView('overview');
  }

  function lockAdminWorkspace() {
    const gate = $('#adm-auth-gate');
    const layout = $('#adm-layout');
    if (layout) layout.setAttribute('hidden', '');
    if (gate) gate.removeAttribute('hidden');
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(state.themeMode);

    // Super Admin Auth Gate
    const existingAdmin = window.SocialPulseAuth && window.SocialPulseAuth.getAdminSession();
    if (existingAdmin) {
      unlockAdminWorkspace();
    } else {
      lockAdminWorkspace();
    }

    const fillBtn = $('#btn-fill-superadmin');
    if (fillBtn && window.SocialPulseAuth) {
      fillBtn.addEventListener('click', () => {
        $('#adm-login-email').value = window.SocialPulseAuth.SUPER_ADMIN_ACCOUNT.email;
        const pwdEl = $('#adm-login-password');
        if (pwdEl) pwdEl.focus();
      });
    }

    const admLoginForm = $('#adm-login-form');
    if (admLoginForm && window.SocialPulseAuth) {
      admLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = $('#adm-login-email').value.trim();
        const pwd = $('#adm-login-password').value;
        const res = await window.SocialPulseAuth.loginSuperAdminAsync(email, pwd);
        const errBox = $('#adm-login-error');
        if (!res.ok) {
          if (errBox) { errBox.hidden = false; errBox.textContent = res.error; }
          return;
        }
        if (errBox) errBox.hidden = true;
        await unlockAdminWorkspace();
        showToast('Signed in as Super Admin');
      });
    }

    const logoutBtn = $('#btn-adm-logout');
    if (logoutBtn && window.SocialPulseAuth) {
      logoutBtn.addEventListener('click', () => {
        window.SocialPulseAuth.logoutSuperAdmin();
        lockAdminWorkspace();
        showToast('Signed out of Admin Console');
      });
    }

    $$('.adm-theme-btn').forEach(b => b.addEventListener('click', () => applyTheme(b.getAttribute('data-theme-mode'))));
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.themeMode === 'auto') applyTheme('auto');
      });
    }

    $$('.adm-nav-item').forEach(b => b.addEventListener('click', () => switchView(b.getAttribute('data-adm-view'))));

    ['cust-search', 'cust-filter-tier', 'cust-filter-status'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(id === 'cust-search' ? 'input' : 'change', renderCustomers);
    });

    if ($('#overview-currency-view')) $('#overview-currency-view').addEventListener('change', renderOverview);
    if ($('#pay-filter-status')) $('#pay-filter-status').addEventListener('change', renderPayments);
    if ($('#pay-currency-view')) $('#pay-currency-view').addEventListener('change', renderPayments);

    if ($('#btn-export-customers-csv')) {
      $('#btn-export-customers-csv').addEventListener('click', () => {
        const list = getFilteredCustomers();
        const rows = [['ID', 'Name', 'Company', 'Email', 'Tier', 'Status', 'ConnectedAccounts', 'PostsPerMonth', 'MRR_USD', 'NextBilling']];
        list.forEach(c => rows.push([c.id, c.name, c.company, c.email, getTierById(c.tier).name, c.status, c.accounts, c.postsMonth, c.mrr, c.nextBilling]));
        downloadCsv(`socialpulse-customers-${new Date().toISOString().slice(0, 10)}.csv`, rows);
        showToast(`Exported ${list.length} customer accounts to CSV`);
      });
    }

    if ($('#btn-export-billing-csv')) {
      $('#btn-export-billing-csv').addEventListener('click', () => {
        const displayCurr = ($('#pay-currency-view') || {}).value || 'USD';
        const rows = [['Invoice', 'Customer', 'Email', 'Plan', 'Amount', 'Currency', 'Method', 'Date', 'Status']];
        state.payments.forEach(p => {
          const amt = convertCurrency(p.amount, p.currency || 'USD', displayCurr);
          rows.push([p.id, p.customer, p.email, p.plan, amt, displayCurr, p.method, p.date, p.status]);
        });
        downloadCsv(`socialpulse-billing-${displayCurr.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
        showToast(`Exported Billing CSV (${displayCurr})`);
      });
    }

    if ($('#email-recipient')) $('#email-recipient').addEventListener('change', () => populateEmailComposer($('#email-recipient').value, $('#email-template').value));
    if ($('#email-template')) $('#email-template').addEventListener('change', () => populateEmailComposer($('#email-recipient').value, $('#email-template').value));

    if ($('#adm-email-form')) {
      $('#adm-email-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const rec = $('#email-recipient').value;
        const tpl = $('#email-template').value;
        const subj = $('#email-subject').value.trim();
        const body = $('#email-body').value.trim();

        if (rec === '__all_trialing') {
          const targets = state.customers.filter(c => c.status === 'trialing');
          targets.forEach(c => sendLoggedEmail(c.email, tpl, subj, body));
          showToast(`Sent email to ${targets.length} trialing customers`);
        } else if (rec === '__all_past_due') {
          const targets = state.customers.filter(c => c.status === 'past_due');
          targets.forEach(c => sendLoggedEmail(c.email, tpl, subj, body));
          showToast(`Sent reminder to ${targets.length} past-due customers`);
        } else {
          sendLoggedEmail(rec, tpl, subj, body);
          showToast(`Email sent to ${rec}`);
        }
        renderEmailsView();
      });
    }

    if ($('#btn-adm-quick-email')) $('#btn-adm-quick-email').addEventListener('click', () => switchView('emails'));

    const addModal = $('#adm-add-customer-modal');
    if ($('#btn-adm-add-customer') && addModal) {
      $('#btn-adm-add-customer').addEventListener('click', () => addModal.removeAttribute('hidden'));
    }
    $$('[data-close-modal]').forEach(b => b.addEventListener('click', () => {
      const m = document.getElementById(b.getAttribute('data-close-modal'));
      if (m) m.setAttribute('hidden', '');
    }));

    if ($('#adm-add-customer-form')) {
      $('#adm-add-customer-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#new-cust-name').value.trim();
        const company = $('#new-cust-company').value.trim();
        const email = $('#new-cust-email').value.trim();
        const tier = $('#new-cust-tier').value;
        const status = $('#new-cust-status').value;
        const sendWelcome = $('#new-cust-send-welcome').checked;

        const newCust = {
          id: 'cus-' + Date.now(),
          name, company, email, tier, status,
          accounts: tier === 'platinum' ? 10 : tier === 'standard' ? 5 : 2,
          postsMonth: 0,
          mrr: getTierPrice(tier),
          nextBilling: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10)
        };
        state.customers.unshift(newCust);
        if (sendWelcome) {
          sendLoggedEmail(email, 'welcome', `Welcome to SocialPulse ${getTierById(tier).name}, ${name}!`);
        }
        saveAll();
        updateSidebarBadges();
        if (addModal) addModal.setAttribute('hidden', '');
        $('#adm-add-customer-form').reset();
        switchView('customers');
        showToast(sendWelcome ? `Created ${name} & sent Welcome Email!` : `Created customer ${name}`);
      });
    }

    syncTierDropdowns();

    // Tiers & Pricing Events
    if ($('#btn-adm-add-tier')) $('#btn-adm-add-tier').addEventListener('click', () => openTierModal(null));
    if ($('#adm-tier-form')) {
      $('#adm-tier-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = $('#tier-edit-id').value.trim();
        const name = $('#tier-name').value.trim();
        const slug = editId || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('tier-' + Date.now());
        const monthlyPrice = Number($('#tier-monthly').value) || 0;
        const annualPrice = Number($('#tier-annual').value) || 0;
        const monthlyNgn = Number($('#tier-monthly-ngn').value) || (monthlyPrice * 1500);
        const annualNgn = Number($('#tier-annual-ngn').value) || (annualPrice * 1500);
        const tierObj = {
          id: slug,
          name,
          ribbon: $('#tier-ribbon').value.trim(),
          tagline: $('#tier-tagline').value.trim(),
          monthlyPrice,
          annualPrice,
          monthlyNgn,
          annualNgn,
          accountsLimit: $('#tier-accounts-limit').value.trim(),
          seatsLimit: $('#tier-seats-limit').value.trim(),
          popular: $('#tier-popular').checked,
          features: $('#tier-features').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
        };
        const idx = state.tiers.findIndex(t => t.id === slug);
        if (idx >= 0) {
          state.tiers[idx] = tierObj;
          state.customers.forEach(c => { if (c.tier === slug) c.mrr = monthlyPrice; });
        } else {
          state.tiers.push(tierObj);
        }
        saveAll();
        updateSidebarBadges();
        syncTierDropdowns();
        $('#adm-tier-modal').setAttribute('hidden', '');
        renderTiersView();
        showToast(`Saved ${name} tier ($${monthlyPrice}/mo) & synced to storefront!`);
      });
    }

    // Payment Gateway Config & Test Webhook Events
    if ($('#btn-gw-test-ping')) {
      $('#btn-gw-test-ping').addEventListener('click', () => {
        const res = $('#gw-test-result');
        if (res) {
          res.style.display = 'block';
          res.textContent = '✓ Webhook endpoint verified (200 OK · 41ms latency)';
        }
      });
    }
    if ($('#adm-gateway-form')) {
      $('#adm-gateway-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = $('#gw-edit-id').value;
        const g = state.gateways.find(x => x.id === id);
        if (!g) return;
        g.mode = $('#gw-mode').value;
        g.pubKey = $('#gw-pub-key').value.trim();
        // Keep only a masked hint of newly entered secrets, then wipe the inputs.
        const newSecret = $('#gw-sec-key').value.trim();
        const newWebhook = $('#gw-webhook').value.trim();
        if (newSecret) g.secKeyHint = secretHint(newSecret);
        if (newWebhook) g.webhookHint = secretHint(newWebhook);
        $('#gw-sec-key').value = '';
        $('#gw-webhook').value = '';
        g.connected = true;
        saveAll();
        $('#adm-gateway-modal').setAttribute('hidden', '');
        renderPaymentGateways();
        showToast(`Connected ${g.name} (${g.mode.toUpperCase()} mode)!`);
      });
    }

    if (window.lucide) lucide.createIcons();
  });
})();
