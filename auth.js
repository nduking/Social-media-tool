(() => {
  'use strict';

  const KEYS = {
    USER_SESSION: 'socialpulse_user_session',
    ADMIN_SESSION: 'socialpulse_admin_session_v1',
    CUSTOMERS: 'socialpulse_admin_customers_v1',
    PAYMENTS: 'socialpulse_admin_payments_v1',
    EMAILS: 'socialpulse_admin_emails_v1',
    AUTOMATIONS: 'socialpulse_admin_automations_v1',
    TIERS: 'socialpulse_saas_tiers_v1'
  };

  const SUPER_ADMIN_ACCOUNT = {
    email: 'admin@socialpulse.io',
    name: 'Super Admin',
    role: 'super_admin'
  };

  // Lightweight deterministic hash for offline localStorage fallback (never store plaintext)
  function hashClientPassword(pw) {
    if (!pw) return '';
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    const str = 'sp-pw-salt-v1:' + String(pw);
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'h1:' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  function verifyClientPassword(plain, stored) {
    if (!stored) return true;
    if (String(stored).startsWith('h1:')) return hashClientPassword(plain) === stored;
    return String(plain) === String(stored);
  }

  const DEFAULT_TIERS = [
    { id: 'individual', name: 'Individual', monthlyPrice: 19, annualPrice: 15, monthlyNgn: 28500, annualNgn: 22500 },
    { id: 'standard', name: 'Standard', monthlyPrice: 59, annualPrice: 49, monthlyNgn: 88500, annualNgn: 73500 },
    { id: 'platinum', name: 'Platinum', monthlyPrice: 149, annualPrice: 119, monthlyNgn: 223500, annualNgn: 178500 }
  ];

  const DEFAULT_CUSTOMERS = [
    { id: 'cus-101', name: 'Elena Vance', company: 'CloudScale Inc.', email: 'elena@cloudscale.io', tier: 'platinum', status: 'active', accounts: 14, postsMonth: 186, mrr: 149, nextBilling: '2026-12-10' },
    { id: 'cus-102', name: 'Marcus Chen', company: 'DevCraft Studio', email: 'marcus@devcraft.dev', tier: 'standard', status: 'active', accounts: 7, postsMonth: 64, mrr: 59, nextBilling: '2026-12-04' },
    { id: 'cus-103', name: 'Priya Nair', company: 'FinFlow Labs', email: 'priya@finflow.co', tier: 'platinum', status: 'past_due', accounts: 18, postsMonth: 210, mrr: 149, nextBilling: '2026-11-24' },
    { id: 'cus-104', name: 'Liam O\'Connor', company: 'Veloce Commerce', email: 'liam@veloce.shop', tier: 'standard', status: 'trialing', accounts: 5, postsMonth: 22, mrr: 59, nextBilling: '2026-12-01' },
    { id: 'cus-105', name: 'Aria Brooks', company: 'Aria Creative', email: 'aria@ariacreative.co', tier: 'individual', status: 'active', accounts: 3, postsMonth: 24, mrr: 19, nextBilling: '2026-12-15' },
    { id: 'cus-106', name: 'David Miller', company: 'BrightPath EDU', email: 'david@brightpath.edu', tier: 'standard', status: 'past_due', accounts: 8, postsMonth: 49, mrr: 59, nextBilling: '2026-11-22' }
  ];

  const COOKIE_NAMES = {
    CUSTOMER: 'sp_customer_session',
    ADMIN: 'sp_admin_session',
    GEO: 'sp_geo_pricing'
  };

  let cachedGeoInfo = null;

  function detectFallbackGeo() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Africa/Lagos') {
        return { countryCode: 'NG', countryName: 'Nigeria', currency: 'NGN', isNigeria: true, source: 'timezone' };
      }
    } catch { /* ignore */ }
    return { countryCode: 'US', countryName: 'International', currency: 'USD', isNigeria: false, source: 'fallback' };
  }

  function getGeoInfo() {
    if (cachedGeoInfo) return cachedGeoInfo;
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('country') || params.get('geo') || '').trim().toUpperCase();
      if (q && /^[A-Z]{2}$/.test(q)) {
        cachedGeoInfo = {
          countryCode: q,
          countryName: q === 'NG' ? 'Nigeria' : q,
          currency: q === 'NG' ? 'NGN' : 'USD',
          isNigeria: q === 'NG',
          source: 'query-override'
        };
        setInfiniteCookie(COOKIE_NAMES.GEO, cachedGeoInfo);
        return cachedGeoInfo;
      }
    } catch { /* ignore */ }
    const fromCookie = getCookieJson(COOKIE_NAMES.GEO);
    if (fromCookie && fromCookie.currency) {
      cachedGeoInfo = fromCookie;
      return cachedGeoInfo;
    }
    return detectFallbackGeo();
  }

  function getActiveCurrency() {
    return getGeoInfo().currency === 'NGN' ? 'NGN' : 'USD';
  }

  async function detectGeoCurrency(forceRefresh = false) {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('country') || params.get('geo') || '').trim().toUpperCase();
      if (q && /^[A-Z]{2}$/.test(q)) {
        cachedGeoInfo = {
          countryCode: q,
          countryName: q === 'NG' ? 'Nigeria' : q,
          currency: q === 'NG' ? 'NGN' : 'USD',
          isNigeria: q === 'NG',
          source: 'query-override'
        };
        setInfiniteCookie(COOKIE_NAMES.GEO, cachedGeoInfo);
        return cachedGeoInfo;
      }
    } catch { /* ignore */ }

    if (!forceRefresh && cachedGeoInfo && cachedGeoInfo.source !== 'fallback') {
      return cachedGeoInfo;
    }

    try {
      const res = await fetch('/api/geo', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.currency) {
          cachedGeoInfo = {
            countryCode: data.countryCode || 'US',
            countryName: data.countryName || 'International',
            currency: data.currency === 'NGN' ? 'NGN' : 'USD',
            isNigeria: !!data.isNigeria,
            source: data.source || 'server-geo'
          };
          setInfiniteCookie(COOKIE_NAMES.GEO, cachedGeoInfo);
          return cachedGeoInfo;
        }
      }
    } catch { /* offline / static fallback */ }

    cachedGeoInfo = getGeoInfo();
    return cachedGeoInfo;
  }

  function formatTierPrice(tier, billing = 'monthly', currency = null) {
    const curr = (currency || getActiveCurrency()).toUpperCase() === 'NGN' ? 'NGN' : 'USD';
    const t = tier || { monthlyPrice: 59, annualPrice: 49, monthlyNgn: 88500, annualNgn: 73500 };
    if (curr === 'NGN') {
      const amount = billing === 'annual'
        ? (Number(t.annualNgn) || (Number(t.annualPrice) || 49) * 1500)
        : (Number(t.monthlyNgn) || (Number(t.monthlyPrice) || 59) * 1500);
      return `₦${amount.toLocaleString()}`;
    }
    const amount = billing === 'annual' ? (Number(t.annualPrice) || 49) : (Number(t.monthlyPrice) || 59);
    return `$${amount.toLocaleString()}`;
  }

  function setInfiniteCookie(name, value) {
    try {
      const encoded = encodeURIComponent(JSON.stringify(value));
      const secureFlag = (typeof window !== 'undefined' && window.location && window.location.protocol === 'https:') ? '; Secure' : '';
      document.cookie = `${name}=${encoded}; expires=Fri, 31 Dec 2099 23:59:59 GMT; max-age=315360000; path=/; SameSite=Lax${secureFlag}`;
    } catch { /* ignore cookie quota errors */ }
  }

  function getCookieJson(name) {
    try {
      const prefix = `${name}=`;
      const parts = (document.cookie || '').split(';');
      for (let i = 0; i < parts.length; i++) {
        const c = parts[i].trim();
        if (c.startsWith(prefix)) {
          return JSON.parse(decodeURIComponent(c.slice(prefix.length)));
        }
      }
    } catch { /* ignore parse errors */ }
    return null;
  }

  function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/; SameSite=Lax`;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed !== null ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function getCustomers() {
    const list = readJson(KEYS.CUSTOMERS, null);
    if (Array.isArray(list) && list.length) return list;
    writeJson(KEYS.CUSTOMERS, DEFAULT_CUSTOMERS);
    return [...DEFAULT_CUSTOMERS];
  }

  function getTiers() {
    const list = readJson(KEYS.TIERS, null);
    return Array.isArray(list) && list.length ? list : DEFAULT_TIERS;
  }

  function getTierInfo(tierId) {
    const tiers = getTiers();
    return tiers.find(t => t.id === tierId) || tiers[0] || { id: tierId, name: tierId, monthlyPrice: 59 };
  }

  function logEmail(recipient, template, subject, body = '') {
    const emails = readJson(KEYS.EMAILS, []);
    const now = new Date();
    const sentAt = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    emails.unshift({
      id: 'em-' + Date.now(),
      sentAt,
      recipient,
      template,
      subject,
      body,
      status: 'Delivered'
    });
    writeJson(KEYS.EMAILS, emails);
  }

  function isAutomationEnabled(autoId) {
    const autos = readJson(KEYS.AUTOMATIONS, []);
    if (!Array.isArray(autos) || !autos.length) return true;
    const found = autos.find(a => a.id === autoId);
    return found ? !!found.enabled : true;
  }

  function registerCustomer({ name, company, email, password, plan = 'standard', provider = 'email' }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid work email address.' };
    }
    const customers = getCustomers();
    let existing = customers.find(c => c.email.toLowerCase() === cleanEmail);
    const tierInfo = getTierInfo(plan);

    const geo = getGeoInfo();
    const activeCurr = geo.currency === 'NGN' ? 'NGN' : 'USD';
    const trialPriceLabel = formatTierPrice(tierInfo, 'monthly', activeCurr);

    if (existing) {
      if (existing.status === 'suspended') {
        return { ok: false, error: 'This account is suspended. Contact your workspace administrator.' };
      }
      if (existing.password && (!password || !verifyClientPassword(password, existing.password))) {
        return { ok: false, error: 'An account with this email already exists. Please log in.' };
      }
      // Update plan if re-registering/upgrading via signup
      existing.tier = tierInfo.id;
      existing.mrr = Number(tierInfo.monthlyPrice) || 59;
      existing.currency = activeCurr;
      existing.countryCode = geo.countryCode;
      if (password) existing.password = hashClientPassword(password);
      writeJson(KEYS.CUSTOMERS, customers);
    } else {
      existing = {
        id: 'cus-' + Date.now(),
        name: name || cleanEmail.split('@')[0],
        company: company || 'Workspace',
        email: cleanEmail,
        password: password ? hashClientPassword(password) : '',
        tier: tierInfo.id,
        status: 'trialing',
        accounts: tierInfo.id === 'platinum' ? 10 : tierInfo.id === 'standard' ? 5 : 2,
        postsMonth: 0,
        mrr: Number(tierInfo.monthlyPrice) || 59,
        currency: activeCurr,
        countryCode: geo.countryCode,
        nextBilling: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
        provider
      };
      customers.unshift(existing);
      writeJson(KEYS.CUSTOMERS, customers);

      if (isAutomationEnabled('auto-welcome')) {
        logEmail(
          cleanEmail,
          'Welcome Email',
          `Welcome to SocialPulse ${tierInfo.name}, ${existing.name}!`,
          `Your 14-day ${tierInfo.name} trial is now active (${trialPriceLabel}/mo after trial).`
        );
      }
    }

    const session = {
      role: 'customer',
      customerId: existing.id,
      name: existing.name,
      company: existing.company,
      email: existing.email,
      plan: existing.tier,
      status: existing.status,
      currency: activeCurr,
      countryCode: geo.countryCode,
      provider,
      loggedInAt: new Date().toISOString()
    };
    writeJson(KEYS.USER_SESSION, session);
    setInfiniteCookie(COOKIE_NAMES.CUSTOMER, session);
    return { ok: true, session, customer: existing };
  }

  function loginCustomer({ email, password, provider = 'email' }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return { ok: false, error: 'Please enter your email address.' };

    const customers = getCustomers();
    let cust = customers.find(c => c.email.toLowerCase() === cleanEmail);

    if (!cust && provider !== 'email') {
      // Auto-provision OAuth social login customer on first login
      return registerCustomer({
        name: cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' '),
        company: `${provider} Workspace`,
        email: cleanEmail,
        plan: 'standard',
        provider
      });
    }

    if (!cust) {
      return { ok: false, error: 'No customer account found for this email. Please sign up first.' };
    }
    if (cust.status === 'suspended') {
      return { ok: false, error: 'This customer account is suspended. Please contact support.' };
    }
    if (provider === 'email' && cust.password && !verifyClientPassword(password || '', cust.password)) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    const session = {
      role: 'customer',
      customerId: cust.id,
      name: cust.name,
      company: cust.company,
      email: cust.email,
      plan: cust.tier,
      status: cust.status,
      provider,
      loggedInAt: new Date().toISOString()
    };
    writeJson(KEYS.USER_SESSION, session);
    setInfiniteCookie(COOKIE_NAMES.CUSTOMER, session);
    return { ok: true, session, customer: cust };
  }

  function getCustomerSession() {
    let sess = getCookieJson(COOKIE_NAMES.CUSTOMER) || readJson(KEYS.USER_SESSION, null);
    if (!sess || !sess.email) return null;
    // Auth tokens now live only in an HttpOnly cookie set by the server; purge legacy copies.
    delete sess.token;
    // Sync live tier/status from admin customer store
    const customers = getCustomers();
    const live = customers.find(c => c.email.toLowerCase() === sess.email.toLowerCase());
    if (live) {
      sess.plan = live.tier;
      sess.status = live.status;
      sess.name = live.name;
      sess.company = live.company;
    }
    writeJson(KEYS.USER_SESSION, sess);
    setInfiniteCookie(COOKIE_NAMES.CUSTOMER, sess);
    return sess;
  }

  function logoutCustomer() {
    fetch('/api/public/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    localStorage.removeItem(KEYS.USER_SESSION);
    deleteCookie(COOKIE_NAMES.CUSTOMER);
  }

  function upgradeCustomerPlan(newTierId, gateway = null) {
    const sess = getCustomerSession();
    if (!sess) return { ok: false, error: 'Not logged in' };
    const customers = getCustomers();
    const cust = customers.find(c => c.email.toLowerCase() === sess.email.toLowerCase());
    const tierInfo = getTierInfo(newTierId);
    if (!cust) return { ok: false, error: 'Customer record not found' };

    const activeCurr = getActiveCurrency();
    const resolvedGw = gateway || (activeCurr === 'NGN' ? 'paystack' : 'stripe');
    const chargeAmt = activeCurr === 'NGN'
      ? (Number(tierInfo.monthlyNgn) || (Number(tierInfo.monthlyPrice) || 59) * 1500)
      : (Number(tierInfo.monthlyPrice) || 59);
    const formattedAmt = formatTierPrice(tierInfo, 'monthly', activeCurr);

    cust.tier = tierInfo.id;
    cust.status = 'active';
    cust.mrr = Number(tierInfo.monthlyPrice) || 59;
    cust.currency = activeCurr;
    writeJson(KEYS.CUSTOMERS, customers);

    const payments = readJson(KEYS.PAYMENTS, []);
    const invId = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    payments.unshift({
      id: invId,
      customerId: cust.id,
      customer: cust.name,
      email: cust.email,
      plan: tierInfo.name,
      amount: chargeAmt,
      currency: activeCurr,
      method: `${resolvedGw.toUpperCase()} Checkout`,
      date: new Date().toISOString().slice(0, 10),
      status: 'succeeded'
    });
    writeJson(KEYS.PAYMENTS, payments);

    if (isAutomationEnabled('auto-receipt')) {
      logEmail(cust.email, 'Payment Receipt', `Receipt: ${tierInfo.name} Plan Activated (${invId})`, `Upgraded to ${tierInfo.name} (${formattedAmt}/mo).`);
    }

    sess.plan = cust.tier;
    sess.status = 'active';
    sess.currency = activeCurr;
    writeJson(KEYS.USER_SESSION, sess);
    setInfiniteCookie(COOKIE_NAMES.CUSTOMER, sess);
    return { ok: true, session: sess, invoiceId: invId, currency: activeCurr, formattedAmount: formattedAmt };
  }

  async function loginSuperAdminAsync(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: String(password || '') })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || 'Invalid Super Admin credentials.' };
      }
      const adminSess = {
        role: 'super_admin',
        email: data.admin?.email || cleanEmail,
        name: data.admin?.name || 'Super Admin',
        // No token here: the server set it as an HttpOnly cookie that scripts cannot read.
        loggedInAt: new Date().toISOString()
      };
      writeJson(KEYS.ADMIN_SESSION, adminSess);
      setInfiniteCookie(COOKIE_NAMES.ADMIN, adminSess);
      return { ok: true, session: adminSess };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  }

  function loginSuperAdmin() {
    return { ok: false, error: 'Use loginSuperAdminAsync for server-verified admin authentication.' };
  }

  function getAdminSession() {
    const s = getCookieJson(COOKIE_NAMES.ADMIN) || readJson(KEYS.ADMIN_SESSION, null);
    // This is only a UI hint; the server verifies the HttpOnly session cookie on every admin call.
    if (s && s.role === 'super_admin') {
      delete s.token; // purge legacy JS-readable tokens
      writeJson(KEYS.ADMIN_SESSION, s);
      setInfiniteCookie(COOKIE_NAMES.ADMIN, s);
      return s;
    }
    return null;
  }

  function logoutSuperAdmin() {
    fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    localStorage.removeItem(KEYS.ADMIN_SESSION);
    deleteCookie(COOKIE_NAMES.ADMIN);
  }

  async function syncTiersFromServer() {
    try {
      const res = await fetch('/api/public/tiers');
      if (!res.ok) return getTiers();
      const data = await res.json();
      if (Array.isArray(data.tiers) && data.tiers.length) {
        writeJson(KEYS.TIERS, data.tiers);
        return data.tiers;
      }
    } catch { /* fallback to local */ }
    return getTiers();
  }

  async function registerCustomerAsync(payload) {
    try {
      const geo = getGeoInfo();
      const enriched = {
        ...payload,
        currency: payload.currency || geo.currency,
        countryCode: payload.countryCode || geo.countryCode
      };
      const res = await fetch('/api/public/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enriched)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) return { ok: false, error: data.error || 'Registration failed' };
      const localRes = registerCustomer(enriched);
      const session = localRes.ok
        ? { ...localRes.session }
        : { role: 'customer', customerId: data.customer.id, name: data.customer.name, company: data.customer.company, email: data.customer.email, plan: data.customer.tier, status: data.customer.status, currency: data.customer.currency || geo.currency };
      writeJson(KEYS.USER_SESSION, session);
      setInfiniteCookie(COOKIE_NAMES.CUSTOMER, session);
      return { ok: true, session, customer: data.customer };
    } catch {
      return registerCustomer(payload);
    }
  }

  async function loginCustomerAsync(payload) {
    try {
      const res = await fetch('/api/public/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.status === 404 && payload.provider && payload.provider !== 'email') {
        return registerCustomerAsync({ ...payload, name: payload.name || payload.email.split('@')[0], plan: 'standard' });
      }
      const data = await res.json();
      if (!res.ok || !data.ok) return { ok: false, error: data.error || 'Login failed' };
      const c = data.customer;
      const customers = getCustomers();
      if (!customers.some(x => x.email.toLowerCase() === c.email.toLowerCase())) {
        customers.unshift(c);
        writeJson(KEYS.CUSTOMERS, customers);
      }
      const session = {
        role: 'customer',
        customerId: c.id,
        name: c.name,
        company: c.company,
        email: c.email,
        plan: c.tier,
        status: c.status,
        provider: payload.provider || 'email',
        loggedInAt: new Date().toISOString()
      };
      writeJson(KEYS.USER_SESSION, session);
      setInfiniteCookie(COOKIE_NAMES.CUSTOMER, session);
      return { ok: true, session, customer: c };
    } catch {
      return loginCustomer(payload);
    }
  }

  async function fetchUserSocialAccounts(email) {
    if (!email) return null;
    try {
      const res = await fetch(`/api/user/accounts?email=${encodeURIComponent(email)}`, {
        credentials: 'same-origin'
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data.accounts) ? data.accounts : null;
    } catch {
      return null;
    }
  }

  async function syncUserSocialAccounts(email, accounts) {
    if (!email) return;
    try {
      await fetch('/api/user/accounts', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, accounts })
      });
    } catch { /* offline fallback */ }
  }

  // Real OAuth: the browser is sent to the provider; the server finishes the flow and sets the
  // HttpOnly session cookie, then returns to landing.html?oauth=success.
  function startOAuth(provider, plan = 'standard') {
    const key = String(provider || '').toLowerCase();
    if (key !== 'google' && key !== 'microsoft') return;
    const qs = new URLSearchParams({ plan: String(plan || 'standard') });
    window.location.href = `/api/auth/${key}/start?${qs}`;
  }

  async function getEnabledOAuthProviders() {
    try {
      const res = await fetch('/api/auth/providers', { cache: 'no-store' });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.providers) ? data.providers : [];
    } catch {
      return [];
    }
  }

  // Builds the UI session from the server's view of the HttpOnly session cookie.
  async function hydrateSessionFromServer() {
    try {
      const res = await fetch('/api/public/me', { credentials: 'same-origin', cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.customer) return { ok: false, error: data.error || 'Sign-in could not be completed.' };
      const c = data.customer;
      const customers = getCustomers();
      if (!customers.some(x => String(x.email).toLowerCase() === String(c.email).toLowerCase())) {
        customers.unshift(c);
        writeJson(KEYS.CUSTOMERS, customers);
      }
      const session = {
        role: 'customer',
        customerId: c.id,
        name: c.name,
        company: c.company,
        email: c.email,
        plan: c.tier,
        status: c.status,
        provider: c.provider || 'email',
        loggedInAt: new Date().toISOString()
      };
      writeJson(KEYS.USER_SESSION, session);
      setInfiniteCookie(COOKIE_NAMES.CUSTOMER, session);
      return { ok: true, session, customer: c };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  }

  window.SocialPulseAuth = {
    startOAuth,
    getEnabledOAuthProviders,
    hydrateSessionFromServer,
    KEYS,
    SUPER_ADMIN_ACCOUNT,
    registerCustomer,
    registerCustomerAsync,
    loginCustomer,
    loginCustomerAsync,
    getCustomerSession,
    logoutCustomer,
    upgradeCustomerPlan,
    syncTiersFromServer,
    fetchUserSocialAccounts,
    syncUserSocialAccounts,
    getTiers,
    getTierInfo,
    detectGeoCurrency,
    getGeoInfo,
    getActiveCurrency,
    formatTierPrice,
    loginSuperAdmin,
    loginSuperAdminAsync,
    getAdminSession,
    logoutSuperAdmin
  };
})();
