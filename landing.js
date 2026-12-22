(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  function getBrandSvg(brand, size = 18) {
    if (brand === 'google') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 23 23" aria-hidden="true"><rect x="1" y="1" width="10" height="10" fill="#F25022"/><rect x="12" y="1" width="10" height="10" fill="#7FBA00"/><rect x="1" y="12" width="10" height="10" fill="#00A4EF"/><rect x="12" y="12" width="10" height="10" fill="#FFB900"/></svg>`;
  }

  // Theme Mode (Dark / Light / Auto)
  let currentThemeMode = localStorage.getItem('socialpulse_lp_theme') || 'dark';
  function applyLandingTheme(mode) {
    currentThemeMode = mode;
    localStorage.setItem('socialpulse_lp_theme', mode);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'auto' ? prefersDark : mode === 'dark';
    document.body.classList.toggle('light-theme', !isDark);
    document.body.classList.toggle('theme-dark', isDark);
    $$('.lp-theme-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-theme-mode') === mode));
  }

  // Feature Showcase Tabs
  const FEATURE_TABS = {
    publish: {
      title: 'Visual Calendar, Bulk CSV & Evergreen Recycling',
      desc: 'Plan months of multi-channel content in minutes. Upload CSV batches and let top-performing evergreen posts automatically fill open slots.',
      bullets: [
        'Drag-and-drop calendar with notable marketing dates',
        'Evergreen Content Library with configurable N-day recycle intervals',
        'Team Approval Queue with inline reviewer notes'
      ],
      metricLabel: 'Hours Saved Weekly',
      metricVal: '6.5 hrs / team',
      sample: 'Evergreen Queue Active · 12 templates auto-cycling across LinkedIn, X & Instagram'
    },
    inbox: {
      title: 'Unified Social Inbox + Built-In CRM Lead Attribution',
      desc: 'Never miss a high-intent DM or comment. Reply, assign teammates, and tag prospects straight into your revenue pipeline.',
      bullets: [
        'All DMs, comments & mentions across 5 platforms in one stream',
        'Sentiment badges (Positive, Question, Urgent) & owner routing',
        '1-click "Tag as CRM Lead" with campaign UTM & deal stage tracking'
      ],
      metricLabel: 'Attributed Social Pipeline',
      metricVal: '$48,900',
      sample: 'Marcus Chen (@marcuschen_dev) tagged as Qualified Lead · $4,800 est. value'
    },
    ai: {
      title: 'AI Video Script Studio, Caption AI & RSS Auto-Posting',
      desc: 'Turn a single idea or RSS blog post into platform-native hooks, captions, and scheduled posts with images and snippets.',
      bullets: [
        'RSS Feed Monitor with instant Auto-Post ON/OFF toggle',
        'Short-form Video Script Studio with hook & CTA frameworks',
        'Algorithm-tuned Caption Studio for every channel'
      ],
      metricLabel: 'Content Velocity',
      metricVal: '3.4× faster',
      sample: 'Auto-published 4 new RSS articles with featured thumbnails & UTM links'
    },
    ads: {
      title: 'Multi-Platform Ad Manager & Real-Time Social Listening',
      desc: 'Connect Google, Microsoft, or native social ad accounts via OAuth, launch campaigns, and track trending topics with live buzz alerts.',
      bullets: [
        'Google, Microsoft & native Business SSO OAuth connections',
        'Live Ad Spend vs. Conversions & ROAS monitoring',
        'Custom Social Listening topics (Tech, Politics, Education & more)'
      ],
      metricLabel: 'Blended Ad ROAS',
      metricVal: '4.6×',
      sample: '3 connected ad networks · Live buzz spike +142% on AI Workflow Automation'
    },
    reports: {
      title: 'One-Click Executive Board & Client Reports',
      desc: 'Skip manual Excel reformatting. Export presentation-ready PDF briefs and clean CSV attribution summaries in one click.',
      bullets: [
        'Custom date ranges + WoW, MoM & QoQ period comparisons',
        'Channel-by-channel CRM lead & pipeline breakdown',
        'Print / Save as PDF & instant CSV download'
      ],
      metricLabel: 'Report Prep Time',
      metricVal: '< 10 seconds',
      sample: 'Executive Brief ready · 184 published posts · $20,500 closed-won revenue'
    }
  };

  function renderFeatureTab(key) {
    const data = FEATURE_TABS[key] || FEATURE_TABS.publish;
    $$('.lp-feature-tab').forEach(t => {
      const act = t.getAttribute('data-feat-tab') === key;
      t.classList.toggle('active', act);
      t.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    const stage = $('#lp-feature-stage');
    if (!stage) return;
    stage.innerHTML = `
      <div class="lp-stage-copy">
        <h3>${data.title}</h3>
        <p>${data.desc}</p>
        <ul class="lp-stage-bullets">
          ${data.bullets.map(b => `<li><i data-lucide="check-circle-2"></i><span>${b}</span></li>`).join('')}
        </ul>
        <button type="button" class="lp-btn lp-btn-primary" id="btn-stage-demo">Try This in Interactive Demo</button>
      </div>
      <div class="lp-stage-visual">
        <div style="font-size:0.75rem;color:var(--lp-text-sub);margin-bottom:6px;">${data.metricLabel}</div>
        <div style="font-size:2rem;font-weight:800;color:var(--lp-green);margin-bottom:14px;">${data.metricVal}</div>
        <div style="padding:12px;border-radius:10px;border:1px solid var(--lp-border);font-size:0.84rem;background:var(--lp-card);">
          ${data.sample}
        </div>
      </div>
    `;
    const btn = $('#btn-stage-demo', stage);
    if (btn) btn.addEventListener('click', () => openModal('lp-demo-modal'));
    if (window.lucide) lucide.createIcons();
  }

  // Interactive Demo Modal
  const DEMO_STEPS = [
    {
      title: 'Step 1: Analytics & 1-Click Executive Reports',
      summary: 'Compare WoW, MoM, or custom date ranges across all 5 channels—and export a board-ready PDF or CSV in one click.',
      highlights: ['Timeframe presets: 7d, 30d, This Quarter, Custom', 'CRM Pipeline & ROAS attribution table', 'Zero manual Excel cleanup']
    },
    {
      title: 'Step 2: Evergreen Content Library & Bulk CSV',
      summary: 'Upload up to dozens of posts via CSV in seconds, and set evergreen templates to auto-recycle every 7–30 days.',
      highlights: ['Sample CSV template & instant row validation', 'Per-post & global Auto-Recycle toggle', '1-click Queue Next Slot']
    },
    {
      title: 'Step 3: Unified Inbox, Approvals & CRM Leads',
      summary: 'Manage DMs, comments, and team post sign-offs in one place—and tag high-intent prospects directly into your CRM pipeline.',
      highlights: ['Inline quick-reply & resolve', 'Approve & Schedule or Request Changes', 'Track Deal Stage & Est. Value ($)']
    },
    {
      title: 'Step 4: Multi-Platform Ad Manager',
      summary: 'Connect Google, Microsoft, or native platform ad accounts via OAuth or email/password, launch ads, and track live ROAS.',
      highlights: ['Official Google, Microsoft & Platform OAuth flow', 'Daily budget & spend cap controls', 'Live impressions, clicks & conversion charts']
    }
  ];

  function renderDemoStep(idx) {
    $$('.lp-demo-step').forEach(b => b.classList.toggle('active', Number(b.getAttribute('data-demo-step')) === idx));
    const step = DEMO_STEPS[idx] || DEMO_STEPS[0];
    const stage = $('#lp-demo-stage');
    if (!stage) return;
    stage.innerHTML = `
      <h3 style="margin:0 0 8px;">${step.title}</h3>
      <p style="margin:0 0 14px;color:var(--lp-text-sub);">${step.summary}</p>
      <ul class="lp-stage-bullets" style="margin-bottom:0;">
        ${step.highlights.map(h => `<li><i data-lucide="check-circle-2"></i><span>${h}</span></li>`).join('')}
      </ul>
    `;
    if (window.lucide) lucide.createIcons();
  }

  // Modals
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.removeAttribute('hidden');
    if (window.lucide) lucide.createIcons();
  }
  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.setAttribute('hidden', '');
  }

  async function completeAuth(mode, { name = '', email, password = '', plan = 'standard', provider = 'email' }) {
    const auth = window.SocialPulseAuth;
    const fb = $(mode === 'signup' ? '#signup-feedback' : '#login-feedback');

    if (auth) {
      const res = mode === 'signup'
        ? await (auth.registerCustomerAsync ? auth.registerCustomerAsync({ name, email, password, plan, provider }) : auth.registerCustomer({ name, email, password, plan, provider }))
        : await (auth.loginCustomerAsync ? auth.loginCustomerAsync({ email, password, provider }) : auth.loginCustomer({ email, password, provider }));

      if (!res.ok) {
        if (fb) {
          fb.hidden = false;
          fb.style.background = 'rgba(239,68,68,0.14)';
          fb.style.color = '#ef4444';
          fb.textContent = res.error;
        }
        return;
      }
      if (fb) {
        const tierInfo = auth.getTierInfo ? auth.getTierInfo(res.session.plan) : null;
        const trialRate = auth.formatTierPrice ? auth.formatTierPrice(tierInfo, currentBilling, currentCurrency) : (currentCurrency === 'NGN' ? '₦88,500' : '$59');
        fb.hidden = false;
        fb.style.background = '';
        fb.style.color = '';
        fb.textContent = mode === 'signup'
          ? `Welcome ${res.session.name}! Your 14-day ${res.session.plan.toUpperCase()} trial is active (${trialRate}/${currentBilling === 'annual' ? 'mo billed annually' : 'mo'} after trial). Opening workspace...`
          : `Authenticated as ${res.session.name} (${res.session.plan.toUpperCase()}). Opening workspace...`;
      }
      setTimeout(() => {
        window.location.href = `index.html?plan=${encodeURIComponent(res.session.plan)}`;
      }, 850);
      return;
    }

    localStorage.setItem('socialpulse_user_session', JSON.stringify({ email, plan, mode, loggedInAt: new Date().toISOString() }));
    window.location.href = `index.html?plan=${encodeURIComponent(plan)}`;
  }

  const OAUTH_ERROR_MESSAGES = {
    signin_required: 'Sign in to your SocialPulse account first, then connect Facebook or Instagram.',
    not_configured: 'That sign-in option isn’t set up on this server yet. Please use email and password.',
    cancelled: 'Sign-in was cancelled. You can try again or use email and password.',
    invalid_state: 'Your sign-in session expired. Please try again.',
    provider_error: 'We couldn’t complete sign-in with that provider. Please try again.',
    account_exists: 'An account with this email already exists. Sign in with your email and password instead.',
    suspended: 'This account is suspended or closed. Please contact support.',
    session_expired: 'You were signed out. Please sign in again.'
  };

  // Completes the redirect back from /api/auth/<provider>/callback.
  async function handleOAuthReturn() {
    const params = new URLSearchParams(window.location.search);
    const success = params.get('oauth') === 'success';
    const errorCode = params.get('oauth_error');
    const passwordRemoved = params.get('notice') === 'password_removed';
    if (!success && !errorCode) return;
    // Strip the OAuth params so a refresh doesn't repeat this.
    window.history.replaceState(null, '', window.location.pathname);

    openModal('lp-login-modal');
    const fb = $('#login-feedback');
    const show = (msg, isError) => {
      if (!fb) return;
      fb.hidden = false;
      fb.style.background = isError ? 'rgba(239,68,68,0.14)' : '';
      fb.style.color = isError ? '#ef4444' : '';
      fb.textContent = msg;
    };

    if (errorCode) {
      show(OAUTH_ERROR_MESSAGES[errorCode] || OAUTH_ERROR_MESSAGES.provider_error, true);
      return;
    }
    const auth = window.SocialPulseAuth;
    const res = auth && auth.hydrateSessionFromServer
      ? await auth.hydrateSessionFromServer()
      : { ok: false, error: 'Sign-in could not be completed.' };
    if (!res.ok) {
      show(res.error, true);
      return;
    }
    if (passwordRemoved) {
      // The account had a password set by someone who never confirmed this email address.
      show(`Signed in as ${res.session.name}. For your security, the password that was set on this account before you verified your email has been removed and all other sessions were signed out. Keep signing in with Google. Opening workspace...`, false);
    } else {
      show(`Authenticated as ${res.session.name}. Opening workspace...`, false);
    }
    setTimeout(() => {
      window.location.href = `index.html?plan=${encodeURIComponent(res.session.plan)}`;
    }, passwordRemoved ? 6000 : 600);
  }

  let currentBilling = 'monthly';
  let currentCurrency = (window.SocialPulseAuth && window.SocialPulseAuth.getActiveCurrency)
    ? window.SocialPulseAuth.getActiveCurrency()
    : 'USD';

  function updateSignupTrialNote() {
    const note = $('#signup-trial-note');
    const sel = $('#signup-plan');
    if (!note || !sel) return;
    const opt = sel.options[sel.selectedIndex];
    if (!opt) return;
    const name = opt.getAttribute('data-name') || 'Standard';
    const mUsd = Number(opt.getAttribute('data-monthly') || 59);
    const mNgn = Number(opt.getAttribute('data-monthly-ngn') || (mUsd * 1500));
    const priceStr = currentCurrency === 'NGN' ? `₦${mNgn.toLocaleString()}/mo` : `$${mUsd}/mo`;
    const regionLabel = currentCurrency === 'NGN' ? 'Nigeria pricing (NGN)' : 'International pricing (USD)';
    note.textContent = `14-day free trial · Full ${name} access · Then ${priceStr} (${regionLabel})`;
  }

  function updatePricingDisplay() {
    const sym = currentCurrency === 'NGN' ? '₦' : '$';
    $$('.lp-curr-btn').forEach(x => x.classList.toggle('active', x.getAttribute('data-currency') === currentCurrency));
    $$('.lp-currency').forEach(el => { el.textContent = sym; });
    $$('.lp-price-val').forEach(v => {
      const attr = currentCurrency === 'NGN'
        ? (currentBilling === 'annual' ? 'data-annual-ngn' : 'data-monthly-ngn')
        : (currentBilling === 'annual' ? 'data-annual' : 'data-monthly');
      const val = Number(v.getAttribute(attr) || v.textContent.replace(/,/g, '')) || 0;
      v.textContent = val.toLocaleString();
    });
    const sel = $('#signup-plan');
    if (sel) {
      Array.from(sel.options).forEach(opt => {
        const mUsd = opt.getAttribute('data-monthly');
        const mNgn = opt.getAttribute('data-monthly-ngn');
        const name = opt.getAttribute('data-name');
        if (name && mUsd && mNgn) {
          opt.textContent = currentCurrency === 'NGN'
            ? `${name} — ₦${Number(mNgn).toLocaleString()}/mo`
            : `${name} — $${mUsd}/mo`;
        }
      });
    }
    $$('.lp-footer-plan').forEach(a => {
      const name = a.getAttribute('data-name');
      const mUsd = a.getAttribute('data-monthly');
      const mNgn = a.getAttribute('data-monthly-ngn');
      if (name && mUsd && mNgn) {
        a.textContent = currentCurrency === 'NGN'
          ? `${name} (₦${Number(mNgn).toLocaleString()}/mo)`
          : `${name} ($${mUsd}/mo)`;
      }
    });
    updateSignupTrialNote();
  }

  // Escape tier data (admin/server-controlled) before inserting it into innerHTML.
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  function esc(value) {
    return String(value ?? '').replace(/[&<>"'`]/g, ch => HTML_ESCAPES[ch]);
  }

  function syncAdminDefinedTiers() {
    try {
      const raw = localStorage.getItem('socialpulse_saas_tiers_v1');
      if (!raw) return;
      const tiers = JSON.parse(raw);
      if (!Array.isArray(tiers) || !tiers.length) return;
      const grid = $('.lp-pricing-grid');
      const sel = $('#signup-plan');
      if (grid) {
        grid.innerHTML = tiers.map(t => {
          const mNgn = t.monthlyNgn || (t.monthlyPrice * 1500);
          const aNgn = t.annualNgn || (t.annualPrice * 1500);
          return `
          <div class="lp-price-card ${t.popular ? 'lp-price-popular' : t.id === 'platinum' ? 'lp-price-platinum' : ''}">
            ${t.ribbon ? `<div class="${t.id === 'platinum' ? 'lp-platinum-ribbon' : 'lp-popular-ribbon'}">${esc(t.ribbon)}</div>` : ''}
            <div class="lp-price-head">
              <h3>${esc(t.name)}</h3>
              <p>${esc(t.tagline)}</p>
            </div>
            <div class="lp-price-amount">
              <span class="lp-currency">$</span>
              <strong class="lp-price-val" data-monthly="${esc(t.monthlyPrice)}" data-annual="${esc(t.annualPrice)}" data-monthly-ngn="${esc(mNgn)}" data-annual-ngn="${esc(aNgn)}">${esc(t.monthlyPrice)}</strong>
              <span class="lp-period">/month</span>
            </div>
            <button type="button" class="lp-btn ${t.popular || t.id === 'platinum' ? 'lp-btn-primary' : 'lp-btn-outline'} lp-btn-full btn-select-plan" data-plan="${esc(t.id)}">Start ${esc(t.name)} Trial</button>
            <ul class="lp-feature-list">
              ${(Array.isArray(t.features) ? t.features : []).map(f => `<li><i data-lucide="check"></i> <span>${esc(f)}</span></li>`).join('')}
            </ul>
          </div>
        `;
        }).join('');
      }
      if (sel) {
        sel.innerHTML = tiers.map(t => {
          const mNgn = t.monthlyNgn || (t.monthlyPrice * 1500);
          return `<option value="${esc(t.id)}" data-name="${esc(t.name)}" data-monthly="${esc(t.monthlyPrice)}" data-monthly-ngn="${esc(mNgn)}">${esc(t.name)} — $${esc(t.monthlyPrice)}/mo</option>`;
        }).join('');
      }
    } catch { /* keep static fallback */ }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.SocialPulseAuth && window.SocialPulseAuth.syncTiersFromServer) {
      await window.SocialPulseAuth.syncTiersFromServer();
    }
    syncAdminDefinedTiers();
    if (window.SocialPulseAuth && window.SocialPulseAuth.detectGeoCurrency) {
      const geo = await window.SocialPulseAuth.detectGeoCurrency();
      currentCurrency = geo.currency === 'NGN' ? 'NGN' : 'USD';
      const badge = $('#lp-geo-badge');
      if (badge) {
        badge.textContent = geo.isNigeria
          ? '🇳🇬 Nigeria detected · NGN (₦) pricing'
          : `🌍 ${geo.countryName || 'International'} · USD ($) pricing`;
      }
    }
    updatePricingDisplay();
    applyLandingTheme(currentThemeMode);
    renderFeatureTab('publish');
    renderDemoStep(0);

    // Inject the Google SVG icon into the OAuth buttons (Microsoft sign-in is hidden from the UI)
    const gHtml = `${getBrandSvg('google', 18)} <span>Google</span>`;
    if ($('#signup-google-btn')) $('#signup-google-btn').innerHTML = gHtml;
    if ($('#login-google-btn')) $('#login-google-btn').innerHTML = gHtml;

    $$('.lp-theme-btn').forEach(btn => {
      btn.addEventListener('click', () => applyLandingTheme(btn.getAttribute('data-theme-mode')));
    });

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (currentThemeMode === 'auto') applyLandingTheme('auto');
      });
    }

    $$('.lp-feature-tab').forEach(t => {
      t.addEventListener('click', () => renderFeatureTab(t.getAttribute('data-feat-tab')));
    });

    $$('.lp-bill-btn').forEach(b => {
      b.addEventListener('click', () => {
        currentBilling = b.getAttribute('data-billing') || 'monthly';
        $$('.lp-bill-btn').forEach(x => x.classList.toggle('active', x === b));
        updatePricingDisplay();
      });
    });

    $$('.lp-curr-btn').forEach(b => {
      b.addEventListener('click', () => {
        currentCurrency = b.getAttribute('data-currency') || 'USD';
        $$('.lp-curr-btn').forEach(x => x.classList.toggle('active', x === b));
        updatePricingDisplay();
      });
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-select-plan');
      if (!btn) return;
      const plan = btn.getAttribute('data-plan') || 'standard';
      const sel = $('#signup-plan');
      if (sel) sel.value = plan;
      updateSignupTrialNote();
      openModal('lp-signup-modal');
    });

    const signupPlanSel = $('#signup-plan');
    if (signupPlanSel) {
      signupPlanSel.addEventListener('change', updateSignupTrialNote);
    }

    ['btn-open-login', 'btn-footer-login'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => openModal('lp-login-modal'));
    });
    ['btn-open-signup-nav', 'btn-hero-signup', 'btn-footer-signup'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => openModal('lp-signup-modal'));
    });
    ['btn-open-demo-nav', 'btn-hero-demo', 'btn-band-demo', 'btn-footer-demo'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => openModal('lp-demo-modal'));
    });

    const demoToSignup = $('#btn-demo-to-signup');
    if (demoToSignup) {
      demoToSignup.addEventListener('click', () => {
        closeModal('lp-demo-modal');
        openModal('lp-signup-modal');
      });
    }

    $$('.lp-demo-step').forEach(b => {
      b.addEventListener('click', () => renderDemoStep(Number(b.getAttribute('data-demo-step'))));
    });

    $$('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    $$('.lp-modal').forEach(m => {
      m.addEventListener('click', (e) => {
        if (e.target.classList.contains('lp-modal-backdrop')) m.setAttribute('hidden', '');
      });
    });

    if ($('#switch-to-login')) {
      $('#switch-to-login').addEventListener('click', () => { closeModal('lp-signup-modal'); openModal('lp-login-modal'); });
    }
    if ($('#switch-to-signup')) {
      $('#switch-to-signup').addEventListener('click', () => { closeModal('lp-login-modal'); openModal('lp-signup-modal'); });
    }

    $$('.lp-oauth-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-auth-mode');
        const provider = btn.getAttribute('data-provider');
        const plan = ($('#signup-plan') || {}).value || 'standard';
        const fb = $(mode === 'signup' ? '#signup-feedback' : '#login-feedback');
        if (fb) {
          fb.hidden = false;
          fb.style.background = '';
          fb.style.color = '';
          fb.textContent = `Redirecting to ${provider}...`;
        }
        if (window.SocialPulseAuth && window.SocialPulseAuth.startOAuth) {
          window.SocialPulseAuth.startOAuth(provider, plan);
        }
      });
    });

    // Hide OAuth buttons for providers the server hasn't been configured for.
    if (window.SocialPulseAuth && window.SocialPulseAuth.getEnabledOAuthProviders) {
      window.SocialPulseAuth.getEnabledOAuthProviders().then(enabled => {
        $$('.lp-oauth-action').forEach(btn => {
          const p = String(btn.getAttribute('data-provider') || '').toLowerCase();
          if (!enabled.includes(p)) btn.style.display = 'none';
        });
        // If no sign-in provider is left, hide the empty row and its "or ... with email" divider.
        $$('.lp-oauth-row').forEach(row => {
          const anyVisible = $$('.lp-oauth-action', row).some(b => b.style.display !== 'none');
          if (anyVisible) return;
          row.style.display = 'none';
          const divider = row.nextElementSibling;
          if (divider && divider.classList.contains('lp-divider')) divider.style.display = 'none';
        });
      });
    }

    handleOAuthReturn();

    const signupForm = $('#lp-signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = ($('#signup-name') || {}).value?.trim();
        const email = ($('#signup-email') || {}).value?.trim();
        const password = ($('#signup-password') || {}).value || '';
        const plan = ($('#signup-plan') || {}).value || 'standard';
        completeAuth('signup', { name, email, password, plan, provider: 'email' });
      });
    }

    const demoCustBtn = $('#btn-fill-demo-customer');
    if (demoCustBtn) {
      demoCustBtn.addEventListener('click', () => {
        if ($('#login-email')) $('#login-email').value = 'elena@cloudscale.io';
        if ($('#login-password')) $('#login-password').value = 'demo123';
      });
    }

    const loginForm = $('#lp-login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = ($('#login-email') || {}).value?.trim();
        const password = ($('#login-password') || {}).value || '';
        completeAuth('login', { email, password, provider: 'email' });
      });
    }

    if (window.lucide) lucide.createIcons();
  });
})();
