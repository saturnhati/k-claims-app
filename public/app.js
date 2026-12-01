const state = {
  claims: [],
  trash: [],
  groups: [],
  goms: [],
  releases: [],
  user: null,
  currentView: 'dashboard',
  claimsLoaded: false,
  filters: {
    search: '',
    category: '',
    group: '',
    comeback: '',
    gom: '',
    store: '',
    status: '',
    member: '',
    period: '',
    due: false,
  },
  sort: { key: 'status', dir: 1 },
  filtersOpen: false,
  editing: null,
  view: 'table',
  formMode: 'new',
  formImages: [],
  claimDraft: null,
  collectionDrafts: { albums: null, photocards: null },
  modalHistory: false,
  ignorePop: false,
  dashYear: 'all',
  dashMonth: '',
  modalTitleKey: null,
  collectionTab: 'albums',
  albums: [],
  photocards: [],
  collectionLoaded: false,
  collectionFiltersOpen: false,
  collectionFilters: {
    search: '',
    artist: '',
    group: '',
    member: '',
    shop: '',
    eventVenueShop: '',
    merchType: '',
    release: '',
    type: '',
    status: '',
  },
  collectionEditing: null,
  collectionType: 'albums',
  collectionFormImages: [],
  collectionSelectMode: false,
  collectionSelected: new Set(),
  catalog: {
    tab: 'groups',
    search: '',
    sort: { key: '', dir: 1 },
    editing: null,
    pendingGroup: '',
  },
};

const KC_DEMO_MODE =
  new URLSearchParams(location.search).get('demo') === '1';
const KC_PUBLIC_MODE =
  !KC_DEMO_MODE &&
  (location.hostname === 'app.kclaims.saturnhati.com' ||
    new URLSearchParams(location.search).get('public') === '1');
const KC_PUBLIC_CONFIG_KEY = 'kc-public-config';
const NEWS_SEEN_KEY = 'kc-news-seen';
const SETUP_DRAFT_KEY = 'kc-setup-draft';
const PREFERENCES_KEY = 'kc-preferences';
const CLAIMS_VIEW_KEY = 'kc-claims-view';
const ICON_COLOR_KEY = 'kc-icon-color';
const ICON_COLORS = ['green', 'pink', 'blue', 'purple', 'graphite', 'cream'];
const LIGHT_THEMES = ['sunrise', 'paper', 'sakura', 'mint', 'lilac', 'cherrynoir', 'emeraldvoid'];

const CLAIMS_VIEWS = new Set(['dashboard', 'stats', 'trash']);
const SETTINGS_VIEWS = new Set(['settings', 'catalogs']);
const SETTINGS_TAB_BY_VIEW = { settings: 'profile', catalogs: 'catalogs' };
const VIEW_ROUTES = {
  dashboard: '#/claims',
  stats: '#/stats',
  trash: '#/trash',
  collection: '#/collection',
  settings: '#/settings',
  catalogs: '#/settings/catalogs',
  help: '#/help',
};

function preferredClaimsView() {
  try {
    const saved = localStorage.getItem(CLAIMS_VIEW_KEY);
    if (['table', 'grouped', 'cards'].includes(saved)) return saved;
  } catch {}
  return window.matchMedia('(max-width: 640px)').matches ? 'cards' : 'table';
}

function readPreferences() {
  try {
    const value = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || 'null');
    const mode = ['claims', 'collection', 'both'].includes(value?.mode) ? value.mode : 'both';
    const home = ['claims', 'collection'].includes(value?.home) ? value.home : 'claims';
    return { mode, home };
  } catch {
    return { mode: 'both', home: 'claims' };
  }
}

function userPreferences() {
  return readPreferences();
}

function isViewEnabled(view) {
  const { mode } = userPreferences();
  if (view === 'collection') return mode !== 'claims';
  if (CLAIMS_VIEWS.has(view)) return mode !== 'collection';
  return true;
}

function homeView() {
  const { mode, home } = userPreferences();
  if (mode === 'collection') return 'collection';
  if (mode === 'claims') return 'dashboard';
  return home === 'collection' ? 'collection' : 'dashboard';
}

function viewFromLocation() {
  const params = new URLSearchParams(location.search);
  if (params.get('view') === 'catalogs') return 'catalogs';
  const hash = location.hash.replace(/^#\/?/, '');
  if (hash === 'claims') return 'dashboard';
  if (hash === 'stats') return 'stats';
  if (hash === 'trash') return 'trash';
  if (hash === 'collection') return 'collection';
  if (hash === 'settings') return 'settings';
  if (hash === 'settings/catalogs') return 'catalogs';
  if (hash === 'help') return 'help';
  return null;
}

function setViewRoute(view, { replace = false } = {}) {
  const route = VIEW_ROUTES[view];
  if (!route || location.hash === route) return;
  try {
    if (replace) history.replaceState(null, '', route);
    else history.pushState(null, '', route);
  } catch {}
}

function currentWorkspace() {
  if (CLAIMS_VIEWS.has(state.currentView)) return 'claims';
  if (state.currentView === 'collection') return 'collection';
  return '';
}

function availableNewKinds() {
  const { mode } = userPreferences();
  if (mode === 'claims') return ['claim'];
  if (mode === 'collection') return ['album', 'photocard'];
  const workspace = currentWorkspace();
  if (workspace === 'claims') return ['claim'];
  if (workspace === 'collection') return ['album', 'photocard'];
  return ['claim', 'album', 'photocard'];
}

function currentIconColor() {
  try {
    const color = localStorage.getItem(ICON_COLOR_KEY);
    if (ICON_COLORS.includes(color)) return color;
  } catch {}
  return 'green';
}

function renderIconColorOptions() {
  const current = currentIconColor();
  document.querySelectorAll('#icon-color-options [data-icon-color]').forEach((button) => {
    button.classList.toggle('on', button.dataset.iconColor === current);
  });
}

function applyIconColor(color, { persist = true } = {}) {
  const value = ICON_COLORS.includes(color) ? color : 'green';
  if (persist) {
    try { localStorage.setItem(ICON_COLOR_KEY, value); } catch {}
  }
  const manifest = document.getElementById('manifest-link');
  if (manifest) manifest.href = `/manifest-${value}.webmanifest?v=3`;
  const apple = document.getElementById('apple-touch-icon');
  if (apple) apple.href = `/icons/apple-touch-icon-${value}.png?v=3`;
  for (const size of [16, 32, 64]) {
    const icon = document.getElementById(`favicon-${size}`);
    if (icon) icon.href = `/icons/favicon-${size}-${value}.png?v=3`;
  }
  renderIconColorOptions();
}

const ANALYTICS_ENABLED =
  !KC_DEMO_MODE && location.hostname === 'app.kclaims.saturnhati.com';
const ANALYTICS_QUEUE = [];
const ANALYTICS_LAST_VISIT_KEY = 'kc-analytics-last-visit';
const ANALYTICS_SESSION_ACTIVE_KEY = 'kc-analytics-active';
const ANALYTICS_SESSION_ENGAGED_KEY = 'kc-analytics-engaged';
const ANALYTICS_SESSION_NEWS_KEY = 'kc-analytics-news';
let analyticsEngagedStarted = false;

function trackEvent(name, title) {
  if (!ANALYTICS_ENABLED) return;
  const payload = { path: `event/${name}`, title: title || name, event: true };
  if (window.goatcounter && typeof window.goatcounter.count === 'function') {
    window.goatcounter.count(payload);
  } else {
    ANALYTICS_QUEUE.push(payload);
  }
}

function flushAnalyticsQueue() {
  if (!window.goatcounter || typeof window.goatcounter.count !== 'function') return;
  for (const payload of ANALYTICS_QUEUE.splice(0)) {
    window.goatcounter.count(payload);
  }
}

function analyticsOnce(sessionKey, name, title) {
  try {
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, '1');
  } catch {}
  trackEvent(name, title);
}

function markAnalyticsActive() {
  analyticsOnce(ANALYTICS_SESSION_ACTIVE_KEY, 'active', 'Active session');
}

function trackAnalyticsReturning() {
  if (!ANALYTICS_ENABLED) return;
  try {
    const last = Number(localStorage.getItem(ANALYTICS_LAST_VISIT_KEY) || 0);
    const now = Date.now();
    if (last && now - last >= 24 * 60 * 60 * 1000) {
      trackEvent('returning', 'Returning visitor');
    }
    localStorage.setItem(ANALYTICS_LAST_VISIT_KEY, String(now));
  } catch {}
}

function trackAnalyticsEngaged() {
  if (!ANALYTICS_ENABLED || analyticsEngagedStarted) return;
  analyticsEngagedStarted = true;
  try {
    if (sessionStorage.getItem(ANALYTICS_SESSION_ENGAGED_KEY)) return;
  } catch {}
  let interacted = false;
  const mark = () => { interacted = true; };
  window.addEventListener('scroll', mark, { once: true, passive: true });
  window.addEventListener('pointerdown', mark, { once: true });
  window.addEventListener('keydown', mark, { once: true });
  setTimeout(() => {
    if (!interacted) return;
    try {
      sessionStorage.setItem(ANALYTICS_SESSION_ENGAGED_KEY, '1');
    } catch {}
    trackEvent('engaged', 'Engaged 30s');
  }, 30000);
}

function trackAnalyticsNews() {
  analyticsOnce(ANALYTICS_SESSION_NEWS_KEY, 'news-open', 'News opened');
}

loadAnalytics();

let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  const button = document.getElementById('btn-install');
  if (button) button.hidden = false;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  const button = document.getElementById('btn-install');
  if (button) button.hidden = true;
  trackEvent('pwa-install', 'PWA installed');
});

const DEFAULT_CURRENCY = 'EUR';
const CURRENCY_ORDER = ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'JPY'];
const CURRENCY_SYMBOLS = { EUR: '€', USD: '$', GBP: '£', CAD: 'C$', AUD: 'A$', JPY: '¥' };
const moneyCache = new Map();

function localeTag() {
  return currentLang === 'en' ? 'en-IE' : 'it-IT';
}

function sortLocale() {
  return currentLang === 'en' ? 'en' : 'it';
}

function monthNames() {
  return currentLang === 'en'
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    : ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
}

function moneyFor(currency) {
  const code = currency || DEFAULT_CURRENCY;
  const key = `${localeTag()}:${code}`;
  if (!moneyCache.has(key)) {
    try {
      moneyCache.set(key, new Intl.NumberFormat(localeTag(), { style: 'currency', currency: code }));
    } catch {
      moneyCache.set(key, new Intl.NumberFormat(localeTag(), { style: 'currency', currency: DEFAULT_CURRENCY }));
    }
  }
  return moneyCache.get(key);
}

function refreshMoney() {
  moneyCache.clear();
}

function isArchivedGroup(items) {
  return items.every((c) => ARCHIVED.has(c.status));
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtMoney(n, currency) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '';
  return moneyFor(currency).format(Number(n));
}

function claimCurrency(claim) {
  return claim?.currency || DEFAULT_CURRENCY;
}

function currencySymbol(currency) {
  return CURRENCY_SYMBOLS[currency] || currency || CURRENCY_SYMBOLS[DEFAULT_CURRENCY];
}

function currencyOptions() {
  const seen = new Set(CURRENCY_ORDER);
  for (const claim of state.claims) {
    if (claim.currency) seen.add(claim.currency);
  }
  return [...seen].sort((a, b) => {
    const ia = CURRENCY_ORDER.indexOf(a);
    const ib = CURRENCY_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });
}

function addMoney(map, currency, amount) {
  const value = num(amount);
  if (!value) return map;
  const code = currency || DEFAULT_CURRENCY;
  map[code] = (map[code] || 0) + value;
  return map;
}

function moneyEntries(map) {
  return Object.entries(map || {})
    .filter(([, value]) => value)
    .sort((a, b) => {
      const ia = CURRENCY_ORDER.indexOf(a[0]);
      const ib = CURRENCY_ORDER.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a[0].localeCompare(b[0]);
    });
}

function moneySum(map) {
  return moneyEntries(map).reduce((sum, [, value]) => sum + value, 0);
}

function addMoneyMaps(target, source) {
  for (const [code, value] of moneyEntries(source)) {
    target[code] = (target[code] || 0) + value;
  }
  return target;
}

function sumMoneyMaps(maps) {
  const out = {};
  for (const map of maps) addMoneyMaps(out, map);
  return out;
}

function scaleMoney(map, factor) {
  const out = {};
  for (const [code, value] of moneyEntries(map)) out[code] = value * factor;
  return out;
}

function fmtMoneyMap(map) {
  return moneyEntries(map).map(([code, value]) => fmtMoney(value, code)).join(' · ');
}

function claimCount(n) {
  return t(n === 1 ? 'count.claim' : 'count.claims', { n });
}

function fmtDate(d) {
  if (!d) return '';
  const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return d;
  const day = Number(m[3]);
  const month = monthNames()[Number(m[2]) - 1];
  const year = m[1];
  if (!month) return d;
  return currentLang === 'en' ? `${month} ${day}, ${year}` : `${day} ${month} ${year}`;
}

function num(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : null;
}

function fmtRound(value) {
  if (value === null || value === undefined || value === '') return '';
  const round = Number(value);
  return Number.isFinite(round) ? round.toFixed(1) : '';
}

function claimTotal(c) {
  return ['init', 'ems', 'customs', 'doms'].reduce((sum, k) => {
    const a = num(c.payments?.[k]?.amount);
    return a ? sum + a : sum;
  }, 0);
}

function hasDue(c) {
  return ['init', 'ems', 'customs', 'doms'].some((k) => {
    const p = c.payments?.[k];
    return num(p?.amount) && !p?.date;
  });
}

function statusClass(s) {
  if (!s) return 'st-muted';
  if (DONE.has(s)) return 'st-done';
  if (CANCELLED.has(s)) return 'st-bad';
  if (/claimed/i.test(s)) return 'st-claim';
  return 'st-progress';
}

function catClass(c) {
  return 'cat-' + (c || 'merch').toLowerCase();
}

function catLabel(c) {
  if (!c) return '';
  const key = 'cat.' + c;
  const translated = t(key);
  return translated === key ? (CAT_LABEL[c] || c) : translated;
}

function gomLink(gom) {
  if (!gom) return '';
  if (gom.toLowerCase() === 'missing') return esc(gom);
  const handle = gom.replace(/^@/, '');
  return `<a class="gom-link" href="https://www.instagram.com/${encodeURIComponent(handle)}" target="_blank" rel="noopener">${esc(gom)}</a>`;
}

// ---------------- Toast ----------------

function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast' + (type === 'error' ? ' toast-error' : '');
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  const remove = () => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  };
  toast.addEventListener('click', remove);
  setTimeout(remove, 3200);
}

function confirmDialog(message, opts = {}) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
      <div class="confirm-card">
        <p class="confirm-message">${esc(message)}</p>
        <div class="confirm-actions">
          <button class="btn btn-ghost" data-act="cancel">${esc(t('confirm.cancel'))}</button>
          <button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" data-act="ok">${esc(opts.okText || t('confirm.ok'))}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('show'));
    const close = (val) => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 200);
      resolve(val);
    };
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close(false);
    });
    overlay.querySelector('[data-act="cancel"]').addEventListener('click', () => close(false));
    overlay.querySelector('[data-act="ok"]').addEventListener('click', () => close(true));
  });
}

// ---------------- API ----------------

function showAppLoader(textKey = 'common.loading') {
  const loader = document.getElementById('app-loader');
  const text = document.getElementById('app-loader-text');
  if (text) text.textContent = t(textKey);
  if (loader) loader.hidden = false;
}

function hideAppLoader() {
  const loader = document.getElementById('app-loader');
  if (loader) loader.hidden = true;
}

function loaderHtml(textKey = 'common.loading') {
  return `<div class="inline-loader"><span class="spinner" aria-hidden="true"></span><span>${esc(t(textKey))}</span></div>`;
}

async function api(path, opts) {
  if (KC_DEMO_MODE) {
    if (!window.KCDemo) throw new Error('Demo non caricata.');
    return await window.KCDemo.request(path, opts || {});
  }
  if (KC_PUBLIC_MODE) {
    if (!window.KCData) throw new Error('Client Notion non caricato.');
    return await window.KCData.request(path, opts || {});
  }
  const res = await fetch(path, opts);
  if (res.status === 401) {
    clearUserData();
    showAuth();
    throw new Error(t('toast.sessionExpired'));
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || t('api.error', { n: res.status }));
  return data;
}

async function loadClaims() {
  const data = await api('/api/claims?includeTrash=1');
  state.claims = data.claims;
  state.trash = data.trash || [];
  state.claimsLoaded = true;
}

async function loadCatalogs() {
  const data = await api('/api/catalogs');
  state.groups = data.groups;
  state.goms = data.goms;
  state.releases = data.releases;
}

async function loadAll() {
  await Promise.all([loadClaims(), loadCatalogs()]);
}

function groupByName(name) {
  return state.groups.find((g) => g.name === name);
}
function releaseDateForComeback(name, group) {
  const scoped = group
    ? state.releases.find((release) => release.name === name && release.group === group)
    : null;
  const release = scoped || state.releases.find((item) => item.name === name);
  return String(release?.date || "");
}
function sortComebacksByReleaseDate(names, group) {
  return [...names].sort((a, b) => {
    const aDate = releaseDateForComeback(a, group);
    const bDate = releaseDateForComeback(b, group);
    if (aDate !== bDate) {
      if (!aDate) return 1;
      if (!bDate) return -1;
      return bDate.localeCompare(aDate);
    }
    return a.localeCompare(b, sortLocale());
  });
}
function groupMembers(name) {
  const g = groupByName(name);
  return (g && g.members) || [];
}
function groupComebacks(name) {
  const g = groupByName(name);
  return sortComebacksByReleaseDate((g && g.comebacks) || [], name);
}
function groupCollator() {
  return new Intl.Collator(sortLocale(), { sensitivity: 'base', numeric: true });
}

function sortGroupNames(names) {
  const collator = groupCollator();
  return [...names].sort((a, b) => collator.compare(a, b));
}

function followedGroupNames() {
  return sortGroupNames(
    state.groups.filter((g) => g.followed).map((g) => g.name),
  );
}

function claimGroupNames() {
  const names = new Map();
  for (const claim of state.claims) {
    if (CANCELLED.has(claim.status)) continue;
    const raw = String(claim.group || "").trim();
    if (!raw) continue;
    const key = raw.toLowerCase();
    if (!names.has(key)) names.set(key, raw);
  }
  return sortGroupNames([...names.values()]);
}

// ---------------- Auth ----------------

function showAuth() {
  document.getElementById('app').hidden = true;
  document.getElementById('public-setup').hidden = true;
  document.getElementById('auth-screen').hidden = false;
}

function showApp(user) {
  state.user = user;
  document.getElementById('auth-screen').hidden = true;
  document.getElementById('public-setup').hidden = true;
  document.getElementById('app').hidden = false;
  applyFeatureVisibility();
  renderModeOptions();
}

function setupDraftFields() {
  return ['setup-name', 'setup-token', 'setup-page'];
}

function saveSetupDraft() {
  try {
    const draft = {};
    for (const id of setupDraftFields()) {
      const input = document.getElementById(id);
      if (input) draft[id] = input.value;
    }
    sessionStorage.setItem(SETUP_DRAFT_KEY, JSON.stringify(draft));
  } catch {}
}

function restoreSetupDraft() {
  try {
    const raw = sessionStorage.getItem(SETUP_DRAFT_KEY);
    if (!raw) return;
    const draft = JSON.parse(raw);
    if (!draft || typeof draft !== 'object') return;
    for (const id of setupDraftFields()) {
      const input = document.getElementById(id);
      if (input && Object.prototype.hasOwnProperty.call(draft, id)) {
        input.value = String(draft[id] ?? '');
      }
    }
  } catch {}
}

function clearSetupDraft() {
  try {
    sessionStorage.removeItem(SETUP_DRAFT_KEY);
  } catch {}
}

function showPublicSetup() {
  document.getElementById('app').hidden = true;
  document.getElementById('auth-screen').hidden = true;
  document.getElementById('public-setup').hidden = false;
  restoreSetupDraft();
}

function readPublicConfig() {
  try {
    return JSON.parse(localStorage.getItem(KC_PUBLIC_CONFIG_KEY) || 'null');
  } catch {
    return null;
  }
}

function savePublicConfig(config) {
  try {
    localStorage.setItem(KC_PUBLIC_CONFIG_KEY, JSON.stringify(config));
  } catch {}
}

function clearPublicConfig() {
  try {
    localStorage.removeItem(KC_PUBLIC_CONFIG_KEY);
  } catch {}
}

function catalogDeepLinkState() {
  const params = new URLSearchParams(location.search);
  if (params.get('view') !== 'catalogs') return null;
  return {
    tab: CATALOG_SPECS[params.get('tab')] ? params.get('tab') : 'groups',
    group: params.get('group') || '',
  };
}

async function enterPublicApp(config) {
  if (!window.KCData) throw new Error('Client Notion non caricato.');
  showAppLoader('common.loading');
  try {
    window.KCData.configure(config);
    try {
      await window.KCData.ensureSchema();
    } catch (err) {
      showToast(t('setup.schemaError'), 'error');
    }
    savePublicConfig(config);
    const deepLink = catalogDeepLinkState();
    showApp({ name: config.profileName || 'K-Claims' });
    if (deepLink) {
      state.catalog.pendingGroup = deepLink.group;
      state.catalog.tab = deepLink.tab;
      showView('catalogs');
      const area = document.getElementById('catalog-table-area');
      if (area) area.innerHTML = loaderHtml('catalogs.loading');
    }
    trackAnalyticsReturning();
    trackAnalyticsEngaged();
    await loadClaims();
    renderClaims();
    await loadCatalogs();
    renderAll();
    renderCatalogs();
    if (!applyCatalogDeepLink()) {
      const routed = viewFromLocation();
      const target = routed && isViewEnabled(routed) ? routed : homeView();
      showView(target, { updateHash: false });
      setViewRoute(target, { replace: true });
      maybeShowNews();
    }
  } finally {
    hideAppLoader();
  }
}

async function enterDemoApp() {
  if (!window.KCDemo) throw new Error('Demo non caricata.');
  showAppLoader('common.loading');
  try {
    const params = new URLSearchParams(location.search);
    const reset = params.get('reset') === '1';
    window.KCDemo.init({ reset });
    if (reset) {
      params.delete('reset');
      const search = params.toString();
      try {
        history.replaceState(
          null,
          '',
          location.pathname + (search ? `?${search}` : '') + location.hash,
        );
      } catch {}
    }
    showApp({ name: window.KCDemo.getProfileName() });
    await loadClaims();
    renderClaims();
    await loadCatalogs();
    renderAll();
    renderCatalogs();
    if (!applyCatalogDeepLink()) {
      const routed = viewFromLocation();
      const target = routed && isViewEnabled(routed) ? routed : homeView();
      showView(target, { updateHash: false });
      setViewRoute(target, { replace: true });
    }
  } finally {
    hideAppLoader();
  }
}

function loadAnalytics() {
  if (!ANALYTICS_ENABLED) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = '/stats/count.js';
  script.setAttribute('data-goatcounter', '/stats/count');
  script.onload = flushAnalyticsQueue;
  document.head.appendChild(script);
}

function newsEntries() {
  const entries = Array.isArray(window.KC_NEWS) ? window.KC_NEWS : [];
  return entries
    .filter((entry) => entry && Number.isFinite(Number(entry.version)))
    .sort((a, b) => Number(b.version) - Number(a.version));
}

function seenNewsVersion() {
  try {
    return Number(localStorage.getItem(NEWS_SEEN_KEY) || 0);
  } catch {
    return 0;
  }
}

function hasUnseenNews() {
  const seen = seenNewsVersion();
  return newsEntries().some((entry) => Number(entry.version) > seen);
}

function updateNewsDot() {
  const dot = document.getElementById('news-dot');
  if (dot) dot.hidden = !hasUnseenNews();
}

function renderInlineMarkdown(text) {
  let out = esc(text);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, url) => {
    const safe = /^(https?:\/\/|mailto:)/i.test(url) ? url : '#';
    return `<a href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  out = out.replace(/~~([^~]+)~~/g, '<s>$1</s>');
  return out;
}

function renderMarkdownBlock(block) {
  switch (block.type) {
    case 'p':
      return `<p>${block.lines.map(renderInlineMarkdown).join('<br>')}</p>`;
    case 'ul':
    case 'ol':
      return `<${block.type}>${block.items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join('')}</${block.type}>`;
    case 'h':
      return `<h${block.level}>${renderInlineMarkdown(block.text)}</h${block.level}>`;
    case 'hr':
      return '<hr>';
    case 'quote':
      return `<blockquote>${renderInlineMarkdown(block.text)}</blockquote>`;
    case 'section':
      return `<div class="news-block">
        <h4 class="news-block-title">${renderInlineMarkdown(block.title)}</h4>
        <div class="news-block-body">${block.body.map(renderMarkdownBlock).join('')}</div>
      </div>`;
    default:
      return '';
  }
}

function renderMarkdown(text) {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push({ type: 'p', lines: paragraph.slice() });
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    blocks.push({ type: list.type, items: list.items.slice() });
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'hr' });
      continue;
    }
    const sectionTitle = line.match(/^\s*\*\*([^*]+)\*\*\s*$/);
    if (sectionTitle) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'sectionTitle', text: sectionTitle[1] });
      continue;
    }
    const unordered = line.match(/^\s*[-*]\s+(.*)$/);
    if (unordered) {
      flushParagraph();
      if (!list || list.type !== 'ul') {
        flushList();
        list = { type: 'ul', items: [] };
      }
      list.items.push(unordered[1]);
      continue;
    }
    const ordered = line.match(/^\s*\d+\.\s+(.*)$/);
    if (ordered) {
      flushParagraph();
      if (!list || list.type !== 'ol') {
        flushList();
        list = { type: 'ol', items: [] };
      }
      list.items.push(ordered[1]);
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = Math.min(6, heading[1].length + 2);
      blocks.push({ type: 'h', level, text: heading[2] });
      continue;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'quote', text: quote[1] });
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }

  flushParagraph();
  flushList();

  const grouped = [];
  let current = null;
  for (const block of blocks) {
    if (block.type === 'sectionTitle') {
      current = { type: 'section', title: block.text, body: [] };
      grouped.push(current);
    } else if (current && block.type !== 'hr') {
      current.body.push(block);
    } else {
      grouped.push(block);
      if (block.type === 'hr') current = null;
    }
  }
  return grouped.map(renderMarkdownBlock).join('');
}

function newsEntriesHtml(entries) {
  const lang = currentLang === 'en' ? 'en' : 'it';
  return `<div class="news-list">${entries
    .map((entry) => {
      const body = entry.body?.[lang] || entry.body?.it || entry.body?.en || '';
      const items = entry.items?.[lang] || entry.items?.it || entry.items?.en || [];
      const intro = entry.intro?.[lang] || entry.intro?.it || entry.intro?.en || '';
      const signature = entry.signature?.[lang] || entry.signature?.it || entry.signature?.en || '';
      const date = entry.date ? fmtDate(entry.date) : '';
      const content = body
        ? `<div class="news-body">${renderMarkdown(body)}</div>`
        : `${intro ? `<p class="news-intro">${esc(intro)}</p>` : ''}<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
      return `<section class="news-entry">${
        date ? `<div class="news-date">${esc(date)}</div>` : ''
      }${content}${signature ? `<p class="news-signature">${renderInlineMarkdown(signature)}</p>` : ''}</section>`;
    })
    .join('')}</div>`;
}

function openNews(showAll = false) {
  const all = newsEntries();
  if (!all.length) return;
  const seen = seenNewsVersion();
  const entries = showAll
    ? all
    : all.filter((entry) => Number(entry.version) > seen);
  if (!entries.length) return;
  const content = document.getElementById('news-content');
  if (!content) return;
  content.innerHTML = newsEntriesHtml(entries);
  document.getElementById('news-modal').hidden = false;
  trackAnalyticsNews();
  updateNewsDot();
}

function closeNews() {
  const modal = document.getElementById('news-modal');
  if (modal) modal.hidden = true;
  const all = newsEntries();
  if (all.length) {
    const latest = Math.max(...all.map((entry) => Number(entry.version)));
    try {
      localStorage.setItem(NEWS_SEEN_KEY, String(latest));
    } catch {}
  }
  updateNewsDot();
}

function sendSupport() {
  const type = document.getElementById('support-type').value;
  const message = document.getElementById('support-message').value.trim();
  if (!message) {
    showToast(t('support.empty'), 'error');
    return;
  }
  const label = type === 'bug' ? 'Bug' : 'Suggestion';
  const subject = `[KClaims] - ${label}`;
  const body = `${message}\n\n---\n${t('support.sentFrom')}`;
  window.location.href =
    `mailto:kclaims@saturnhati.com?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;
}

function maybeShowNews() {
  if (!KC_PUBLIC_MODE) return;
  if (hasUnseenNews()) openNews(false);
  else updateNewsDot();
}

async function submitPublicSetup(event) {
  event.preventDefault();
  saveSetupDraft();
  const token = document.getElementById('setup-token').value.trim();
  const page = document.getElementById('setup-page').value.trim();
  const name = document.getElementById('setup-name').value.trim();
  const error = document.getElementById('public-setup-error');
  const button = document.getElementById('public-setup-submit');
  error.textContent = '';
  button.disabled = true;
  try {
    const config = await window.KCData.connect({ token, page, name });
    await enterPublicApp(config);
    trackEvent('setup-complete', 'Setup completed');
    clearSetupDraft();
  } catch (err) {
    error.textContent = err.message || t('auth.error');
    restoreSetupDraft();
  } finally {
    button.disabled = false;
  }
}

function applyCatalogDeepLink() {
  const deepLink = catalogDeepLinkState();
  if (!deepLink) return false;
  state.catalog.pendingGroup = deepLink.group;
  showView('catalogs');
  switchCatalogTab(deepLink.tab);
  return true;
}

function hidePublicQr() {
  const wrap = document.getElementById('public-qr-wrap');
  if (wrap) wrap.hidden = true;
  const qr = document.getElementById('public-qr');
  if (qr) qr.innerHTML = '';
}

function showPublicQr() {
  const config = readPublicConfig();
  if (!config || !window.KCData?.createSetupQr) return;
  try {
    const { svg } = window.KCData.createSetupQr(config, location.origin);
    const wrap = document.getElementById('public-qr-wrap');
    const qr = document.getElementById('public-qr');
    if (qr) qr.innerHTML = svg;
    if (wrap) wrap.hidden = false;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function setupConfigFromHash() {
  if (!location.hash.startsWith('#setup=')) return null;
  try {
    return window.KCData.decodeConfig(location.hash.slice('#setup='.length));
  } catch {
    return undefined;
  }
}

async function disconnectPublicNotion() {
  const ok = await confirmDialog(t('setup.disconnectConfirm'), {
    danger: true,
    okText: t('setup.disconnect'),
  });
  if (!ok) return;
  hidePublicQr();
  clearPublicConfig();
  clearSetupDraft();
  clearUserData();
  showPublicSetup();
}

function setAvatar(user, targetId = 'avatar-initial') {
  const el = document.getElementById(targetId);
  if (!el) return;
  if (user?.image) {
    el.innerHTML = `<img src="${esc(user.image)}" alt="" />`;
  } else {
    const name = user?.name || user?.email || '';
    const initials = name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    el.textContent = initials || '?';
  }
}

function setTheme(name) {
  document.documentElement.setAttribute('data-theme', name);
  document.documentElement.setAttribute('data-light', LIGHT_THEMES.includes(name) ? 'true' : 'false');
  try { localStorage.setItem('kc-theme', name); } catch (e) {}
  renderThemeOptions();
}

function renderThemeOptions() {
  const current = document.documentElement.getAttribute('data-theme') || 'neogreen';
  document.querySelectorAll('#theme-options .theme-opt').forEach((b) => b.classList.toggle('on', b.dataset.theme === current));
}

function renderLangOptions() {
  document.querySelectorAll('#lang-options .theme-opt').forEach((b) => b.classList.toggle('on', b.dataset.lang === currentLang));
}

function updateAuthModeText() {
  const title = document.getElementById('auth-title');
  const submit = document.getElementById('auth-submit');
  if (title) title.textContent = t('auth.login');
  if (submit) submit.textContent = t('auth.login');
}

function setModalTitle(key) {
  state.modalTitleKey = key;
  document.getElementById('modal-title').textContent = t(key);
}

function onLangChanged() {
  state.view = preferredClaimsView();
  document.documentElement.lang = currentLang;
  refreshMoney();
  applyTranslations();
  updateAuthModeText();
  renderThemeOptions();
  renderLangOptions();
  applyIconColor(currentIconColor(), { persist: false });
  const appEl = document.getElementById('app');
  if (!state.user || !appEl || appEl.hidden) return;
  if (!document.getElementById('profile-view').hidden) renderSettings();
  if (!document.getElementById('catalogs-view').hidden) renderCatalogs();
  if (!document.getElementById('trash-view').hidden) renderTrashTable();
  if (!document.getElementById('main-view').hidden) renderClaims();
  if (!document.getElementById('stats-view').hidden) renderStats();
  if (!document.getElementById('collection-view').hidden) renderCollection();
  if (!document.getElementById('modal').hidden && state.modalTitleKey) setModalTitle(state.modalTitleKey);
}

const AUTOFILL_EXTRA_ATTRS =
  'autocomplete="off" data-form-type="other" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-protonpass-ignore="true" data-dashlane-disabled-on-field="true" data-dashlane-ignore="true"';

function hardenAutofillHtml(html) {
  return String(html).replace(/<(input|textarea)\b([^>]*)>/gi, (match, tag, attrs) => {
    if (/type=["'](?:password|hidden|file|checkbox|radio|submit|button)["']/i.test(attrs)) return match;
    let extra = "";
    if (!/autocomplete=/i.test(attrs)) extra += ' autocomplete="off"';
    if (!/data-form-type=/i.test(attrs)) extra += ' data-form-type="other"';
    if (!/data-lpignore=/i.test(attrs)) extra += ' data-lpignore="true"';
    if (!/data-1p-ignore/i.test(attrs)) extra += ' data-1p-ignore="true"';
    if (!/data-bwignore/i.test(attrs)) extra += ' data-bwignore="true"';
    if (!/data-protonpass-ignore/i.test(attrs)) extra += ' data-protonpass-ignore="true"';
    if (!/data-dashlane-disabled-on-field/i.test(attrs)) extra += ' data-dashlane-disabled-on-field="true"';
    if (!/data-dashlane-ignore/i.test(attrs)) extra += ' data-dashlane-ignore="true"';
    return `<${tag}${attrs}${extra}>`;
  });
}

function suppressAutofill(root = document) {
  const markField = (field) => {
    if (field.closest("#auth-form")) return;
    if (["password", "hidden", "file", "checkbox", "radio", "submit", "button"].includes(field.type)) return;
    field.setAttribute("autocomplete", "off");
    field.setAttribute("data-lpignore", "true");
    field.setAttribute("data-1p-ignore", "true");
    field.setAttribute("data-bwignore", "true");
    field.setAttribute("data-protonpass-ignore", "true");
    field.setAttribute("data-form-type", "other");
    field.setAttribute("data-dashlane-disabled-on-field", "true");
    field.setAttribute("data-dashlane-ignore", "true");
  };
  const markForm = (form) => {
    if (form.id === "auth-form") return;
    form.setAttribute("autocomplete", "off");
  };
  if (root.matches?.("input, textarea")) markField(root);
  if (root.matches?.("form")) markForm(root);
  root.querySelectorAll?.("input, textarea").forEach(markField);
  root.querySelectorAll?.("form").forEach(markForm);
}

function watchAutofill() {
  suppressAutofill();
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === 1) suppressAutofill(node);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function closeMenus() {
  document.querySelectorAll('.dropdown').forEach((d) => { d.hidden = true; });
  document.querySelectorAll('[aria-haspopup="menu"]').forEach((button) => {
    button.setAttribute('aria-expanded', 'false');
  });
}

async function checkSession() {
  try {
    const res = await fetch('/api/auth/session');
    const data = await res.json().catch(() => ({}));
    return data.user || null;
  } catch {
    return null;
  }
}

async function submitAuth(e) {
  e.preventDefault();
  const password = document.getElementById('auth-password').value;
  const err = document.getElementById('auth-error');
  err.textContent = '';
  if (!password) {
    err.textContent = t('auth.fillAll');
    return;
  }
  const btn = document.getElementById('auth-submit');
  btn.disabled = true;
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.message || d.error || t('auth.error'));
    const user = await checkSession();
    if (user) {
      showApp(user);
      showAppLoader('common.loading');
      try {
        await loadClaims();
        renderClaims();
        await loadCatalogs();
        await ensureGroups();
        renderAll();
        renderCatalogs();
        if (!applyCatalogDeepLink()) {
          const routed = viewFromLocation();
          const target = routed && isViewEnabled(routed) ? routed : homeView();
          showView(target, { updateHash: false });
          setViewRoute(target, { replace: true });
          maybeShowNews();
        }
      } finally {
        hideAppLoader();
      }
    } else {
      showAuth();
    }
  } catch (ex) {
    err.textContent = ex.message || t('auth.error');
  } finally {
    btn.disabled = false;
  }
}

function clearUserData() {
  state.user = null;
  state.currentView = 'dashboard';
  state.claimsLoaded = false;
  state.claims = [];
  state.trash = [];
  state.groups = [];
  state.goms = [];
  state.releases = [];
  state.editing = null;
  releaseImageEntries(state.formImages);
  state.formImages = [];
  state.claimDraft = null;
  state.collectionDrafts = { albums: null, photocards: null };
  state.modalHistory = false;
  state.ignorePop = false;
  state.dashYear = 'all';
  state.dashMonth = '';
  state.albums = [];
  state.photocards = [];
  state.collectionLoaded = false;
  state.collectionFiltersOpen = false;
  state.collectionEditing = null;
  releaseImageEntries(state.collectionFormImages);
  state.collectionFormImages = [];
  state.collectionFilters = { search: '', artist: '', group: '', member: '', shop: '', eventVenueShop: '', merchType: '', release: '', type: '', status: '' };
  state.filters = { search: '', category: '', group: '', comeback: '', gom: '', store: '', status: '', member: '', period: '', due: false };
  state.catalog = { tab: 'groups', search: '', sort: { key: '', dir: 1 }, editing: null, pendingGroup: '' };
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  clearUserData();
  showAuth();
}

function showSettingsTab(tab) {
  document.querySelectorAll('#settings-page-tabs .stab').forEach((button) => {
    button.classList.toggle('on', button.dataset.settingsTab === tab);
  });
  document.querySelectorAll('[data-settings-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.settingsPanel !== tab;
  });
}

function applyFeatureVisibility() {
  const { mode } = userPreferences();
  let visibleTabs = 0;
  document.querySelectorAll('#main-tabs [data-workspace]').forEach((button) => {
    const visible =
      button.dataset.workspace === 'claims' ? mode !== 'collection' : mode !== 'claims';
    button.hidden = !visible;
    if (visible) visibleTabs += 1;
  });
  document.getElementById('main-tabs').hidden =
    SETTINGS_VIEWS.has(state.currentView) || state.currentView === 'help' || visibleTabs < 2;

  const claimsSubtabs = document.getElementById('claims-subtabs');
  if (claimsSubtabs) {
    claimsSubtabs.hidden = mode === 'collection' || currentWorkspace() !== 'claims';
  }
  const collectionSubtabs = document.getElementById('collection-subtabs');
  if (collectionSubtabs) {
    collectionSubtabs.hidden = mode === 'claims' || currentWorkspace() !== 'collection';
  }
  updateNewMenu();
}

function renderModeOptions() {
  const { mode, home } = userPreferences();
  document.querySelectorAll('#mode-options .theme-opt').forEach((button) => {
    button.classList.toggle('on', button.dataset.mode === mode);
  });
  document.querySelectorAll('#home-options .theme-opt').forEach((button) => {
    button.classList.toggle('on', button.dataset.home === home);
  });
  const homeField = document.getElementById('home-field');
  if (homeField) homeField.hidden = mode !== 'both';
  renderIconColorOptions();
}

function savePreferences(patch) {
  const next = { ...readPreferences(), ...patch };
  try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next)); } catch {}
  applyFeatureVisibility();
  renderModeOptions();
  if (!isViewEnabled(state.currentView)) {
    showView(homeView(), { replace: true });
  }
  showToast(t('toast.preferencesUpdated'));
}

function updateNewMenu() {
  const kinds = availableNewKinds();
  document.querySelectorAll('#new-menu [data-new]').forEach((button) => {
    button.hidden = !kinds.includes(button.dataset.new);
  });
  const button = document.getElementById('btn-new');
  if (button) button.hidden = kinds.length === 0;
  if (kinds.length < 2) closeMenus();
}

function openNewKind(kind) {
  if (kind === 'claim') openNew();
  else if (kind === 'album') openNewCollectionItem('albums');
  else if (kind === 'photocard') openNewCollectionItem('photocards');
}

function showView(view, opts = {}) {
  if (!isViewEnabled(view)) view = homeView();
  state.currentView = view;

  const mainView = document.getElementById('main-view');
  const collectionView = document.getElementById('collection-view');
  const statsView = document.getElementById('stats-view');
  const trashView = document.getElementById('trash-view');
  const profileView = document.getElementById('profile-view');
  const helpView = document.getElementById('help-view');
  const isSettings = SETTINGS_VIEWS.has(view);

  mainView.hidden = view !== 'dashboard';
  collectionView.hidden = view !== 'collection';
  statsView.hidden = view !== 'stats';
  trashView.hidden = view !== 'trash';
  profileView.hidden = !isSettings;
  helpView.hidden = view !== 'help';

  if (isSettings) showSettingsTab(SETTINGS_TAB_BY_VIEW[view]);

  const workspace = CLAIMS_VIEWS.has(view) ? 'claims' : view === 'collection' ? 'collection' : '';
  const workspaceSwitch = document.getElementById('main-tabs');
  if (workspace) {
    workspaceSwitch.dataset.active = workspace;
    workspaceSwitch.querySelectorAll('[data-workspace]').forEach((button) => {
      button.classList.toggle('on', button.dataset.workspace === workspace);
    });
  }
  document.querySelectorAll('#claims-subtabs [data-view]').forEach((button) => {
    button.classList.toggle('on', button.dataset.view === view);
  });
  document.getElementById('btn-settings').classList.toggle('on', isSettings);
  document.getElementById('btn-help').classList.toggle('on', view === 'help');
  applyFeatureVisibility();

  if (view === 'trash') {
    const area = document.getElementById('trash-area');
    if (area) area.innerHTML = loaderHtml('common.loading');
    loadClaims()
      .then(() => renderTrashTable())
      .catch((err) => {
        renderTrashTable();
        showToast(err.message, 'error');
      });
  }
  if (view === 'dashboard') {
    if (state.claimsLoaded) renderClaims();
    else {
      loadClaims()
        .then(() => {
          if (state.currentView === 'dashboard') renderClaims();
        })
        .catch((err) => showToast(err.message, 'error'));
    }
  }
  if (view === 'collection') {
    openCollection().catch((err) => showToast(err.message, 'error'));
  }
  if (view === 'stats') {
    if (state.claimsLoaded) renderStats();
    else {
      loadClaims()
        .then(() => {
          renderAll();
          if (state.currentView === 'stats') renderStats();
        })
        .catch((err) => showToast(err.message, 'error'));
    }
  }
  if (view === 'catalogs') renderCatalogs();
  if (view === 'settings') renderSettings();

  if (view !== 'collection') setCollectionSelectMode(false);
  if (opts.updateHash !== false) setViewRoute(view, { replace: opts.replace });
  window.scrollTo(0, 0);
  updateBackToTop();
}

function updateBackToTop() {
  const button = document.getElementById('btn-back-to-top');
  if (!button) return;
  const collectionView = document.getElementById('collection-view');
  const collectionVisible = Boolean(collectionView && !collectionView.hidden);
  button.hidden = !collectionVisible || window.scrollY < 360;
}

function openProfilePage() {
  showView('settings');
  closeMenus();
}

function openHelpPage() {
  showView('help');
  closeMenus();
}

function switchCatalogTab(tab) {
  state.catalog.tab = CATALOG_SPECS[tab] ? tab : 'groups';
  state.catalog.search = '';
  state.catalog.sort = { key: '', dir: 1 };
  const search = document.getElementById('catalog-search');
  if (search) search.value = '';
  renderCatalogs();
}

function closeProfilePage() {
  showView(homeView());
}

function appVersionValue() {
  const meta = document.querySelector('meta[name="kc-version"]');
  return String(meta?.content || '').trim() || null;
}

function renderAppVersion() {
  const el = document.getElementById('app-version');
  if (!el) return;
  const version = appVersionValue();
  const latest = newsEntries()[0];
  if (!version) {
    el.textContent = t('settings.versionUnknown');
    return;
  }
  el.textContent = t('settings.versionValue', {
    version,
    news: latest ? latest.version : '—',
    date: latest ? fmtDate(latest.date) : '—',
  });
}

function renderSettings() {
  const user = state.user;
  document.getElementById('profile-name').value = user?.name || '';
  setAvatar(user, 'profile-avatar');
  renderThemeOptions();
  renderLangOptions();
  renderModeOptions();
  updateNewsDot();
  renderAppVersion();
  const connection = document.getElementById('settings-connection');
  if (connection) connection.hidden = !KC_PUBLIC_MODE;
  if (KC_PUBLIC_MODE) {
    const config = readPublicConfig();
    const target = document.getElementById('settings-connection-target');
    if (target) target.textContent = config?.parentPageId ? t('setup.connected') : '';
  }
}

function renderCatalogs() {
  document.querySelectorAll('.catalog-tabs .stab').forEach((b) => b.classList.toggle('on', b.dataset.tab === state.catalog.tab));
  renderCatalogTable();
}

async function saveProfileName() {
  const name = document.getElementById('profile-name').value.trim();
  if (!name) {
    showToast(t('toast.nameRequired'), 'error');
    return;
  }
  try {
    const data = await api('/api/auth/update-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (KC_PUBLIC_MODE) {
      const config = window.KCData.getConfig();
      savePublicConfig(config);
      showApp({ name: data.user?.name || name });
    } else if (KC_DEMO_MODE) {
      showApp({ name: data.user?.name || name });
    } else {
      const user = await checkSession();
      if (user) showApp(user);
    }
    renderSettings();
    showToast(t('toast.nameUpdated'));
  } catch (err) {
    showToast(err.message || t('settings.updateError'), 'error');
  }
}

const CATALOG_SPECS = {
  groups: {
    addTitle: 'settings.addGroup',
    editTitle: 'settings.editGroup',
    empty: 'settings.noGroups',
    count: 'catalogs.countGroups',
    defaultKey: 'name',
    columns: [
      { key: 'name', label: 'catalogs.groupName' },
      { key: 'members', label: 'settings.members' },
      { key: 'comebacks', label: 'settings.comebacks', mobile: false },
      { key: 'followed', label: 'settings.follow', mobile: false },
    ],
  },
  releases: {
    addTitle: 'settings.addRelease',
    editTitle: 'settings.editRelease',
    empty: 'settings.noReleases',
    count: 'catalogs.countReleases',
    defaultKey: 'name',
    columns: [
      { key: 'name', label: 'catalogs.releaseName' },
      { key: 'group', label: 'form.group' },
      { key: 'date', label: 'release.date', mobile: false },
      { key: 'notes', label: 'release.notes', mobile: false },
    ],
  },
  goms: {
    addTitle: 'settings.addGom',
    editTitle: 'settings.editGom',
    empty: 'settings.noGoms',
    count: 'catalogs.countGoms',
    defaultKey: 'handle',
    columns: [
      { key: 'handle', label: 'settings.gomHandle' },
      { key: 'notes', label: 'release.notes' },
    ],
  },
};

function catalogItems() {
  return state[state.catalog.tab] || [];
}

function catalogHref(tab, group) {
  const params = new URLSearchParams({ view: 'catalogs', tab });
  if (KC_DEMO_MODE) params.set('demo', '1');
  if (KC_PUBLIC_MODE) params.set('public', '1');
  if (group) params.set('group', group);
  return `/?${params.toString()}`;
}

function catalogSortValue(item, key) {
  if (key === 'followed') return item.followed ? '1' : '0';
  if (Array.isArray(item[key])) return item[key].join(', ');
  return String(item[key] ?? '');
}

function catalogCellHtml(item, key) {
  if (key === 'followed') {
    return item.followed ? '<span class="badge st-done">✓</span>' : '';
  }
  if (key === 'handle') return gomLink(item.handle);
  if (key === 'date') return esc(fmtDate(item.date));
  return esc(catalogSortValue(item, key));
}

function visibleCatalogItems() {
  const spec = CATALOG_SPECS[state.catalog.tab];
  const query = state.catalog.search.trim().toLowerCase();
  let items = [...catalogItems()];
  if (query) {
    items = items.filter((item) =>
      spec.columns.some((col) => catalogSortValue(item, col.key).toLowerCase().includes(query)),
    );
  }
  const sortKey = state.catalog.sort.key || spec.defaultKey;
  items.sort((a, b) => {
    const va = catalogSortValue(a, sortKey);
    const vb = catalogSortValue(b, sortKey);
    return va.localeCompare(vb, sortLocale(), { numeric: true }) * state.catalog.sort.dir;
  });
  return items;
}

function renderCatalogTable() {
  const area = document.getElementById('catalog-table-area');
  if (!area) return;
  const spec = CATALOG_SPECS[state.catalog.tab];
  const items = visibleCatalogItems();

  if (!items.length) {
    area.innerHTML = `<p class="count">${esc(t(spec.empty))}</p>`;
  } else {
    const sortKey = state.catalog.sort.key || spec.defaultKey;
    const head = spec.columns
      .map((col) => {
        const arrow = sortKey === col.key ? (state.catalog.sort.dir === 1 ? ' ▲' : ' ▼') : '';
        const cls = col.mobile === false ? 'catalog-col-optional' : '';
        return `<th data-key="${esc(col.key)}" class="${cls}">${esc(t(col.label))}${arrow}</th>`;
      })
      .join('');
    const rows = items
      .map((item) => {
        const cells = spec.columns
          .map((col) => {
            const cls = col.mobile === false ? 'catalog-col-optional' : '';
            return `<td class="${cls}">${catalogCellHtml(item, col.key)}</td>`;
          })
          .join('');
        return `<tr data-id="${esc(item.id)}">${cells}</tr>`;
      })
      .join('');
    area.innerHTML = `<table class="catalog-table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;

    area.querySelectorAll('th[data-key]').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.key;
        if (state.catalog.sort.key === key) state.catalog.sort.dir *= -1;
        else state.catalog.sort = { key, dir: 1 };
        renderCatalogTable();
      });
    });
    area.querySelectorAll('tbody tr').forEach((tr) => {
      tr.addEventListener('click', (event) => {
        if (event.target.closest('a')) return;
        const item = catalogItems().find((entry) => entry.id === tr.dataset.id);
        if (item) openCatalogModal(item);
      });
    });
  }

  document.getElementById('catalog-count').textContent = t(spec.count, { n: items.length });
}

function catalogField(label, inner, span2 = false) {
  return `<div class="field ${span2 ? 'span2' : ''}"><span>${esc(label)}</span>${inner}</div>`;
}

function catalogFormHtml(type, item) {
  if (type === 'groups') {
    return catalogField(
      `${t('catalogs.groupName')} *`,
      `<input type="text" id="cat-name" value="${esc(item?.name || '')}" />`,
      true,
    ) + catalogField(
      t('settings.members'),
      `<input type="text" id="cat-members" value="${esc((item?.members || []).join(', '))}" placeholder="${esc(t('settings.membersPh'))}" />`,
      true,
    ) + catalogField(
      t('settings.comebacks'),
      `<input type="text" id="cat-comebacks" value="${esc((item?.comebacks || []).join(', '))}" placeholder="${esc(t('settings.comebacksPh'))}" />`,
      true,
    ) + `<div class="field span2"><label class="chk"><input type="checkbox" id="cat-followed" ${item ? (item.followed ? 'checked' : '') : 'checked'} /> ${esc(t('settings.follow'))}</label><p class="field-hint">${esc(t('settings.followHint'))}</p></div>`;
  }
  if (type === 'releases') {
    const defaultGroup = item?.group || state.catalog.pendingGroup || '';
    const groupField = state.groups.length
      ? catalogField(
        `${t('form.group')} *`,
        `<select id="cat-group"><option value="">—</option>${state.groups.map((g) => `<option value="${esc(g.name)}" ${g.name === defaultGroup ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`,
      )
      : catalogField(
        `${t('form.group')} *`,
        `<div class="catalog-empty"><span>${esc(t('form.noGroups'))}</span> <a href="${esc(catalogHref('groups'))}" target="_blank" rel="noopener">${esc(t('form.addHere'))}</a></div>`,
      );
    return catalogField(
      `${t('catalogs.releaseName')} *`,
      `<input type="text" id="cat-name" value="${esc(item?.name || '')}" />`,
      true,
    ) + groupField + catalogField(
      t('release.date'),
      `<input type="date" id="cat-date" value="${esc(item?.date || '')}" />`,
    ) + catalogField(
      t('release.notes'),
      `<input type="text" id="cat-notes" value="${esc(item?.notes || '')}" />`,
      true,
    );
  }
  return catalogField(
    `${t('settings.gomHandle')} *`,
    `<input type="text" id="cat-handle" value="${esc(item?.handle || '')}" />`,
    true,
  ) + catalogField(
    t('release.notes'),
    `<input type="text" id="cat-notes" value="${esc(item?.notes || '')}" />`,
    true,
  );
}

function openCatalogModal(item = null) {
  const spec = CATALOG_SPECS[state.catalog.tab];
  state.catalog.editing = item ? item.id : null;
  document.getElementById('catalog-modal-title').textContent = t(item ? spec.editTitle : spec.addTitle);
  document.getElementById('catalog-form-error').textContent = '';
  document.getElementById('catalog-delete').hidden = !item;
  document.getElementById('catalog-form-fields').innerHTML = hardenAutofillHtml(catalogFormHtml(state.catalog.tab, item));
  document.getElementById('catalog-modal').hidden = false;
}

function closeCatalogModal() {
  document.getElementById('catalog-modal').hidden = true;
  state.catalog.editing = null;
  state.catalog.pendingGroup = '';
}

async function saveCatalogItem() {
  const type = state.catalog.tab;
  const id = state.catalog.editing;
  const error = document.getElementById('catalog-form-error');
  error.textContent = '';
  const value = (elementId) => document.getElementById(elementId)?.value?.trim() || '';
  let payload;
  let url = `/api/${type}`;
  let method = 'POST';

  if (type === 'groups') {
    const name = value('cat-name');
    if (!name) {
      error.textContent = t('toast.groupNameRequiredEdit');
      return;
    }
    payload = {
      name,
      members: value('cat-members').split(',').map((s) => s.trim()).filter(Boolean),
      comebacks: value('cat-comebacks').split(',').map((s) => s.trim()).filter(Boolean),
      followed: document.getElementById('cat-followed').checked,
    };
  } else if (type === 'releases') {
    const name = value('cat-name');
    const group = value('cat-group');
    if (!name || !group) {
      error.textContent = t('toast.releaseRequired');
      return;
    }
    payload = { name, group, date: value('cat-date'), notes: value('cat-notes') };
  } else {
    const handle = value('cat-handle');
    if (!handle) {
      error.textContent = t('toast.gomHandleRequiredEdit');
      return;
    }
    payload = { handle, notes: value('cat-notes') };
  }

  if (id) {
    url += `/${id}`;
    method = 'PATCH';
  }

  try {
    await api(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    trackEvent(`catalog-${type}-${id ? 'update' : 'create'}`, `Catalog ${type} ${id ? 'updated' : 'created'}`);
    markAnalyticsActive();
    closeCatalogModal();
    await loadAll();
    renderCatalogs();
    renderAll();
    const toastKey = type === 'groups'
      ? (id ? 'toast.groupUpdated' : 'toast.groupAdded')
      : type === 'releases'
        ? (id ? 'toast.releaseUpdated' : 'toast.releaseAdded')
        : (id ? 'toast.gomUpdated' : 'toast.gomAdded');
    showToast(t(toastKey));
  } catch (err) {
    error.textContent = err.message;
  }
}

async function deleteCatalogItem() {
  const type = state.catalog.tab;
  const id = state.catalog.editing;
  if (!id) return;
  const item = catalogItems().find((entry) => entry.id === id);
  const message = type === 'groups'
    ? t('confirm.deleteGroup', { name: item?.name || t('confirm.thisGroup') })
    : type === 'releases'
      ? t('confirm.deleteRelease', { name: item?.name || t('confirm.thisRelease') })
      : t('confirm.deleteGom', { handle: item?.handle || t('confirm.thisGom') });
  const ok = await confirmDialog(message, { danger: true, okText: t('settings.delete') });
  if (!ok) return;
  try {
    await api(`/api/${type}/${id}`, { method: 'DELETE' });
    trackEvent(`catalog-${type}-delete`, `Catalog ${type} deleted`);
    markAnalyticsActive();
    closeCatalogModal();
    await loadAll();
    renderCatalogs();
    renderAll();
    const toastKey = type === 'groups'
      ? 'toast.groupDeleted'
      : type === 'releases'
        ? 'toast.releaseDeleted'
        : 'toast.gomDeleted';
    showToast(t(toastKey));
  } catch (err) {
    document.getElementById('catalog-form-error').textContent = err.message;
  }
}

async function ensureGroups() {
  if (KC_PUBLIC_MODE) return;
  if (state.groups.length) return;
  const groups = Object.keys(GROUP_MEMBERS).map((name) => ({
    name,
    members: GROUP_MEMBERS[name],
    comebacks: GROUP_COMEBACKS[name] || [],
    followed: true,
  }));
  await api('/api/groups/seed', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ groups }) });
  await loadAll();
}

// ---------------- Collezione ----------------

function normalizePhotocardType(type) {
  if (type === "POB" || type === "Lucky Draw") return "POB/LD";
  if (type === "Event") return "Broadcast/Event";
  return type || "Album";
}

const PHOTOCARD_TYPES = ["Album", "POB/LD", "Merch", "Broadcast/Event"];

function distinctCollectionValues(items, key) {
  const set = new Set();
  for (const item of items) {
    const value = item[key];
    if (Array.isArray(value)) value.forEach((v) => v && set.add(v));
    else if (value) set.add(value);
  }
  return [...set].sort((a, b) => a.localeCompare(b, sortLocale()));
}

function collectionTags() {
  const set = new Set();
  for (const item of [...state.albums, ...state.photocards]) {
    for (const tag of item.hashtags || []) set.add(tag);
  }
  return [...set].sort((a, b) => a.localeCompare(b, sortLocale()));
}

function releaseNameById(id) {
  return state.releases.find((release) => release.id === id)?.name || "";
}

function parseTags(value) {
  return String(value || "")
    .split(",")
    .map((tag) => tag.trim().replace(/^#/, "").trim())
    .filter(Boolean);
}

async function loadCollection() {
  const [albums, photocards] = await Promise.all([
    api("/api/albums"),
    api("/api/photocards"),
  ]);
  state.albums = albums.albums || [];
  state.photocards = photocards.photocards || [];
  state.collectionLoaded = true;
}

async function openCollection() {
  if (!state.collectionLoaded) {
    const grid = document.getElementById('collection-grid');
    if (grid) grid.innerHTML = loaderHtml('common.loading');
    await loadCollection();
  }
  renderCollection();
}

function collectionActiveFilterCount() {
  const filters = state.collectionFilters;
  return [
    "artist",
    "member",
    "shop",
    "eventVenueShop",
    "merchType",
    "release",
    "type",
    "status",
  ].filter((key) => filters[key]).length;
}

function updateCollectionFilterUI() {
  const count = collectionActiveFilterCount();
  const badge = document.getElementById("collection-filter-badge");
  if (badge) {
    badge.hidden = count === 0;
    badge.textContent = String(count);
  }
  const panel = document.getElementById("collection-filter-panel");
  if (panel) panel.hidden = !state.collectionFiltersOpen;
  const toggle = document.getElementById("btn-collection-filters");
  if (toggle) {
    toggle.classList.toggle("on", state.collectionFiltersOpen);
    toggle.setAttribute("aria-expanded", String(state.collectionFiltersOpen));
  }
}

function toggleCollectionFilters() {
  state.collectionFiltersOpen = !state.collectionFiltersOpen;
  updateCollectionFilterUI();
}

function resetCollectionFilters() {
  state.collectionFilters = {
    search: state.collectionFilters.search,
    artist: "",
    group: state.collectionFilters.group || "",
    member: "",
    shop: "",
    eventVenueShop: "",
    merchType: "",
    release: "",
    type: "",
    status: "",
  };
  renderCollection();
}

function compareReleasesByDateDesc(a, b) {
  const aDate = String(a.date || "");
  const bDate = String(b.date || "");
  if (aDate !== bDate) {
    if (!aDate) return 1;
    if (!bDate) return -1;
    return bDate.localeCompare(aDate);
  }
  return String(a.name || "").localeCompare(String(b.name || ""), sortLocale());
}

function releaseFilterOptions() {
  const group = state.collectionFilters.group;
  return state.releases
    .filter(
      (release) =>
        !group || String(release.group || "").toLowerCase() === group.toLowerCase(),
    )
    .sort(compareReleasesByDateDesc)
    .map((release) => ({
      value: release.id,
      label: release.group ? `${release.name} · ${release.group}` : release.name,
    }));
}

function filterOption(entry) {
  return {
    value: String(entry && typeof entry === "object" ? entry.value : entry),
    label: String(entry && typeof entry === "object" ? entry.label ?? entry.value : entry),
  };
}

function renderFilterSelect(def) {
  const seen = new Set();
  const entries = [];
  for (const raw of def.values) {
    const entry = filterOption(raw);
    if (!entry.value || seen.has(entry.value)) continue;
    seen.add(entry.value);
    entries.push(entry);
  }
  const blankLabel = def.blankLabel || `${def.label}…`;
  return `<select class="select" id="collection-filter-${def.key}">
    <option value="">${esc(blankLabel)}</option>
    ${entries
      .map(
        (entry) =>
          `<option value="${esc(entry.value)}" ${
            state.collectionFilters[def.key] === entry.value ? "selected" : ""
          }>${esc(entry.label)}</option>`,
      )
      .join("")}
  </select>`;
}

function collectionGroupNames() {
  const values = state.collectionTab === "albums"
    ? state.albums.map((album) => album.artist)
    : state.photocards.map((photocard) => photocard.group);
  const names = new Map();
  for (const value of values) {
    const raw = String(value || "").trim();
    if (!raw) continue;
    const canonical =
      state.groups.find(
        (group) => group.name.toLowerCase() === raw.toLowerCase(),
      )?.name || raw;
    if (!names.has(canonical.toLowerCase())) {
      names.set(canonical.toLowerCase(), canonical);
    }
  }
  return sortGroupNames([...names.values()]);
}

function renderCollectionGroupTabs() {
  const container = document.getElementById("collection-group-tabs");
  if (!container) return;
  const groups = collectionGroupNames();
  if (!groups.length) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }
  container.hidden = false;
  const current = state.collectionFilters.group;
  if (
    current &&
    !groups.some((group) => group.toLowerCase() === current.toLowerCase())
  ) {
    state.collectionFilters.group = "";
  }
  const active = state.collectionFilters.group;
  container.innerHTML = [
    `<button class="gtab${active ? "" : " on"}" data-g="">${esc(t("table.all"))}</button>`,
    ...groups.map(
      (group) =>
        `<button class="gtab${
          active.toLowerCase() === group.toLowerCase() ? " on" : ""
        }" data-g="${esc(group)}">${esc(group)}</button>`,
    ),
  ].join("");
  container.querySelectorAll(".gtab").forEach((button) => {
    button.addEventListener("click", () => {
      state.collectionFilters.group = button.dataset.g || "";
      state.collectionFilters.member = "";
      const release = state.releases.find(
        (item) => item.id === state.collectionFilters.release,
      );
      if (
        release &&
        state.collectionFilters.group &&
        String(release.group || "").toLowerCase() !==
          state.collectionFilters.group.toLowerCase()
      ) {
        state.collectionFilters.release = "";
      }
      renderCollection();
    });
  });
}

function renderCollectionFilters() {
  const container = document.getElementById("collection-filters");
  if (!container) return;

  const statusDef = {
    key: "status",
    label: t("collection.status"),
    blankLabel: t("collection.statusAll"),
    values: [
      { value: "owned", label: t("collection.statusOwned") },
      { value: "iso", label: t("collection.statusIso") },
      { value: "wtt", label: t("collection.statusWtt") },
      { value: "wts", label: t("collection.statusWts") },
      { value: "otw", label: t("collection.statusOtw") },
    ],
  };

  let row1;
  let row2;
  if (state.collectionTab === "albums") {
    row1 = [
      {
        key: "artist",
        label: t("collection.artist"),
        values: [
          ...new Set([
            ...distinctCollectionValues(state.albums, "artist"),
            ...state.groups.map((group) => group.name),
          ]),
        ].sort((a, b) => a.localeCompare(b, sortLocale())),
      },
      {
        key: "type",
        label: t("collection.type"),
        values: ["Album", "Merch"],
      },
    ];
    row2 = [statusDef];
  } else {
    row1 = [
      {
        key: "type",
        label: t("collection.type"),
        values: PHOTOCARD_TYPES,
      },
      {
        key: "member",
        label: t("collection.members"),
        values: state.collectionFilters.group
          ? collectionMemberOptions(state.collectionFilters.group)
          : distinctCollectionValues(state.photocards, "members"),
      },
      {
        key: "release",
        label: t("collection.release"),
        values: releaseFilterOptions(),
      },
    ];
    row2 = [
      {
        key: "shop",
        label: t("collection.shop"),
        values: distinctCollectionValues(state.photocards, "shop"),
      },
      {
        key: "eventVenueShop",
        label: t("collection.eventVenueShop"),
        values: distinctCollectionValues(state.photocards, "eventVenueShop"),
      },
      {
        key: "merchType",
        label: t("collection.merchType"),
        values: distinctCollectionValues(state.photocards, "merchType"),
      },
      statusDef,
    ];
  }

  container.innerHTML =
    `<div class="filters-row">${row1.map(renderFilterSelect).join("")}</div>` +
    `<div class="filters-row">${row2.map(renderFilterSelect).join("")}</div>`;

  for (const def of [...row1, ...row2]) {
    const select = document.getElementById(`collection-filter-${def.key}`);
    select?.addEventListener("change", (event) => {
      state.collectionFilters[def.key] = event.target.value;
      renderCollection();
    });
  }
}

function filteredAlbums() {
  const filters = state.collectionFilters;
  const search = filters.search.trim();
  return state.albums
    .filter((album) => {
      if (
        filters.group &&
        String(album.artist || "").toLowerCase() !== filters.group.toLowerCase()
      ) {
        return false;
      }
      if (filters.artist && album.artist !== filters.artist) return false;
      if (filters.type && album.type !== filters.type) return false;
      if (filters.status && filters.status !== collectionStatusValue(album)) return false;
      if (search) {
        const haystack = [
          album.name,
          album.artist,
          album.type,
          album.notes,
          ...(album.hashtags || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name, sortLocale()));
}

function releaseForPhotocard(photocard) {
  return photocard.releaseId
    ? state.releases.find((release) => release.id === photocard.releaseId) || null
    : null;
}

function memberRank(photocard) {
  const members = photocard.members || [];
  if (!members.length) return Number.MAX_SAFE_INTEGER;
  const groupKey = Object.keys(GROUP_MEMBERS).find(
    (name) => name.toLowerCase() === String(photocard.group || "").toLowerCase(),
  );
  const order = groupKey ? GROUP_MEMBERS[groupKey] : [];
  const ranks = members
    .map((member) =>
      order.findIndex((item) => item.toLowerCase() === String(member).toLowerCase()),
    )
    .filter((index) => index >= 0);
  return ranks.length ? Math.min(...ranks) : Number.MAX_SAFE_INTEGER;
}

function comparePhotocards(a, b) {
  const aRelease = releaseForPhotocard(a);
  const bRelease = releaseForPhotocard(b);
  if (aRelease && !bRelease) return -1;
  if (!aRelease && bRelease) return 1;
  if (aRelease && bRelease) {
    const aDate = String(aRelease.date || "");
    const bDate = String(bRelease.date || "");
    if (aDate !== bDate) {
      if (!aDate) return 1;
      if (!bDate) return -1;
      return bDate.localeCompare(aDate);
    }
    const aName = String(aRelease.name || "");
    const bName = String(bRelease.name || "");
    if (aName !== bName) return aName.localeCompare(bName, sortLocale());
  }
  const aRank = memberRank(a);
  const bRank = memberRank(b);
  if (aRank !== bRank) return aRank - bRank;
  return String(a.name || "").localeCompare(String(b.name || ""), sortLocale());
}

function filteredPhotocards() {
  const filters = state.collectionFilters;
  const search = filters.search.trim();
  return state.photocards
    .filter((photocard) => {
      if (filters.type && photocard.type !== filters.type) return false;
      if (
        filters.group &&
        String(photocard.group || "").toLowerCase() !== filters.group.toLowerCase()
      ) {
        return false;
      }
      if (filters.member && !(photocard.members || []).includes(filters.member)) return false;
      if (filters.shop && photocard.shop !== filters.shop) return false;
      if (filters.eventVenueShop && photocard.eventVenueShop !== filters.eventVenueShop) {
        return false;
      }
      if (filters.merchType && photocard.merchType !== filters.merchType) return false;
      if (filters.release && photocard.releaseId !== filters.release) return false;
      if (filters.status && filters.status !== collectionStatusValue(photocard)) return false;
      if (search) {
        const haystack = [
          photocard.name,
          photocard.group,
          photocard.shop,
          photocard.eventVenueShop,
          photocard.merchType,
          releaseNameById(photocard.releaseId),
          photocard.notes,
          ...(photocard.members || []),
          ...(photocard.hashtags || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    })
    .sort(comparePhotocards);
}

function collectionImage(item, name) {
  const images = item.images || [];
  return (images[0]
    ? `<img src="${esc(images[0])}" alt="${esc(name)}" loading="lazy" crossorigin="anonymous" />`
    : `<div class="claim-card-empty"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg></div>`) +
    imageCountBadge(images);
}

function collectionTagsHtml(tags) {
  if (!tags || !tags.length) return "";
  return `<div class="collection-tags">${tags
    .map((tag) => `<span class="tag-chip">#${esc(tag)}</span>`)
    .join("")}</div>`;
}

function collectionStatusValue(item) {
  if (item?.wtt) return "wtt";
  if (item?.wts) return "wts";
  if (item?.iso) return "iso";
  if (item?.otw) return "otw";
  return "owned";
}

function collectionStatusBadge(item) {
  const status = collectionStatusValue(item);
  if (status === "owned") return "";
  const config = {
    iso: ["st-claim", "collection.iso"],
    wtt: ["st-friend", "collection.wtt"],
    wts: ["st-wts", "collection.wts"],
    otw: ["st-progress", "collection.otw"],
  }[status];
  return `<span class="badge ${config[0]}">${esc(t(config[1]))}</span>`;
}

function collectionStatusClass(item) {
  const status = collectionStatusValue(item);
  return status === "owned" ? "" : `is-${status}`;
}

function albumCard(album) {
  const meta = [album.artist, album.type].filter(Boolean).join(" - ");
  const status = collectionStatusBadge(album);
  const quantity = album.quantity > 1 ? `<span class="collection-qty">×${album.quantity}</span>` : "";
  return `<article class="claim-card collection-card ${collectionStatusClass(album)}" data-id="${esc(album.id)}" data-type="albums" tabindex="0">
    <div class="claim-card-media">${collectionImage(album, album.name)}</div>
    <div class="claim-card-body">
      <div class="claim-card-title">${esc(album.name) || "—"}</div>
      ${meta ? `<div class="claim-card-meta">${esc(meta)}</div>` : ""}
      ${collectionTagsHtml(album.hashtags)}
      <div class="claim-card-foot">${status}${quantity}</div>
    </div>
  </article>`;
}

function photocardCard(photocard) {
  const canonicalGroup =
    state.groups.find(
      (group) => group.name.toLowerCase() === String(photocard.group || "").toLowerCase(),
    )?.name || photocard.group;
  const releaseName = photocard.releaseId ? releaseNameById(photocard.releaseId) : "";
  const members = (photocard.members || []).join(", ");
  const groupMember = [canonicalGroup, members].filter(Boolean).join(" - ");
  const detailLine =
    releaseName ||
    (photocard.type === "Merch"
      ? photocard.merchType
      : photocard.type === "Broadcast/Event"
        ? photocard.eventVenueShop
        : "");
  const status = collectionStatusBadge(photocard);
  const quantity = photocard.quantity > 1 ? `<span class="collection-qty">×${photocard.quantity}</span>` : "";
  return `<article class="claim-card collection-card collection-card--photocard ${collectionStatusClass(
    photocard,
  )}" data-id="${esc(photocard.id)}" data-type="photocards" tabindex="0" aria-pressed="false">
    <span class="collection-select-check" aria-hidden="true">✓</span>
    <div class="claim-card-media">${collectionImage(photocard, photocard.name)}</div>
    <div class="claim-card-body">
      <div class="claim-card-title">${esc(photocard.name) || "—"}</div>
      ${groupMember ? `<div class="claim-card-meta">${esc(groupMember)}</div>` : ""}
      ${detailLine ? `<div class="claim-card-meta">${esc(detailLine)}</div>` : ""}
      ${photocard.type ? `<div class="claim-card-meta">${esc(photocard.type)}</div>` : ""}
      ${collectionTagsHtml(photocard.hashtags)}
      <div class="claim-card-foot">${status}${quantity}</div>
    </div>
  </article>`;
}

function collectionSelectedCount() {
  return state.collectionSelected.size;
}

function updateCollectionSelectionUI() {
  const active = state.collectionSelectMode && state.collectionTab === "photocards";
  const grid = document.getElementById("collection-grid");
  if (grid) grid.classList.toggle("selecting", active);
  const collectionView = document.getElementById("collection-view");
  if (collectionView) collectionView.classList.toggle("is-selecting", active);

  const selectButton = document.getElementById("btn-collection-select");
  if (selectButton) {
    selectButton.hidden = state.collectionTab !== "photocards";
    selectButton.classList.toggle("on", active);
    selectButton.textContent = active
      ? t("collection.cancelSelect")
      : t("collection.select");
  }

  const dock = document.getElementById("collection-select-dock");
  if (dock) dock.hidden = !active;

  const count = collectionSelectedCount();
  const countEl = document.getElementById("collection-select-count");
  if (countEl) {
    countEl.textContent =
      count === 1
        ? t("collection.templateSelectedOne")
        : t("collection.templateSelected", { n: count });
  }

  const createButton = document.getElementById("btn-collection-create-template");
  if (createButton) createButton.disabled = count === 0;
  const noneButton = document.getElementById("btn-collection-select-none");
  if (noneButton) noneButton.disabled = count === 0;

  for (const card of document.querySelectorAll(".collection-card--photocard")) {
    const selected = state.collectionSelected.has(card.dataset.id);
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-pressed", selected ? "true" : "false");
  }
}

function setCollectionSelectMode(on) {
  state.collectionSelectMode = Boolean(on) && state.collectionTab === "photocards";
  if (!state.collectionSelectMode) state.collectionSelected.clear();
  updateCollectionSelectionUI();
}

function toggleCollectionSelected(id) {
  if (!id) return;
  if (state.collectionSelected.has(id)) state.collectionSelected.delete(id);
  else state.collectionSelected.add(id);
  updateCollectionSelectionUI();
}

function collectionSelectAllFiltered() {
  if (state.collectionTab !== "photocards") return;
  for (const photocard of filteredPhotocards()) {
    state.collectionSelected.add(photocard.id);
  }
  updateCollectionSelectionUI();
}

function collectionSelectNone() {
  state.collectionSelected.clear();
  updateCollectionSelectionUI();
}

async function openTemplateEditor() {
  if (!state.collectionSelectMode) return;
  const selected = state.photocards.filter((photocard) =>
    state.collectionSelected.has(photocard.id),
  );
  if (!selected.length) {
    showToast(t("collection.selectAtLeastOne"), "error");
    return;
  }

  const withImage = selected.filter((photocard) => {
    const source = String(photocard.images?.[0] || "");
    return Boolean(source) && !source.startsWith("notion-upload:");
  });
  const skipped = selected.length - withImage.length;
  if (!withImage.length) {
    showToast(t("collection.noImages"), "error");
    return;
  }
  if (skipped > 0) {
    showToast(t("collection.imagesSkipped", { n: skipped }), "error");
  }
  const maxTemplateCards = 60;
  if (withImage.length > maxTemplateCards) {
    showToast(t("collection.tooManyCards", { max: maxTemplateCards }), "error");
    return;
  }
  if (window.matchMedia("(max-width: 820px)").matches && withImage.length > 25) {
    const proceed = await confirmDialog(
      t("collection.manyCards", { n: withImage.length }),
      { okText: t("collection.continue") },
    );
    if (!proceed) return;
  }
  if (!window.KTemplate || typeof window.KTemplate.open !== "function") {
    showToast(t("template.unavailable"), "error");
    return;
  }

  window.KTemplate.open(
    withImage.map((photocard) => ({
      id: photocard.id,
      name: photocard.name,
      group: photocard.group,
      imageUrl: String(photocard.images[0]),
    })),
    {
      onClose: () => setCollectionSelectMode(false),
    },
  );
}

function renderCollection() {
  document.querySelectorAll(".collection-tabs .stab").forEach((button) => {
    button.classList.toggle("on", button.dataset.collectionTab === state.collectionTab);
  });

  renderCollectionGroupTabs();
  renderCollectionFilters();

  const items = state.collectionTab === "albums" ? filteredAlbums() : filteredPhotocards();
  const grid = document.getElementById("collection-grid");
  if (grid) {
    if (!items.length) {
      grid.innerHTML = `<p class="count">${esc(t("collection.empty"))}</p>`;
    } else {
      grid.innerHTML = items
        .map((item) => (state.collectionTab === "albums" ? albumCard(item) : photocardCard(item)))
        .join("");
      for (const card of grid.querySelectorAll(".collection-card")) {
        card.addEventListener("click", (event) => {
          if (event.target.closest("img")) return;
          if (
            state.collectionSelectMode &&
            state.collectionTab === "photocards" &&
            card.dataset.type === "photocards"
          ) {
            toggleCollectionSelected(card.dataset.id);
            return;
          }
          openCollectionEdit(card.dataset.type, card.dataset.id);
        });
        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (
              state.collectionSelectMode &&
              state.collectionTab === "photocards" &&
              card.dataset.type === "photocards"
            ) {
              toggleCollectionSelected(card.dataset.id);
              return;
            }
            openCollectionEdit(card.dataset.type, card.dataset.id);
          }
        });
      }
      for (const image of grid.querySelectorAll(".claim-card-media img")) {
        image.addEventListener("click", (event) => {
          event.stopPropagation();
          const card = image.closest(".collection-card");
          if (
            state.collectionSelectMode &&
            state.collectionTab === "photocards" &&
            card?.dataset.type === "photocards"
          ) {
            toggleCollectionSelected(card.dataset.id);
            return;
          }
          const item =
            card?.dataset.type === "albums"
              ? state.albums.find((album) => album.id === card.dataset.id)
              : state.photocards.find((photocard) => photocard.id === card?.dataset.id);
          const images = item?.images || [];
          openLightbox(image.src, images, Math.max(0, images.indexOf(image.src)));
        });
      }
    }
  }

  const count = document.getElementById("collection-count");
  if (count) {
    const key =
      state.collectionTab === "albums"
        ? items.length === 1
          ? "collection.countAlbumsOne"
          : "collection.countAlbums"
        : items.length === 1
          ? "collection.countPhotocardsOne"
          : "collection.countPhotocards";
    count.textContent = t(key, { n: items.length });
  }
  updateCollectionFilterUI();
  updateCollectionSelectionUI();
}

function collectionMemberOptions(group) {
  const needle = String(group || "").toLowerCase();
  const catalogGroup = state.groups.find(
    (item) => item.name.toLowerCase() === needle,
  );
  if (catalogGroup && (catalogGroup.members || []).length) {
    return catalogGroup.members;
  }
  if (group) return distinctCollectionValues(state.photocards, "members");
  return [];
}

function updateCollectionFormMembers(group) {
  const container = document.querySelector(
    '#collection-form-fields .field[data-key="members"] .check-group',
  );
  if (!container) return;
  const options = collectionMemberOptions(group);
  const current = [...container.querySelectorAll("label.on")].map(
    (label) => label.dataset.val,
  );
  if (!options.length) {
    container.innerHTML = `<span class="hint">${esc(
      group ? t("collection.noMembers") : t("form.selectGroup"),
    )}</span>`;
    return;
  }
  const keep = current.filter((value) => options.includes(value));
  container.innerHTML = options
    .map(
      (option) =>
        `<label class="${keep.includes(option) ? "on" : ""}" data-val="${esc(option)}">${esc(option)}</label>`,
    )
    .join("");
  for (const label of container.querySelectorAll("label")) {
    label.addEventListener("click", () => label.classList.toggle("on"));
  }
}

function updateCollectionReleaseSelect(group, selectedId = "") {
  const select = document.querySelector(
    '#collection-form-fields .field[data-key="release"] select',
  );
  if (!select) return;
  const releases = group
    ? state.releases.filter(
        (release) => (release.group || "").toLowerCase() === group.toLowerCase(),
      )
    : [];
  const selectedRelease = selectedId
    ? state.releases.find((release) => release.id === selectedId)
    : null;
  if (selectedRelease && !releases.some((release) => release.id === selectedRelease.id)) {
    releases.push(selectedRelease);
  }
  releases.sort(compareReleasesByDateDesc);
  if (!group) {
    if (selectedRelease) {
      select.disabled = false;
      select.innerHTML = `<option value="${esc(selectedRelease.id)}" selected>${esc(
        selectedRelease.name,
      )}</option>`;
    } else {
      select.disabled = true;
      select.innerHTML = `<option value="">${esc(t("collection.selectGroupFirst"))}</option>`;
    }
    return;
  }
  if (!releases.length) {
    select.disabled = true;
    select.innerHTML = `<option value="">${esc(t("collection.noReleaseForGroup"))}</option>`;
    return;
  }
  select.disabled = false;
  select.innerHTML =
    `<option value="">—</option>` +
    releases
      .map(
        (release) =>
          `<option value="${esc(release.id)}" ${
            release.id === selectedId ? "selected" : ""
          }>${esc(release.name)}</option>`,
      )
      .join("");
  if (selectedId) select.value = selectedId;
}

function collectionFormField(key, label, inner, span2 = false, hidden = false) {
  return `<div class="field ${span2 ? "span2" : ""}" data-key="${esc(key)}" ${
    hidden ? "hidden" : ""
  }><span>${esc(label)}</span>${inner}</div>`;
}

function collectionStatusOptionsHtml(item) {
  const current = collectionStatusValue(item);
  return [
    ["owned", t("collection.statusOwned")],
    ["iso", t("collection.statusIso")],
    ["wtt", t("collection.statusWtt")],
    ["wts", t("collection.statusWts")],
    ["otw", t("collection.statusOtw")],
  ]
    .map(
      ([value, label]) =>
        `<option value="${value}" ${current === value ? "selected" : ""}>${esc(label)}</option>`,
    )
    .join("");
}

function renderCollectionForm(item) {
  const type = state.collectionType;
  const container = document.getElementById("collection-form-fields");
  if (!container) return;

  const artistOptions = [
    ...new Set([
      ...state.groups.map((group) => group.name),
      ...distinctCollectionValues(state.albums, "artist"),
    ]),
  ].sort((a, b) => a.localeCompare(b, sortLocale()));
  if (item?.artist && !artistOptions.includes(item.artist)) {
    artistOptions.push(item.artist);
    artistOptions.sort((a, b) => a.localeCompare(b, sortLocale()));
  }
  const shopOptions = [
    ...new Set([
      ...distinctValues("store"),
      ...distinctCollectionValues(state.photocards, "shop"),
    ]),
  ].sort((a, b) => a.localeCompare(b, sortLocale()));
  const eventVenueShopOptions = distinctCollectionValues(state.photocards, "eventVenueShop");
  const merchTypeOptions = [
    ...new Set([
      "Membership Kit",
      "Season's Greetings",
      "Fanclub",
      "Altro",
      ...distinctCollectionValues(state.photocards, "merchType"),
    ]),
  ].sort((a, b) => a.localeCompare(b, sortLocale()));
  const tagOptions = collectionTags();
  const albumTypeOptions = ["Album", "Merch"];

  let html = "";
  if (type === "albums") {
    html += collectionFormField(
      "name",
      `${t("collection.name")} *`,
      `<input type="text" value="${esc(item?.name || "")}" />`,
      true,
    );
    html += collectionFormField(
      "artist",
      t("collection.artist"),
      `<select><option value="">—</option>${artistOptions
        .map(
          (value) =>
            `<option value="${esc(value)}" ${item?.artist === value ? "selected" : ""}>${esc(value)}</option>`,
        )
        .join("")}</select>`,
      true,
    );
    html += collectionFormField(
      "type",
      t("collection.type"),
      `<select><option value="">—</option>${albumTypeOptions
        .map(
          (value) =>
            `<option value="${esc(value)}" ${item?.type === value ? "selected" : ""}>${esc(value)}</option>`,
        )
        .join("")}</select>`,
    );
    html += collectionFormField(
      "quantity",
      t("collection.quantity"),
      `<input type="number" min="1" step="1" value="${item?.quantity ?? 1}" />`,
    );
    html += collectionFormField(
      "status",
      t("collection.status"),
      `<select>${collectionStatusOptionsHtml(item)}</select>`,
    );
  } else {
    const type = normalizePhotocardType(item?.type);
    const groupNames = state.groups.map((group) => group.name);
    const catalogGroup = state.groups.find(
      (group) => group.name.toLowerCase() === String(item?.group || "").toLowerCase(),
    );
    const selectedGroupValue = catalogGroup ? catalogGroup.name : item?.group || "";
    if (item?.group && !catalogGroup && !groupNames.includes(item.group)) {
      groupNames.push(item.group);
    }
    const memberOptions = collectionMemberOptions(item?.group || "");
    const memberHtml = memberOptions.length
      ? `<div class="check-group">${memberOptions
          .map(
            (member) =>
              `<label class="${
                (item?.members || []).includes(member) ? "on" : ""
              }" data-val="${esc(member)}">${esc(member)}</label>`,
          )
          .join("")}</div>`
      : `<div class="check-group hint">${esc(
          item?.group ? t("collection.noMembers") : t("form.selectGroup"),
        )}</div>`;

    html += collectionFormField(
      "name",
      `${t("collection.name")} *`,
      `<input type="text" value="${esc(item?.name || "")}" />`,
      true,
    );
    html += collectionFormField(
      "type",
      t("collection.type"),
      `<select>${PHOTOCARD_TYPES
        .map(
          (value) =>
            `<option value="${value}" ${type === value ? "selected" : ""}>${value}</option>`,
        )
        .join("")}</select>`,
    );
    html += collectionFormField(
      "group",
      t("collection.group"),
      `<select><option value="">—</option>${groupNames
        .map(
          (value) =>
            `<option value="${esc(value)}" ${
              selectedGroupValue === value ? "selected" : ""
            }>${esc(value)}</option>`,
        )
        .join("")}</select>`,
    );
    html += collectionFormField("members", t("collection.members"), memberHtml, true);
    html += collectionFormField(
      "shop",
      t("collection.shop"),
      `<input type="text" list="dl-collection-shop" value="${esc(item?.shop || "")}" />
       <datalist id="dl-collection-shop">${shopOptions
         .map((value) => `<option value="${esc(value)}"></option>`)
         .join("")}</datalist>`,
      false,
      !["POB/LD", "Merch", "Broadcast/Event"].includes(type),
    );
    html += collectionFormField(
      "round",
      t("collection.round"),
      `<input type="number" min="1" step="1" value="${esc(item?.round ?? "")}" />`,
      false,
      type !== "POB/LD",
    );
    html += collectionFormField(
      "eventVenueShop",
      t("collection.eventVenueShop"),
      `<input type="text" list="dl-collection-eventvenueshop" value="${esc(item?.eventVenueShop || "")}" />
       <datalist id="dl-collection-eventvenueshop">${eventVenueShopOptions
         .map((value) => `<option value="${esc(value)}"></option>`)
         .join("")}</datalist>`,
      false,
      type !== "Broadcast/Event",
    );
    html += collectionFormField(
      "merchType",
      t("collection.merchType"),
      `<input type="text" list="dl-collection-merchtype" value="${esc(item?.merchType || "")}" />
       <datalist id="dl-collection-merchtype">${merchTypeOptions
         .map((value) => `<option value="${esc(value)}"></option>`)
         .join("")}</datalist>`,
      false,
      type !== "Merch",
    );
    html += collectionFormField(
      "release",
      t("collection.release"),
      `<select></select>`,
      false,
      type !== "Album" && type !== "POB/LD",
    );
    html += collectionFormField(
      "quantity",
      t("collection.quantity"),
      `<input type="number" min="1" step="1" value="${item?.quantity ?? 1}" />`,
    );
    html += collectionFormField(
      "status",
      t("collection.status"),
      `<select>${collectionStatusOptionsHtml(item)}</select>`,
    );
  }

  html += collectionFormField(
    "hashtags",
    t("collection.hashtags"),
    `<input type="text" list="dl-collection-tag" value="${esc((item?.hashtags || []).join(", "))}" placeholder="${esc(
      t(type === "albums" ? "collection.albumHashtagsPh" : "collection.hashtagsPh"),
    )}" />
     <datalist id="dl-collection-tag">${tagOptions
       .map((value) => `<option value="${esc(value)}"></option>`)
       .join("")}</datalist>`,
    true,
  );
  html += collectionFormField(
    "notes",
    t("collection.notes"),
    `<textarea>${esc(item?.notes || "")}</textarea>`,
    true,
  );

  html += imageGalleryFieldHtml(
    state.collectionFormImages,
    "collection-img-file",
    "collection-img-status",
  );

  container.innerHTML = hardenAutofillHtml(html);
  bindImageGallery(
    container.querySelector(".img-gallery"),
    () => state.collectionFormImages,
  );

  const groupSelect = container.querySelector('.field[data-key="group"] select');
  groupSelect?.addEventListener("change", (event) => {
    updateCollectionFormMembers(event.target.value);
    updateCollectionReleaseSelect(event.target.value, "");
  });

  const typeSelect = container.querySelector('.field[data-key="type"] select');
  const applyType = () => {
    const currentType = typeSelect?.value || "Album";
    const show = (key, visible) => {
      const field = container.querySelector(`.field[data-key="${key}"]`);
      if (field) field.hidden = !visible;
    };
    show("shop", ["POB/LD", "Merch"].includes(currentType));
    show("round", currentType === "POB/LD");
    show("release", currentType === "Album" || currentType === "POB/LD");
    show("eventVenueShop", currentType === "Broadcast/Event");
    show("merchType", currentType === "Merch");
  };
  typeSelect?.addEventListener("change", applyType);
  applyType();

  for (const label of container.querySelectorAll('.field[data-key="members"] .check-group label')) {
    label.addEventListener("click", () => label.classList.toggle("on"));
  }

  updateCollectionReleaseSelect(item?.group || "", item?.releaseId || "");
}

async function openNewCollectionItem(tab) {
  if (!state.groups.length) {
    try {
      await loadCatalogs();
    } catch {
      // il form resta utilizzabile con i dati già presenti
    }
  }
  showView("collection");
  state.collectionTab = tab;
  state.collectionFilters.search = "";
  document.getElementById("collection-search").value = "";
  resetCollectionFilters();
  openCollectionNew();
}

function openCollectionNew() {
  state.collectionType = state.collectionTab === "photocards" ? "photocards" : "albums";
  state.collectionEditing = null;
  const draft = state.collectionDrafts[state.collectionType];
  if (!draft) clearPendingCollectionImage();
  document.getElementById("collection-form-error").textContent = "";
  document.getElementById("collection-modal-title").textContent = t(
    state.collectionType === "albums" ? "collection.newAlbum" : "collection.newPhotocard",
  );
  document.getElementById("collection-delete").hidden = true;
  document.getElementById("collection-clear-draft").hidden = false;
  renderCollectionForm(draft || null);
  document.getElementById("collection-modal").hidden = false;
  pushModalHistory();
}

function openCollectionEdit(type, id) {
  const item =
    type === "albums"
      ? state.albums.find((album) => album.id === id)
      : state.photocards.find((photocard) => photocard.id === id);
  if (!item) return;
  state.collectionType = type;
  state.collectionEditing = id;
  clearPendingCollectionImage();
  setCollectionImages(item.images);
  document.getElementById("collection-form-error").textContent = "";
  document.getElementById("collection-modal-title").textContent = t(
    type === "albums" ? "collection.editAlbum" : "collection.editPhotocard",
  );
  document.getElementById("collection-delete").hidden = false;
  document.getElementById("collection-clear-draft").hidden = true;
  renderCollectionForm(item);
  document.getElementById("collection-modal").hidden = false;
  pushModalHistory();
}

function closeCollectionModal({ discard = false } = {}) {
  const modal = document.getElementById("collection-modal");
  const wasOpen = !modal.hidden;
  const type = state.collectionType;
  if (discard) {
    state.collectionDrafts[type] = null;
    clearPendingCollectionImage();
  } else if (wasOpen && !state.collectionEditing) {
    let payload = null;
    try {
      payload = collectCollectionForm();
    } catch {
      payload = null;
    }
    if (payload && collectionDraftHasContent(payload)) {
      state.collectionDrafts[type] = payload;
    } else {
      state.collectionDrafts[type] = null;
      clearPendingCollectionImage();
    }
  } else if (wasOpen) {
    clearPendingCollectionImage();
  }
  modal.hidden = true;
  state.collectionEditing = null;
  const clear = document.getElementById("collection-clear-draft");
  if (clear) clear.hidden = true;
  releaseModalHistory();
}

function collectCollectionForm() {
  const container = document.getElementById("collection-form-fields");
  const value = (key) => {
    const field = container.querySelector(
      `.field[data-key="${key}"] input, .field[data-key="${key}"] select, .field[data-key="${key}"] textarea`,
    );
    return field ? field.value : "";
  };
  const selectedMembers = [
    ...container.querySelectorAll('.field[data-key="members"] .check-group label.on'),
  ].map((label) => label.dataset.val);

  const status = value("status") || "owned";
  const payload = {
    name: value("name").trim(),
    hashtags: parseTags(value("hashtags")),
    quantity: Number(value("quantity")) || 1,
    iso: status === "iso",
    wtt: status === "wtt",
    wts: status === "wts",
    otw: status === "otw",
    notes: value("notes").trim(),
    images: state.collectionFormImages.map((img) => img.url),
  };

  if (state.collectionType === "albums") {
    payload.artist = value("artist").trim();
    payload.type = value("type").trim();
  } else {
    const type = normalizePhotocardType(value("type") || "Album");
    payload.type = type;
    payload.group = value("group").trim();
    payload.members = selectedMembers;
    payload.shop = ["POB/LD", "Merch"].includes(type) ? value("shop").trim() : null;
    payload.round = type === "POB/LD" ? Number(value("round")) || null : null;
    payload.eventVenueShop =
      type === "Broadcast/Event" ? value("eventVenueShop").trim() : null;
    payload.merchType = type === "Merch" ? value("merchType").trim() : null;
    payload.releaseId =
      type === "Album" || type === "POB/LD" ? value("release") || null : null;
  }
  return payload;
}

async function saveCollection() {
  const error = document.getElementById("collection-form-error");
  error.textContent = "";
  const payload = collectCollectionForm();
  if (!payload.name) {
    error.textContent = t("toast.collectionNameRequired");
    return;
  }

  const type = state.collectionType;
  const path = type === "albums" ? "/api/albums" : "/api/photocards";
  const button = document.getElementById("collection-save");
  button.disabled = true;
  try {
    if (state.collectionEditing) {
      await api(`${path}/${state.collectionEditing}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await api(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
  } catch (err) {
    error.textContent = err.message;
    button.disabled = false;
    return;
  }

  const edited = Boolean(state.collectionEditing);
  trackEvent(`collection-${type}-${edited ? 'update' : 'create'}`, `${type} ${edited ? 'updated' : 'created'}`);
  markAnalyticsActive();
  closeCollectionModal({ discard: true });
  showToast(t(edited ? "toast.collectionUpdated" : "toast.collectionAdded"));
  try {
    await loadCollection();
    renderCollection();
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    button.disabled = false;
  }
}

async function deleteCollectionItem() {
  if (!state.collectionEditing) return;
  const type = state.collectionType;
  const item =
    type === "albums"
      ? state.albums.find((album) => album.id === state.collectionEditing)
      : state.photocards.find((photocard) => photocard.id === state.collectionEditing);
  const name = item?.name || "";
  const ok = await confirmDialog(
    t(type === "albums" ? "confirm.deleteAlbum" : "confirm.deletePhotocard", { name }),
    { danger: true, okText: t("settings.delete") },
  );
  if (!ok) return;
  const path = type === "albums" ? "/api/albums" : "/api/photocards";
  try {
    await api(`${path}/${state.collectionEditing}`, { method: "DELETE" });
    trackEvent(`collection-${type}-delete`, `${type} deleted`);
    markAnalyticsActive();
    closeCollectionModal({ discard: true });
    showToast(t("toast.collectionDeleted"));
    await loadCollection();
    renderCollection();
  } catch (err) {
    document.getElementById("collection-form-error").textContent = err.message;
  }
}

// ---------------- Rendering ----------------

const PAY_KEYS = ['init', 'ems', 'customs', 'doms'];

function periodPrefix() {
  const year = state.dashYear && state.dashYear !== 'all' ? state.dashYear : null;
  if (!year) return null;
  return state.dashMonth ? `${year}-${state.dashMonth}` : year;
}

function dateInPeriod(date, prefix) {
  if (!date || !prefix) return true;
  return String(date).startsWith(prefix);
}

function paidForClaim(claim, prefix) {
  const total = {};
  const currency = claimCurrency(claim);
  for (const key of PAY_KEYS) {
    const payment = claim.payments?.[key];
    const amount = num(payment?.amount);
    if (amount && payment.date && dateInPeriod(payment.date, prefix)) {
      addMoney(total, currency, amount);
    }
  }
  return total;
}

function paidByMonth() {
  const map = {};
  for (const claim of state.claims) {
    if (CANCELLED.has(claim.status)) continue;
    const currency = claimCurrency(claim);
    for (const key of PAY_KEYS) {
      const payment = claim.payments?.[key];
      const amount = num(payment?.amount);
      if (amount && payment.date) {
        const month = String(payment.date).slice(0, 7);
        map[month] = map[month] || {};
        addMoney(map[month], currency, amount);
      }
    }
  }
  return map;
}

function totalPaidInPrefix(prefix) {
  const total = {};
  for (const claim of state.claims) {
    if (CANCELLED.has(claim.status)) continue;
    const currency = claimCurrency(claim);
    for (const key of PAY_KEYS) {
      const payment = claim.payments?.[key];
      const amount = num(payment?.amount);
      if (amount && payment.date && String(payment.date).startsWith(prefix)) {
        addMoney(total, currency, amount);
      }
    }
  }
  return total;
}

function previousMonthPrefix(year, month) {
  let y = Number(year);
  let m = Number(month) - 1;
  if (m === 0) {
    m = 12;
    y -= 1;
  }
  return `${y}-${String(m).padStart(2, '0')}`;
}

function compareChips(label, current, previous) {
  const chips = [];
  for (const [code, value] of moneyEntries(current)) {
    const before = previous?.[code] || 0;
    if (!before) continue;
    const pct = Math.round(((value - before) / before) * 100);
    const cls = pct >= 0 ? 'up' : 'down';
    const sign = pct > 0 ? '+' : '';
    chips.push(`<span class="compare-chip ${cls}">${esc(label)} ${esc(code)}: ${sign}${pct}%</span>`);
  }
  if (!chips.length) {
    return [`<span class="compare-chip muted">${esc(label)}: ${esc(t('stats.notEnough'))}</span>`];
  }
  return chips;
}

function renderComparison(prefix) {
  const el = document.getElementById('stats-compare');
  if (!el) return;
  if (!prefix) {
    el.innerHTML = '';
    return;
  }
  const current = totalPaidInPrefix(prefix);
  const chips = [];
  if (state.dashMonth) {
    chips.push(
      ...compareChips(
        t('stats.vsPrevMonth'),
        current,
        totalPaidInPrefix(previousMonthPrefix(state.dashYear, state.dashMonth)),
      ),
    );
    chips.push(
      ...compareChips(
        t('stats.vsPrevYear'),
        current,
        totalPaidInPrefix(`${Number(state.dashYear) - 1}-${state.dashMonth}`),
      ),
    );
  } else {
    chips.push(
      ...compareChips(
        t('stats.vsPrevYear'),
        current,
        totalPaidInPrefix(String(Number(state.dashYear) - 1)),
      ),
    );
  }
  el.innerHTML = chips.join('');
}

function drillDown(key, value) {
  state.filters = {
    search: '',
    category: '',
    group: '',
    comeback: '',
    gom: '',
    store: '',
    status: '',
    member: '',
    period: '',
    due: false,
  };
  state.filters[key] = value;
  if (state.dashYear && state.dashYear !== 'all') {
    state.filters.period = state.dashMonth
      ? `${state.dashYear}-${state.dashMonth}`
      : state.dashYear;
  } else {
    state.filters.period = '';
  }
  showView('dashboard');
}

function viewPeriodClaims() {
  state.filters = {
    search: '',
    category: '',
    group: '',
    comeback: '',
    gom: '',
    store: '',
    status: '',
    member: '',
    period: '',
    due: false,
  };
  if (state.dashYear && state.dashYear !== 'all') {
    state.filters.period = state.dashMonth
      ? `${state.dashYear}-${state.dashMonth}`
      : state.dashYear;
  }
  showView('dashboard');
}

function homeDueTotal() {
  const total = {};
  for (const claim of state.claims) {
    if (CANCELLED.has(claim.status)) continue;
    const currency = claimCurrency(claim);
    for (const key of PAY_KEYS) {
      const payment = claim.payments?.[key];
      const amount = num(payment?.amount);
      if (amount && !payment.date) addMoney(total, currency, amount);
    }
  }
  return total;
}

function nextRelease() {
  const today = new Date().toISOString().slice(0, 10);
  return state.releases
    .filter((release) => release.date && release.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
}

function renderHomeSummary() {
  const container = document.getElementById('home-summary');
  if (!container) return;
  const toReceive = state.claims.filter(
    (claim) => !DONE.has(claim.status) && !CANCELLED.has(claim.status),
  );
  const incomingTotal = toReceive.reduce(
    (sum, claim) => addMoney(sum, claimCurrency(claim), claimTotal(claim)),
    {},
  );
  const upcoming = nextRelease();
  const cards = [
    {
      cls: 'due',
      label: t('summary.due'),
      value: fmtMoneyMap(homeDueTotal()) || '—',
    },
    {
      cls: 'home-info',
      label: t('home.toReceive'),
      value: String(toReceive.length),
      sub: fmtMoneyMap(incomingTotal) || '',
    },
    {
      cls: 'home-info',
      label: t('home.nextRelease'),
      value: upcoming ? fmtDate(upcoming.date) : '—',
      sub: upcoming
        ? [upcoming.name, upcoming.group].filter(Boolean).join(' · ')
        : t('home.noUpcoming'),
    },
  ];
  container.innerHTML = cards
    .map(
      (card) =>
        `<div class="card ${card.cls}"><div class="label">${esc(card.label)}</div><div class="value">${esc(
          card.value,
        )}</div>${card.sub ? `<div class="sub">${esc(card.sub)}</div>` : ''}</div>`,
    )
    .join('');
}

function renderSummary() {
  const active = state.claims.filter((claim) => !CANCELLED.has(claim.status));
  const prefix = periodPrefix();
  const paid = { init: {}, ems: {}, customs: {}, doms: {} };

  for (const claim of active) {
    const currency = claimCurrency(claim);
    for (const key of PAY_KEYS) {
      const payment = claim.payments?.[key];
      const amount = num(payment?.amount);
      if (!amount) continue;
      if (payment.date && dateInPeriod(payment.date, prefix)) addMoney(paid[key], currency, amount);
    }
  }

  const paidTotal = sumMoneyMaps(Object.values(paid));
  const incoming = active.filter((claim) => !ARCHIVED.has(claim.status));
  const incomingTotal = incoming.reduce(
    (sum, claim) => addMoney(sum, claimCurrency(claim), claimTotal(claim)),
    {},
  );
  const inHands = state.claims.filter((claim) => DONE.has(claim.status)).length;
  const toReceive =
    active.length -
    state.claims.filter((claim) => DONE.has(claim.status) || CANCELLED.has(claim.status)).length;

  const byMonth = paidByMonth();
  let averageMonths = Object.keys(byMonth);
  if (state.dashYear && state.dashYear !== 'all') {
    averageMonths = averageMonths.filter((month) => month.startsWith(state.dashYear));
  }
  const averageTotal = sumMoneyMaps(averageMonths.map((month) => byMonth[month]));
  const average = averageMonths.length ? scaleMoney(averageTotal, 1 / averageMonths.length) : {};
  const projection =
    state.dashYear && state.dashYear !== 'all' ? scaleMoney(average, 12) : null;

  const label =
    state.dashMonth && state.dashYear !== 'all'
      ? t('summary.spentMonth', {
          month: monthNames()[Number(state.dashMonth) - 1],
          year: state.dashYear,
        })
      : state.dashYear && state.dashYear !== 'all'
        ? t('summary.spentYear', { year: state.dashYear })
        : t('summary.totalSpent');

  const cards = [
    {
      cls: 'total',
      label,
      value: fmtMoneyMap(paidTotal) || '—',
      sub: t(active.length === 1 ? 'summary.activeOne' : 'summary.active', {
        n: active.length,
      }),
    },
    {
      label: t('summary.incoming'),
      value: fmtMoneyMap(incomingTotal) || '—',
      sub: t('summary.incomingCount', { n: incoming.length }),
    },
    {
      label: t('summary.inHands'),
      value: `${inHands}`,
      sub: t('summary.toReceive', { n: toReceive }),
    },
    { label: t('summary.init'), value: fmtMoneyMap(paid.init) || '—' },
    { label: t('summary.ems'), value: fmtMoneyMap(paid.ems) || '—' },
    { label: t('summary.customs'), value: fmtMoneyMap(paid.customs) || '—' },
    { label: t('summary.doms'), value: fmtMoneyMap(paid.doms) || '—' },
    {
      label: t('summary.avgMonth'),
      value: fmtMoneyMap(average) || '—',
      sub: t('summary.avgSub', { n: averageMonths.length }),
    },
    {
      label: t('summary.projection'),
      value: projection === null ? '—' : fmtMoneyMap(projection) || '—',
      sub:
        state.dashYear && state.dashYear !== 'all'
          ? t('summary.projectionSub', { year: state.dashYear })
          : '',
    },
  ];

  document.getElementById('summary').innerHTML = cards
    .map(
      (card) =>
        `<div class="card ${card.cls || ''}"><div class="label">${esc(card.label)}</div><div class="value">${esc(card.value)}</div>${
          card.sub ? `<div class="sub">${esc(card.sub)}</div>` : ''
        }</div>`,
    )
    .join('');
}

function renderDashboard() {
  const active = state.claims.filter((claim) => !CANCELLED.has(claim.status));
  const selectedYear = state.dashYear || 'all';
  if (selectedYear === 'all') state.dashMonth = '';
  const prefix = periodPrefix();

  const byMonth = paidByMonth();
  const years = [...new Set(Object.keys(byMonth).map((month) => month.slice(0, 4)))].sort(
    (a, b) => b.localeCompare(a),
  );

  document.getElementById('year-tabs').innerHTML = ['all', ...years]
    .map(
      (year) =>
        `<button class="year-tab ${year === selectedYear ? 'active' : ''}" data-year="${year}">${
          year === 'all' ? esc(t('table.all')) : year
        }</button>`,
    )
    .join('');
  for (const button of document.getElementById('year-tabs').querySelectorAll('.year-tab')) {
    button.addEventListener('click', () => {
      state.dashYear = button.dataset.year;
      if (state.dashYear === 'all') state.dashMonth = '';
      renderSummary();
      renderDashboard();
    });
  }

  const monthSelect = document.getElementById('stats-month');
  if (monthSelect) {
    monthSelect.innerHTML = ['<option value="">' + esc(t('stats.monthAll')) + '</option>']
      .concat(
        monthNames().map((name, index) => {
          const value = String(index + 1).padStart(2, '0');
          return `<option value="${value}" ${
            state.dashMonth === value ? 'selected' : ''
          }>${esc(name)}</option>`;
        }),
      )
      .join('');
    monthSelect.disabled = selectedYear === 'all';
    monthSelect.value = selectedYear === 'all' ? '' : state.dashMonth;
  }

  const months = Object.entries(byMonth)
    .filter(([month]) => selectedYear === 'all' || month.startsWith(selectedYear))
    .sort((a, b) => a[0].localeCompare(b[0]));
  const maxMonth = Math.max(0, ...months.map(([, value]) => moneySum(value)));
  const monthList = document.getElementById('month-list');
  monthList.innerHTML = months.length
    ? months
        .map(([month, value]) => {
          const [year, monthNumber] = month.split('-');
          const label =
            selectedYear === 'all'
              ? `${monthNames()[Number(monthNumber) - 1]} ${year}`
              : monthNames()[Number(monthNumber) - 1];
          const pct = maxMonth ? (moneySum(value) / maxMonth) * 100 : 0;
          const selected =
            state.dashMonth === monthNumber && state.dashYear === year;
          return `<div class="month-row ${selected ? 'on' : ''}" data-month="${month}" role="button" tabindex="0"><div class="list-row"><span class="name">${label}</span><span class="amt">${fmtMoneyMap(
            value,
          )}</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
        })
        .join('')
    : `<p class="count">${esc(t('table.noData'))}</p>`;

  for (const row of monthList.querySelectorAll('.month-row')) {
    const selectMonth = () => {
      const [year, monthNumber] = row.dataset.month.split('-');
      if (state.dashYear === year && state.dashMonth === monthNumber) {
        state.dashMonth = '';
      } else {
        state.dashYear = year;
        state.dashMonth = monthNumber;
      }
      renderSummary();
      renderDashboard();
    };
    row.addEventListener('click', selectMonth);
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectMonth();
      }
    });
  }

  const totalsBy = (keyFn) => {
    const totals = {};
    for (const claim of active) {
      const total = paidForClaim(claim, prefix);
      if (!moneyEntries(total).length) continue;
      for (const key of keyFn(claim)) {
        if (!key) continue;
        totals[key] = addMoneyMaps(totals[key] || {}, total);
      }
    }
    return Object.entries(totals).sort((a, b) => moneySum(b[1]) - moneySum(a[1]));
  };

  const renderBreakdown = (containerId, entries, filterKey, formatter) => {
    const total = sumMoneyMaps(entries.map(([, value]) => value));
    const container = document.getElementById(containerId);
    if (!container) return;
    if (!entries.length) {
      container.innerHTML = `<p class="count">${esc(t('table.noData'))}</p>`;
      return;
    }
    container.innerHTML = entries
      .map(([name, value]) => {
        const amounts = moneyEntries(value)
          .map(([code, amount]) => {
            const base = total[code] || 0;
            const pct = base ? Math.round((amount / base) * 100) : 0;
            return `<span class="amt">${fmtMoney(amount, code)}</span><span class="pct">${pct}%</span>`;
          })
          .join(' ');
        return `<div class="list-row clickable" data-key="${esc(filterKey)}" data-value="${esc(
          name,
        )}"><span class="name">${esc(
          formatter ? formatter(name) : name,
        )}</span><span>${amounts}</span></div>`;
      })
      .join('');
    for (const row of container.querySelectorAll('.list-row.clickable')) {
      row.addEventListener('click', () =>
        drillDown(row.dataset.key, row.dataset.value),
      );
    }
  };

  renderBreakdown(
    'gom-list',
    totalsBy((claim) => (claim.gom ? [claim.gom] : [])),
    'gom',
  );
  renderBreakdown(
    'member-list',
    totalsBy((claim) => claim.members || []),
    'member',
  );
  renderBreakdown(
    'category-list',
    totalsBy((claim) => (claim.category ? [claim.category] : [])),
    'category',
    (value) => catLabel(value) || value,
  );
  renderBreakdown(
    'shop-list',
    totalsBy((claim) => (claim.store ? [claim.store] : [])),
    'store',
  );

  renderComparison(prefix);
}

function distinctValues(key) {
  const set = new Set();
  for (const c of state.claims) {
    const v = c[key];
    if (Array.isArray(v)) v.forEach((x) => x && set.add(x));
    else if (v) set.add(v);
  }
  return [...set].sort((a, b) => a.localeCompare(b, sortLocale()));
}

function memberOptions() {
  const g = state.filters.group;
  if (!g) return distinctValues('members');
  return groupMembers(g);
}

function comebackOptions() {
  const g = state.filters.group;
  if (!g) return sortComebacksByReleaseDate(distinctValues('comeback'));
  return groupComebacks(g);
}

const FILTER_KEYS = ['category', 'group', 'comeback', 'gom', 'store', 'status', 'member'];

function formatPeriod(prefix) {
  if (!prefix) return '';
  const [year, month] = String(prefix).split('-');
  if (!month) return year;
  return `${monthNames()[Number(month) - 1]} ${year}`;
}

function activeFilterCount() {
  let count = FILTER_KEYS.filter((key) => state.filters[key]).length;
  if (state.filters.period) count++;
  if (state.filters.due) count++;
  return count;
}

function updateFilterUI() {
  const count = activeFilterCount();
  const badge = document.getElementById('filter-badge');
  if (badge) {
    badge.hidden = count === 0;
    badge.textContent = String(count);
  }
  const panel = document.getElementById('filter-panel');
  if (panel) panel.hidden = !state.filtersOpen;
  const toggle = document.getElementById('btn-filters');
  if (toggle) {
    toggle.classList.toggle('on', state.filtersOpen);
    toggle.setAttribute('aria-expanded', String(state.filtersOpen));
  }
  const chip = document.getElementById('period-chip');
  if (chip) {
    if (state.filters.period) {
      chip.hidden = false;
      chip.textContent = `${t('filter.period')}: ${formatPeriod(state.filters.period)} ×`;
    } else {
      chip.hidden = true;
      chip.textContent = '';
    }
  }
}

function toggleFilters() {
  state.filtersOpen = !state.filtersOpen;
  updateFilterUI();
}

function resetFilters() {
  state.filters = {
    search: state.filters.search,
    category: '',
    group: '',
    comeback: '',
    gom: '',
    store: '',
    status: '',
    member: '',
    period: '',
    due: false,
  };
  const due = document.getElementById('filter-due');
  if (due) due.checked = false;
  renderFilters();
  renderGroupTabs();
  renderTable();
  updateFilterUI();
}

function renderFilters() {
  const defs = [
    { key: 'category', label: t('filter.type'), vals: ['Album', 'POB', 'Merch', 'Altro'], fmt: catLabel },
    { key: 'group', label: t('filter.group') },
    { key: 'comeback', label: t('filter.comeback'), getVals: comebackOptions },
    { key: 'gom', label: t('filter.gom') },
    { key: 'store', label: t('filter.shop') },
    { key: 'status', label: t('filter.status') },
    { key: 'member', label: t('filter.member'), getVals: memberOptions },
  ];

  document.getElementById('filters').innerHTML = defs
    .map((d) => {
      const vals = d.getVals ? d.getVals() : (d.vals || distinctValues(d.key));
      const cur = state.filters[d.key] || '';
      const opts = ['<option value="">' + d.label + '…</option>']
        .concat(vals.map((v) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(d.fmt ? d.fmt(v) : v)}</option>`))
        .join('');
      return `<select class="select" id="filter-${d.key}">${opts}</select>`;
    })
    .join('');

  for (const d of defs) {
    document.getElementById(`filter-${d.key}`).addEventListener('change', (e) => {
      state.filters[d.key] = e.target.value;
      if (d.key === 'group') {
        const g = state.filters.group;
        const mg = groupMembers(g);
        if (mg.length && state.filters.member && !mg.includes(state.filters.member)) state.filters.member = '';
        const cg = groupComebacks(g);
        if (cg.length && state.filters.comeback && !cg.includes(state.filters.comeback)) state.filters.comeback = '';
        renderFilters();
      }
      renderTable();
      updateFilterUI();
    });
  }
  updateFilterUI();
}

const COLUMNS = [
  { key: 'name', labelKey: 'col.name' },
  { key: 'category', labelKey: 'col.type' },
  { key: 'group', labelKey: 'col.group' },
  { key: 'comeback', labelKey: 'col.comeback' },
  { key: 'gom', labelKey: 'col.gom' },
  { key: 'store', labelKey: 'col.shop' },
  { key: 'status', labelKey: 'col.status' },
  { key: 'members', labelKey: 'col.member' },
  { key: 'total', labelKey: 'col.total', num: true },
];

function filteredClaims() {
  const f = state.filters;
  return state.claims.filter((c) => {
    if (f.category && c.category !== f.category) return false;
    if (f.group && c.group !== f.group) return false;
    if (f.comeback && c.comeback !== f.comeback) return false;
    if (f.gom && c.gom !== f.gom) return false;
    if (f.store && c.store !== f.store) return false;
    if (f.status && c.status !== f.status) return false;
    if (f.member && !(c.members || []).includes(f.member)) return false;
    if (f.period) {
      const dates = ['init', 'ems', 'customs', 'doms']
        .map((k) => c.payments?.[k]?.date)
        .filter(Boolean);
      if (!dates.some((d) => String(d).startsWith(f.period))) return false;
    }
    if (f.due && (CANCELLED.has(c.status) || !hasDue(c))) return false;
    if (f.search) {
      const hay = [c.name, c.group, c.comeback, c.gom, c.store, c.notes, ...(c.members || []), ...((c.memberDetails || []).map((row) => row.note))].join(' ').toLowerCase();
      if (!hay.includes(f.search)) return false;
    }
    return true;
  });
}

function sortValue(c, key) {
  switch (key) {
    case 'total': return claimTotal(c) || -1;
    case 'init': return num(c.payments?.init?.amount) ?? -1;
    case 'ems': return num(c.payments?.ems?.amount) ?? -1;
    case 'customs': return num(c.payments?.customs?.amount) ?? -1;
    case 'doms': return num(c.payments?.doms?.amount) ?? -1;
    case 'members': return (c.members || []).join(',');
    case 'status': return STATUS_RANK[c.status] ?? 50;
    default: return (c[key] ?? '').toString().toLowerCase();
  }
}

function sortedClaims() {
  return filteredClaims().sort((a, b) => {
    const va = sortValue(a, state.sort.key);
    const vb = sortValue(b, state.sort.key);
    if (va < vb) return -1 * state.sort.dir;
    if (va > vb) return 1 * state.sort.dir;
    return 0;
  });
}

function headerHtml() {
  return '<tr><th class="img-col"></th>' + COLUMNS
    .map((col) => {
      const arrow = state.sort.key === col.key ? (state.sort.dir === 1 ? ' ▲' : ' ▼') : '';
      return `<th data-key="${col.key}" class="${col.num ? 'num' : ''}">${esc(t(col.labelKey))}${arrow}</th>`;
    })
    .join('') + '</tr>';
}

function memberDetailChips(item) {
  const rows = Array.isArray(item?.memberDetails) && item.memberDetails.length
    ? item.memberDetails
    : (item?.members || []).map((member) => ({ member, quantity: 1, note: "" }));
  const chips = rows
    .map(
      (row) =>
        `<span class="member-chip" title="${esc(row.note || "")}">${esc(row.member)}${
          row.quantity > 1 ? ` ×${row.quantity}` : ""
        }</span>`,
    )
    .join('');
  return chips ? `<div class="member-chips">${chips}</div>` : "";
}

function rowHtml(c) {
  const round = fmtRound(c.round);
  const meta = [c.claimType, c.itemType, round].filter(Boolean).join(' · ');
  const members = memberDetailChips(c);
  const total = claimTotal(c);
  const categoryLabel = catLabel(c.category) || catLabel('Altro');
  const img = c.images && c.images[0]
    ? `<span class="thumb-wrap"><img class="thumb" src="${esc(c.images[0])}" alt="${esc(c.name)}" title="${esc(t('detail.openImage'))}" />${imageCountBadge(c.images)}</span>`
    : '';
  const due = hasDue(c);
  return `<tr class="${ARCHIVED.has(c.status) ? 'row-archived' : ''}" data-id="${esc(c.id)}">
    <td class="img-cell">${img}</td>
    <td class="name-cell">${due ? `<span class="due-dot" title="${esc(t('summary.due'))}"></span>` : ''}${esc(c.name) || `<em class="count">${esc(t('detail.noName'))}</em>`}${meta ? `<div class="meta">${esc(meta)}</div>` : ''}</td>
    <td><span class="badge ${catClass(c.category)}">${esc(categoryLabel)}</span></td>
    <td>${esc(c.group)}</td>
    <td>${esc(c.comeback)}</td>
    <td>${gomLink(c.gom)}</td>
    <td>${esc(c.store)}</td>
    <td>${c.status ? `<span class="badge ${statusClass(c.status)}">${esc(c.status)}</span>` : ''}</td>
    <td>${members}</td>
    <td class="num" style="font-weight:600">${fmtMoney(total, claimCurrency(c)) || '—'}</td>
  </tr>`;
}

function attachTableHandlers(root) {
  for (const th of root.querySelectorAll('th[data-key]')) {
    th.addEventListener('click', () => {
      const key = th.dataset.key;
      if (state.sort.key === key) state.sort.dir *= -1;
      else state.sort = { key, dir: 1 };
      renderTable();
    });
  }
  for (const tr of root.querySelectorAll('tbody tr')) {
    tr.addEventListener('click', (e) => {
      if (e.target.closest('.thumb')) return;
      openDetail(tr.dataset.id);
    });
  }
  for (const imgEl of root.querySelectorAll('.thumb')) {
    imgEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = imgEl.closest('tr')?.dataset.id;
      const claim = state.claims.find((c) => c.id === id) || state.trash.find((c) => c.id === id);
      const images = claim?.images || [];
      openLightbox(imgEl.src, images, Math.max(0, images.indexOf(imgEl.src)));
    });
  }
}

function cardHtml(c) {
  const img = c.images && c.images[0]
    ? `<img src="${esc(c.images[0])}" alt="${esc(c.name)}" loading="lazy" />${imageCountBadge(c.images)}`
    : `<div class="claim-card-empty"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg></div>`;
  const meta = [c.group, c.comeback].filter(Boolean).join(' · ');
  const total = claimTotal(c);
  return `<article class="claim-card ${ARCHIVED.has(c.status) ? 'is-archived' : ''}" data-id="${esc(c.id)}" tabindex="0">
    <div class="claim-card-media">${img}</div>
    <div class="claim-card-body">
      <div class="claim-card-title">${esc(c.name) || esc(t('detail.noName'))}</div>
      ${meta ? `<div class="claim-card-meta">${esc(meta)}</div>` : ''}
      <div class="claim-card-foot">
        ${c.status ? `<span class="badge ${statusClass(c.status)}">${esc(c.status)}</span>` : '<span></span>'}
        ${total ? `<span class="claim-card-total">${fmtMoney(total, claimCurrency(c))}</span>` : ''}
      </div>
    </div>
  </article>`;
}

function attachCardHandlers(root) {
  for (const card of root.querySelectorAll('.claim-card')) {
    card.addEventListener('click', (e) => {
      if (e.target.closest('img')) return;
      openDetail(card.dataset.id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail(card.dataset.id);
      }
    });
  }
  for (const imgEl of root.querySelectorAll('.claim-card-media img')) {
    imgEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = imgEl.closest('.claim-card')?.dataset.id;
      const claim = state.claims.find((c) => c.id === id) || state.trash.find((c) => c.id === id);
      const images = claim?.images || [];
      openLightbox(imgEl.src, images, Math.max(0, images.indexOf(imgEl.src)));
    });
  }
}

function renderViewSwitcher() {
  document.querySelectorAll('.view-switcher .view-btn').forEach((btn) => {
    btn.classList.toggle('on', btn.dataset.view === state.view);
  });
}

function renderTable() {
  const area = document.getElementById('table-area');
  const list = sortedClaims();

  if (state.view === 'grouped') {
    const groups = {};
    for (const c of list) {
      const k = c.comeback || t('table.noComeback');
      groups[k] = groups[k] || [];
      groups[k].push(c);
    }
    const keys = Object.keys(groups).sort((a, b) => {
      const aa = isArchivedGroup(groups[a]) ? 1 : 0;
      const ab = isArchivedGroup(groups[b]) ? 1 : 0;
      if (aa !== ab) return aa - ab;
      const aDate = releaseDateForComeback(a);
      const bDate = releaseDateForComeback(b);
      if (aDate !== bDate) {
        if (!aDate) return 1;
        if (!bDate) return -1;
        return bDate.localeCompare(aDate);
      }
      return a.localeCompare(b, sortLocale());
    });
    area.innerHTML = keys.map((k) => {
      const items = groups[k];
      const subtotal = items
        .filter((c) => !CANCELLED.has(c.status))
        .reduce((sum, c) => addMoney(sum, claimCurrency(c), claimTotal(c)), {});
      return `<div class="group-block">
        <h3 class="group-title">${esc(k)} <span class="group-count">${esc(claimCount(items.length))}${moneyEntries(subtotal).length ? ' · ' + fmtMoneyMap(subtotal) : ''}</span></h3>
        <table class="group-table"><thead>${headerHtml()}</thead><tbody>${items.map(rowHtml).join('')}</tbody></table>
      </div>`;
    }).join('') || `<p class="count">${esc(t('table.noClaims'))}</p>`;
    attachTableHandlers(area);
  } else if (state.view === 'cards') {
    area.innerHTML = list.length
      ? `<div class="claims-grid">${list.map(cardHtml).join('')}</div>`
      : `<p class="count">${esc(t('table.noClaims'))}</p>`;
    attachCardHandlers(area);
  } else {
    area.innerHTML = `<table id="claims-table"><thead>${headerHtml()}</thead><tbody>${list.map(rowHtml).join('')}</tbody></table>`;
    attachTableHandlers(area);
  }

  renderViewSwitcher();
  document.getElementById('count').textContent = claimCount(list.length);
}

// ---------------- Modal / form ----------------

const FORM_SPECS = [
  { key: 'name', label: 'form.name', kind: 'text', required: true, span2: true, info: 'form.nameInfo' },
  { key: 'category', label: 'form.category', kind: 'select', opt: 'category', info: 'form.categoryInfo' },
  { key: 'group', label: 'form.group', kind: 'select', opt: 'group' },
  { key: 'comeback', label: 'form.comeback', kind: 'select', opt: 'comeback', info: 'form.comebackInfo' },
  { key: 'store', label: 'form.store', kind: 'select', opt: 'store', info: 'form.storeInfo' },
  { key: 'gom', label: 'form.gom', kind: 'select', opt: 'gom', info: 'form.gomInfo' },
  { key: 'status', label: 'form.status', kind: 'select', opt: 'status', info: 'form.statusInfo' },
  { key: 'claimed', label: 'form.claimed', kind: 'date' },
  { key: 'batchFilled', label: 'form.batchFilled', kind: 'checkbox', info: 'form.batchFilledInfo' },
  { key: 'round', label: 'form.round', kind: 'number', step: 1, info: 'form.roundInfo' },
  { key: 'itemType', label: 'form.itemType', kind: 'select', opt: 'itemType', info: 'form.itemTypeInfo' },
  { key: 'claimType', label: 'form.claimType', kind: 'select', opt: 'claimType', info: 'form.claimTypeInfo' },
  { key: 'currency', label: 'form.currency', kind: 'select', opt: 'currency', info: 'form.currencyInfo' },
  { key: 'init', label: 'summary.init', kind: 'payment', info: 'form.initInfo' },
  { key: 'ems', label: 'summary.ems', kind: 'payment', info: 'form.emsInfo' },
  { key: 'customs', label: 'summary.customs', kind: 'payment', info: 'form.customsInfo' },
  { key: 'doms', label: 'summary.doms', kind: 'payment', info: 'form.domsInfo' },
  { key: 'paymentMethods', label: 'form.paymentMethods', kind: 'multi', opt: 'paymentMethods', info: 'form.paymentMethodsInfo' },
  { key: 'masterlist', label: 'form.masterlist', kind: 'url', span2: true, info: 'form.masterlistInfo' },
  { key: 'notes', label: 'form.notes', kind: 'textarea', span2: true, info: 'form.notesInfo' },
];

function optionsFor(opt) {
  switch (opt) {
    case 'category': return Object.keys(CAT_LABEL);
    case 'status': return Object.keys(STATUS_RANK);
    case 'paymentMethods': return PAYMENT_METHODS.concat(distinctValues('paymentMethods')).filter((v, i, a) => a.indexOf(v) === i);
    case 'members': return distinctValues('members');
    case 'group': return followedGroupNames();
    case 'comeback': return sortComebacksByReleaseDate(distinctValues('comeback'));
    case 'store': return distinctValues('store');
    case 'gom': return state.goms.map((g) => g.handle).concat(distinctValues('gom')).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a.localeCompare(b, sortLocale()));
    case 'itemType': return distinctValues('itemType');
    case 'claimType': return distinctValues('claimType');
    case 'currency': return currencyOptions();
    default: return [];
  }
}

function claimValue(claim, key) {
  if (key.includes('.')) {
    const [p, sub] = key.split('.');
    return claim?.payments?.[p]?.[sub] ?? '';
  }
  return claim?.[key] ?? '';
}

function memberFormOptions(group) {
  if (group && groupMembers(group).length) return groupMembers(group);
  if (group) return optionsFor('members');
  return [];
}

function formOptionsFor(spec, group) {
  if (spec.opt === 'members') return memberFormOptions(group);
  if (spec.opt === 'comeback') {
    if (!group) return [];
    return groupComebacks(group);
  }
  if (spec.opt === 'gom') {
    return state.goms.map((g) => g.handle).sort((a, b) => a.localeCompare(b, sortLocale()));
  }
  return optionsFor(spec.opt);
}

function catalogMissingHtml(opt, group) {
  if (opt === 'comeback' && !group) {
    return `<div class="catalog-empty">${esc(t('form.selectGroupFirst'))}</div>`;
  }
  const tab = opt === 'group' ? 'groups' : opt === 'gom' ? 'goms' : 'releases';
  let messageKey = opt === 'group' ? 'form.noGroups' : opt === 'gom' ? 'form.noGoms' : 'form.noComebacks';
  let linkKey = 'form.addHere';
  if (opt === 'group' && state.groups.length) {
    messageKey = 'form.noFollowedGroups';
    linkKey = 'form.manageHere';
  }
  const href = catalogHref(tab, opt === 'comeback' ? group : '');
  return `<div class="catalog-empty"><span>${esc(t(messageKey))}</span> <a href="${esc(href)}" target="_blank" rel="noopener">${esc(t(linkKey))}</a></div>`;
}

function catalogSelectHtml(spec, value, group) {
  const list = [...formOptionsFor(spec, group)];
  if (value && !list.includes(value)) list.push(value);
  if (!list.length) return catalogMissingHtml(spec.opt, group);
  const placeholder = spec.opt === 'group'
    ? t('form.selectGroup')
    : spec.opt === 'gom'
      ? t('form.selectGom')
      : t('form.selectComeback');
  const options = [`<option value="">${esc(placeholder)}</option>`]
    .concat(list.map((o) => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(o)}</option>`))
    .join('');
  return `<select>${options}</select>`;
}

function gomFieldHtml(value, group) {
  const missing = state.goms.length
    ? ''
    : `<div class="catalog-empty"><span>${esc(t('form.noGoms'))}</span> <a href="${esc(catalogHref('goms'))}" target="_blank" rel="noopener">${esc(t('form.manageHere'))}</a></div>`;
  return `<div class="gom-combobox">
    <input type="text" class="gom-combobox-input" value="${esc(value)}" placeholder="${esc(t('form.gomSearchPlaceholder'))}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="gom-combobox-list" />
    <div class="gom-combobox-list" id="gom-combobox-list" hidden></div>
  </div>
  ${missing}`;
}

function infoButtonHtml(infoKey) {
  if (!infoKey) return '';
  return `<button type="button" class="info-btn" aria-label="${esc(t('form.infoLabel'))}" aria-expanded="false" aria-controls="info-popover" data-info="${esc(t(infoKey))}">i</button>`;
}

function fieldLabelHtml(spec) {
  return `<span class="field-label">${esc(t(spec.label))}${spec.required ? ' *' : ''}${infoButtonHtml(spec.info)}</span>`;
}

function renderField(spec, value, group) {
  const label = fieldLabelHtml(spec);
  const cls = `field ${spec.span2 ? 'span2' : ''}`;
  let inner = '';

  if (spec.kind === 'text' || spec.kind === 'url' || spec.kind === 'number') {
    const type = spec.kind === 'url' ? 'url' : spec.kind === 'number' ? 'number' : 'text';
    const step = spec.kind === 'number' ? (spec.step || '0.01') : undefined;
    inner = `<input type="${type}" ${step ? `step="${step}"` : ''} value="${esc(value)}" />`;
  } else if (spec.kind === 'date') {
    inner = `<input type="date" value="${esc(value)}" />`;
  } else if (spec.kind === 'textarea') {
    inner = `<textarea>${esc(value)}</textarea>`;
  } else if (spec.kind === 'checkbox') {
    inner = `<input type="checkbox" ${value ? 'checked' : ''} />`;
  } else if (spec.kind === 'select') {
    const opts = formOptionsFor(spec, group);
    if (spec.opt === 'category' || spec.opt === 'status') {
      const sel = ['<option value="">—</option>']
        .concat(opts.map((o) => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(spec.opt === 'category' ? catLabel(o) : o)}</option>`))
        .join('');
      inner = `<select>${sel}</select>`;
    } else if (spec.opt === 'currency') {
      const current = value || DEFAULT_CURRENCY;
      const list = currencyOptions();
      if (!list.includes(current)) list.push(current);
      const sel = list
        .map((o) => `<option value="${esc(o)}" ${o === current ? 'selected' : ''}>${esc(o)} (${esc(currencySymbol(o))})</option>`)
        .join('');
      inner = `<select>${sel}</select>`;
    } else if (spec.opt === 'gom') {
      inner = gomFieldHtml(value, group);
    } else if (spec.opt === 'group' || spec.opt === 'comeback') {
      inner = catalogSelectHtml(spec, value, group);
    } else {
      const listId = `dl-${spec.key}`;
      inner = `<input type="text" list="${listId}" value="${esc(value)}" placeholder="${esc(t('form.freeTextPlaceholder'))}" autocomplete="off" />
        <datalist id="${listId}">${opts.map((o) => `<option value="${esc(o)}"></option>`).join('')}</datalist>`;
    }
  } else if (spec.kind === 'multi') {
    const vals = Array.isArray(value) ? value : [];
    const opts = formOptionsFor(spec, group);
    if (spec.opt === 'members' && !opts.length) {
      inner = `<div class="check-group hint">${esc(t('form.selectGroup'))}</div>`;
    } else {
      inner = `<div class="check-group">${opts
        .map((o) => `<label class="${vals.includes(o) ? 'on' : ''}" data-val="${esc(o)}">${esc(o)}</label>`)
        .join('')}</div>`;
    }
  }

  return `<div class="${cls}" data-key="${esc(spec.key)}">${label}${inner}</div>`;
}

function claimMemberRows(claim) {
  const rows = Array.isArray(claim?.memberDetails) ? claim.memberDetails : [];
  if (rows.length) {
    return rows
      .map((row) => ({
        member: String(row?.member || "").trim(),
        quantity: Math.max(1, Number(row?.quantity) || 1),
        note: String(row?.note || "").trim(),
      }))
      .filter((row) => row.member);
  }
  return (claim?.members || []).map((member) => ({
    member,
    quantity: 1,
    note: "",
  }));
}

function memberDetailOptions(group, rows = []) {
  const options = [...memberFormOptions(group)];
  for (const row of rows) {
    if (row.member && !options.includes(row.member)) options.push(row.member);
  }
  return options;
}

function memberDetailRowHtml(row, options) {
  const optionHtml = options
    .map(
      (member) =>
        `<option value="${esc(member)}" ${row.member === member ? "selected" : ""}>${esc(member)}</option>`,
    )
    .join("");
  return `<div class="member-detail-row">
    <select class="member-detail-member"><option value="">—</option>${optionHtml}</select>
    <input type="number" class="member-detail-qty" min="1" step="1" value="${row.quantity || 1}" aria-label="${esc(t("form.memberQty"))}" />
    <input type="text" class="member-detail-note" value="${esc(row.note || "")}" placeholder="${esc(t("form.memberNotePlaceholder"))}" />
    <button type="button" class="btn btn-ghost btn-sm member-detail-remove" aria-label="${esc(t("form.removeMember"))}">×</button>
  </div>`;
}

function renderMemberDetailsField(claim, group, showLabel = true) {
  const rows = claimMemberRows(claim);
  const options = memberDetailOptions(group, rows);
  const body = rows.length
    ? rows.map((row) => memberDetailRowHtml(row, options)).join("")
    : `<p class="hint">${esc(t("form.noMemberRows"))}</p>`;
  return `<div class="field span2" data-key="memberDetails">
    ${showLabel ? `<span>${esc(t("form.membersDetail"))}</span>` : ""}
    <div class="member-detail-rows" id="member-detail-rows">${body}</div>
    <button type="button" class="btn btn-ghost btn-sm" id="add-member-detail">${esc(t("form.addMember"))}</button>
  </div>`;
}

function currentMemberDetailRows() {
  return [...document.querySelectorAll("#member-detail-rows .member-detail-row")]
    .map((row) => ({
      member: row.querySelector(".member-detail-member")?.value.trim() || "",
      quantity: Math.max(1, Number(row.querySelector(".member-detail-qty")?.value) || 1),
      note: row.querySelector(".member-detail-note")?.value.trim() || "",
    }))
    .filter((row) => row.member);
}

function updateFormMemberDetails(group) {
  const container = document.getElementById("member-detail-rows");
  if (!container) return;
  const rows = currentMemberDetailRows();
  const options = memberDetailOptions(group, rows);
  const optionHtml = options
    .map((member) => `<option value="${esc(member)}">${esc(member)}</option>`)
    .join("");
  for (const row of container.querySelectorAll(".member-detail-row")) {
    const select = row.querySelector(".member-detail-member");
    if (!select) continue;
    const current = select.value;
    select.innerHTML = `<option value="">—</option>${optionHtml}`;
    if (options.includes(current)) select.value = current;
  }
}

function updateFormMembers(group) {
  const container = document.querySelector('.field[data-key="members"] .check-group');
  if (!container) return;
  const opts = memberFormOptions(group);
  if (!opts.length) {
    container.innerHTML = `<span class="hint">${esc(t('form.selectGroup'))}</span>`;
    return;
  }
  const current = [...container.querySelectorAll('label.on')].map((l) => l.dataset.val);
  const keep = current.filter((v) => opts.includes(v));
  container.innerHTML = opts.map((o) => `<label class="${keep.includes(o) ? 'on' : ''}" data-val="${esc(o)}">${esc(o)}</label>`).join('');
  for (const l of container.querySelectorAll('label')) l.addEventListener('click', () => l.classList.toggle('on'));
}

function updateFormComeback(group) {
  const field = document.querySelector('.field[data-key="comeback"]');
  if (!field) return;
  const label = field.querySelector(':scope > span');
  field.innerHTML = '';
  if (label) field.appendChild(label);
  field.insertAdjacentHTML('beforeend', catalogSelectHtml({ opt: 'comeback' }, '', group));
}

let imageKeySeq = 0;
function nextImageKey() {
  imageKeySeq += 1;
  return `img-${imageKeySeq}`;
}

function imageEntry(url) {
  return { key: nextImageKey(), url: String(url), previewUrl: String(url) };
}

function releaseImageEntries(list) {
  for (const img of list || []) {
    if (img?.previewUrl && img.previewUrl.startsWith('blob:')) URL.revokeObjectURL(img.previewUrl);
  }
}

function setClaimImages(images) {
  releaseImageEntries(state.formImages);
  state.formImages = (Array.isArray(images) ? images : []).filter(Boolean).map(imageEntry);
}

function setCollectionImages(images) {
  releaseImageEntries(state.collectionFormImages);
  state.collectionFormImages = (Array.isArray(images) ? images : []).filter(Boolean).map(imageEntry);
}

function imageCountBadge(images) {
  const count = Array.isArray(images) ? images.length : 0;
  return count > 1 ? `<span class="img-count-badge" title="${esc(t('images.count', { n: count }))}">${count}</span>` : '';
}

function imageTileHtml(img, index) {
  const isCover = index === 0;
  return `<figure class="img-tile${isCover ? ' is-cover' : ''}" data-img-key="${esc(img.key)}">
    <img src="${esc(img.previewUrl)}" alt="" loading="lazy" />
    ${
      isCover
        ? `<span class="img-tile-cover">${esc(t('images.cover'))}</span>`
        : `<button type="button" class="img-tile-action img-tile-star" data-img-action="cover" title="${esc(t('images.setCover'))}" aria-label="${esc(t('images.setCover'))}">★</button>`
    }
    <button type="button" class="img-tile-action img-tile-remove" data-img-action="remove" title="${esc(t('images.remove'))}" aria-label="${esc(t('images.remove'))}">✕</button>
  </figure>`;
}

function imageGalleryGridHtml(images) {
  if (!images.length) return `<span class="img-gallery-empty">${esc(t('images.empty'))}</span>`;
  return images.map((img, index) => imageTileHtml(img, index)).join('');
}

function imageGalleryFieldHtml(images, inputId, statusId) {
  return `<div class="field span2" data-key="image">
    ${fieldLabelHtml({ label: 'form.image', info: 'form.imageInfo' })}
    <div class="img-gallery">
      <div class="img-gallery-grid">${imageGalleryGridHtml(images)}</div>
      <div class="img-gallery-foot">
        <input type="file" accept="image/*" multiple id="${inputId}" />
        <span class="img-status" id="${statusId}"></span>
      </div>
    </div>
  </div>`;
}

function renderImageGalleryGrid(wrap, images) {
  const grid = wrap?.querySelector('.img-gallery-grid');
  if (grid) grid.innerHTML = imageGalleryGridHtml(images);
}

function bindImageGallery(wrap, getImages) {
  if (!wrap || wrap.dataset.bound) return;
  wrap.dataset.bound = '1';
  wrap.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('[data-img-action]');
    const tile = event.target.closest('[data-img-key]');
    if (actionBtn && tile) {
      event.preventDefault();
      const list = getImages();
      const index = list.findIndex((img) => img.key === tile.dataset.imgKey);
      if (index < 0) return;
      if (actionBtn.dataset.imgAction === 'remove') {
        const [removed] = list.splice(index, 1);
        if (removed?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(removed.previewUrl);
      } else if (actionBtn.dataset.imgAction === 'cover' && index > 0) {
        const [moved] = list.splice(index, 1);
        list.unshift(moved);
      }
      renderImageGalleryGrid(wrap, list);
      return;
    }
    const img = event.target.closest('img');
    if (img) {
      const list = getImages();
      const urls = list.map((entry) => entry.previewUrl);
      openLightbox(img.src, urls, Math.max(0, urls.indexOf(img.src)));
    }
  });

  const fileInput = wrap.querySelector('input[type="file"]');
  const status = wrap.querySelector('.img-status');
  fileInput?.addEventListener('change', async (event) => {
    const files = [...(event.target.files || [])];
    event.target.value = '';
    if (!files.length) return;
    let failed = false;
    for (let i = 0; i < files.length; i++) {
      if (status) {
        status.textContent =
          files.length > 1
            ? t('images.uploading', { done: i, total: files.length })
            : t('form.uploading');
      }
      try {
        const url = await uploadImage(files[i]);
        getImages().push({
          key: nextImageKey(),
          url,
          previewUrl: URL.createObjectURL(files[i]),
        });
        renderImageGalleryGrid(wrap, getImages());
      } catch (err) {
        failed = true;
        showToast(t('form.uploadError', { msg: err.message }), 'error');
      }
    }
    if (status) status.textContent = failed ? '' : t('form.uploaded');
  });
}

async function uploadImage(file) {
  const data = await api(`/api/upload?name=${encodeURIComponent(file.name)}`, {
    method: 'POST',
    body: file,
  });
  return data.url;
}

function renderImageField() {
  return imageGalleryFieldHtml(state.formImages, 'img-file', 'img-status');
}

function renderPaymentField(spec, claim) {
  const payment = claim?.payments?.[spec.key] || {};
  const symbol = currencySymbol(claim ? claimCurrency(claim) : DEFAULT_CURRENCY);
  return `<div class="field payment-field span2" data-key="${esc(spec.key)}">
    ${fieldLabelHtml(spec)}
    <div class="payment-pair">
      <label class="payment-cell">
        <span>${esc(t('form.amountLabel'))}</span>
        <input type="number" step="0.01" data-pay="amount" value="${esc(payment.amount ?? '')}" placeholder="${esc(symbol)}" />
      </label>
      <label class="payment-cell">
        <span>${esc(t('form.dateLabel'))}</span>
        <input type="date" data-pay="date" value="${esc(payment.date ?? '')}" />
      </label>
    </div>
  </div>`;
}

function renderForm(claim) {
  const group = claim ? claim.group : '';
  const renderByKey = (key) => {
    const spec = FORM_SPECS.find((item) => item.key === key);
    if (!spec) return '';
    return spec.kind === 'payment'
      ? renderPaymentField(spec, claim)
      : renderField(spec, claim ? claimValue(claim, spec.key) : '', group);
  };
  const sections = [
    {
      key: 'details',
      title: 'form.section.details',
      body: ['name', 'category', 'group', 'comeback', 'store', 'gom', 'round', 'itemType', 'claimType'].map(renderByKey).join(''),
    },
    {
      key: 'status',
      title: 'form.section.status',
      body: ['status', 'claimed', 'batchFilled'].map(renderByKey).join(''),
    },
    {
      key: 'members',
      title: 'form.section.members',
      body: renderMemberDetailsField(claim, group, false),
    },
    {
      key: 'payments',
      title: 'form.section.payments',
      body: ['currency', 'init', 'ems', 'customs', 'doms', 'paymentMethods'].map(renderByKey).join(''),
    },
    {
      key: 'other',
      title: 'form.section.other',
      body: ['masterlist'].map(renderByKey).join('') + renderImageField() + renderByKey('notes'),
    },
  ];
  const html = `<p class="form-required-hint">${esc(t('form.requiredHint'))}</p>` +
    sections
      .map((section) => `<section class="form-section" data-section="${section.key}">
      <h3 class="form-section-title">${esc(t(section.title))}</h3>
      <div class="form-grid">${section.body}</div>
    </section>`)
      .join('');
  const ff = document.getElementById('form-fields');
  ff.classList.add('form-grid');
  ff.innerHTML = hardenAutofillHtml(html);

  for (const label of document.getElementById('form-fields').querySelectorAll('.check-group label')) {
    label.addEventListener('click', () => label.classList.toggle('on'));
  }

  const memberRows = document.getElementById('member-detail-rows');
  const addMember = document.getElementById('add-member-detail');
  if (memberRows) {
    memberRows.addEventListener('click', (event) => {
      const remove = event.target.closest('.member-detail-remove');
      if (!remove) return;
      remove.closest('.member-detail-row')?.remove();
      if (!memberRows.querySelector('.member-detail-row')) {
        memberRows.innerHTML = `<p class="hint">${esc(t('form.noMemberRows'))}</p>`;
      }
    });
  }
  if (addMember && memberRows) {
    addMember.addEventListener('click', () => {
      memberRows.querySelector('.hint')?.remove();
      const groupValue = document.querySelector('.field[data-key="group"] select')?.value || '';
      const rows = currentMemberDetailRows();
      const options = memberDetailOptions(groupValue, rows);
      memberRows.insertAdjacentHTML('beforeend', memberDetailRowHtml({ member: '', quantity: 1, note: '' }, options));
    });
  }

  const groupSel = document.querySelector('.field[data-key="group"] select');
  if (groupSel) {
    groupSel.addEventListener('change', (e) => {
      const g = e.target.value;
      updateFormMemberDetails(g);
      updateFormComeback(g);
    });
  }

  const currencySel = document.querySelector('.field[data-key="currency"] select');
  if (currencySel) {
    currencySel.addEventListener('change', (event) => {
      const symbol = currencySymbol(event.target.value);
      for (const input of document.querySelectorAll('.payment-field [data-pay="amount"]')) {
        input.placeholder = symbol;
      }
    });
  }

  bindImageGallery(document.querySelector('#form-fields .img-gallery'), () => state.formImages);

  attachGomFieldHandlers();
}

function renderGomComboboxList(field, input, showAll = false) {
  const list = field.querySelector('.gom-combobox-list');
  if (!list) return;
  const raw = showAll ? '' : input.value.trim();
  const query = raw.toLowerCase();
  const handles = state.goms
    .map((gom) => gom.handle)
    .filter((handle) => !query || handle.toLowerCase().includes(query))
    .sort((a, b) => a.localeCompare(b, sortLocale()));
  const exact = state.goms.some((gom) => gom.handle.toLowerCase() === query);
  const create = !showAll && raw && !exact
    ? `<button type="button" class="gom-combobox-option gom-combobox-create" data-gom-value="${esc(raw)}" data-gom-create="1">+ ${esc(t('form.createGomFor', { handle: raw }))}</button>`
    : '';
  const options = handles
    .map((handle) => `<button type="button" class="gom-combobox-option" data-gom-value="${esc(handle)}">${esc(handle)}</button>`)
    .join('');
  const empty = !handles.length && !create
    ? `<div class="gom-combobox-empty">${esc(t('form.noGoms'))}</div>`
    : '';
  list.innerHTML = create + options + empty;
}

function attachGomFieldHandlers() {
  const field = document.querySelector('.field[data-key="gom"]');
  if (!field) return;
  const input = field.querySelector('.gom-combobox-input');
  const list = field.querySelector('.gom-combobox-list');
  if (!input || !list) return;

  const open = (showAll = false) => {
    renderGomComboboxList(field, input, showAll);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  };
  const choose = async (value, isCreate) => {
    if (isCreate) {
      close();
      try {
        const handle = await ensureGomForClaim(value, { notify: true });
        input.value = handle;
      } catch (err) {
        showToast(err.message, 'error');
        open(false);
      }
      return;
    }
    input.value = value;
    close();
  };

  input.addEventListener('focus', () => open(true));
  input.addEventListener('click', () => open(true));
  input.addEventListener('input', () => open(false));
  input.addEventListener('keydown', async (event) => {
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      const existing = state.goms.find((gom) => gom.handle.toLowerCase() === value.toLowerCase());
      if (existing) {
        input.value = existing.handle;
        close();
        return;
      }
      close();
      try {
        const handle = await ensureGomForClaim(value, { notify: true });
        input.value = handle;
      } catch (err) {
        showToast(err.message, 'error');
        open(false);
      }
    }
  });
  input.addEventListener('blur', () => setTimeout(close, 120));
  list.addEventListener('pointerdown', (event) => event.preventDefault());
  list.addEventListener('click', (event) => {
    const option = event.target.closest('[data-gom-value]');
    if (!option) return;
    choose(option.dataset.gomValue, option.dataset.gomCreate === '1');
  });
}

async function ensureGomForClaim(rawHandle, options = {}) {
  const handle = String(rawHandle || '').trim();
  if (!handle) return '';
  const existing = state.goms.find((gom) => gom.handle.toLowerCase() === handle.toLowerCase());
  if (existing) return existing.handle;
  try {
    const data = await api('/api/goms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle, notes: '' }),
    });
    const gom = data?.gom || { handle, notes: '' };
    const normalized = String(gom.handle || handle);
    if (!state.goms.some((item) => item.handle.toLowerCase() === normalized.toLowerCase())) {
      state.goms.push({ ...gom, handle: normalized });
    }
    if (typeof trackEvent === 'function') trackEvent('catalog-goms-create', 'Catalog goms created');
    if (typeof markAnalyticsActive === 'function') markAnalyticsActive();
    if (options.notify) showToast(t('toast.gomAdded'));
    return normalized;
  } catch (err) {
    if (/esistente|exists|already/i.test(err.message || '')) {
      await loadCatalogs();
      const found = state.goms.find((item) => item.handle.toLowerCase() === handle.toLowerCase());
      if (found) return found.handle;
    }
    throw err;
  }
}

function renderDetail(claim) {
  const memberRows = Array.isArray(claim.memberDetails) && claim.memberDetails.length
    ? claim.memberDetails
    : (claim.members || []).map((member) => ({ member, quantity: 1, note: "" }));
  const members = memberRows
    .map(
      (row) =>
        `${esc(row.member)} ×${row.quantity}${row.note ? ` — ${esc(row.note)}` : ""}`,
    )
    .join("<br>");
  const gom = state.goms.find((g) => g.handle === claim.gom);
  const gomText = gomLink(claim.gom) + (gom?.notes ? ` <span class="gom-note">· ${esc(gom.notes)}</span>` : '');
  const fields = [
    [t('form.group'), esc(claim.group)],
    [t('form.comeback'), esc(claim.comeback)],
    [t('form.store'), esc(claim.store)],
    [t('form.gom'), gomText],
    [t('form.members'), members],
    [t('form.round'), fmtRound(claim.round)],
    [t('form.itemType'), esc(claim.itemType)],
    [t('form.claimType'), esc(claim.claimType)],
    [t('form.currency'), esc(claimCurrency(claim))],
    [t('form.claimed'), fmtDate(claim.claimed)],
  ]
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `<div class="info-row"><span>${k}</span><b>${v}</b></div>`)
    .join('');

  const masterlist = claim.masterlist
    ? `<div class="info-row"><span>${esc(t('detail.masterlist'))}</span><b><a href="${esc(claim.masterlist)}" target="_blank" rel="noopener">${esc(t('detail.open'))}</a></b></div>`
    : '';

  const images = (claim.images || []).filter(Boolean);
  const img = images.length
    ? `<div class="detail-images">
        <img class="detail-img" src="${esc(images[0])}" alt="${esc(claim.name)}" title="${esc(t('detail.openImage'))}" />
        ${images.length > 1
          ? `<div class="detail-thumbs">${images
              .map(
                (src, index) =>
                  `<img class="detail-thumb${index === 0 ? ' on' : ''}" src="${esc(src)}" alt="${esc(claim.name)}" title="${esc(t('detail.openImage'))}" />`,
              )
              .join('')}</div>`
          : ''}
      </div>`
    : '';

  const statusOpts = ['<option value="">—</option>']
    .concat(optionsFor('status').map((o) => `<option value="${esc(o)}" ${o === claim.status ? 'selected' : ''}>${esc(o)}</option>`))
    .join('');

  const p = claim.payments || {};
  const currency = claimCurrency(claim);
  const symbol = currencySymbol(currency);
  const payRow = (label, key) => `
    <div class="quick-row">
      <label>${label}</label>
      <input type="number" step="0.01" data-key="${key}.amount" value="${esc(p[key]?.amount ?? '')}" placeholder="${esc(symbol)}" />
      <input type="date" data-key="${key}.date" value="${esc(p[key]?.date ?? '')}" />
    </div>`;

  return `
    <div class="detail-head">
      <span class="detail-name">${esc(claim.name) || esc(t('detail.noName'))}</span>
      <span class="badge ${catClass(claim.category)}">${esc(catLabel(claim.category) || catLabel('Altro'))}</span>
      <span class="badge ${statusClass(claim.status)}">${esc(claim.status || '—')}</span>
    </div>
    <div class="detail-body">
      ${img}
      <div class="info">${fields}${masterlist}</div>
    </div>
    <hr class="detail-sep" />
    <h3 class="quick-title">${esc(t('detail.quickEdit'))}</h3>
    <div class="quick">
      <div class="quick-row">
        <label>${esc(t('detail.status'))}</label>
        <select class="status-select" data-key="status">${statusOpts}</select>
        <label class="chk-inline"><input type="checkbox" data-key="batchFilled" ${claim.batchFilled ? 'checked' : ''} /> ${esc(t('form.batchFilled'))}</label>
      </div>
      ${payRow(t('summary.init'), 'init')}
      ${payRow(t('summary.ems'), 'ems')}
      ${payRow(t('summary.customs'), 'customs')}
      ${payRow(t('summary.doms'), 'doms')}
      <div class="quick-row">
        <label>${esc(t('detail.notes'))}</label>
        <textarea data-key="notes">${esc(claim.notes || '')}</textarea>
      </div>
    </div>
  `;
}

function collectQuick() {
  const payload = { db: 'unified' };
  const payments = { init: {}, ems: {}, customs: {}, doms: {} };
  const q = (key) => document.querySelector(`#modal [data-key="${key}"]`);
  payload.status = q('status').value;
  payload.batchFilled = q('batchFilled').checked;
  payload.notes = q('notes').value;
  for (const k of ['init', 'ems', 'customs', 'doms']) {
    payments[k].amount = q(`${k}.amount`).value;
    payments[k].date = q(`${k}.date`).value;
  }
  payload.payments = payments;
  return payload;
}

function collectForm() {
  const payload = { db: 'unified' };
  const payments = { init: {}, ems: {}, customs: {}, doms: {} };

  for (const spec of FORM_SPECS) {
    if (spec.kind === 'payment') {
      const field = document.querySelector(`.field[data-key="${spec.key}"]`);
      payments[spec.key].amount = field?.querySelector('[data-pay="amount"]')?.value || '';
      payments[spec.key].date = field?.querySelector('[data-pay="date"]')?.value || '';
    } else if (spec.kind === 'multi') {
      const vals = [...document.querySelectorAll(`.field[data-key="${spec.key}"] .check-group label.on`)].map((l) => l.dataset.val);
      payload[spec.key] = vals;
    } else if (spec.kind === 'checkbox') {
      payload[spec.key] = document.querySelector(`.field[data-key="${spec.key}"] input`).checked;
    } else {
      const el = document.querySelector(`.field[data-key="${spec.key}"] input, .field[data-key="${spec.key}"] select, .field[data-key="${spec.key}"] textarea`);
      const raw = el ? el.value : '';
      if (spec.key.includes('.')) {
        const [p, sub] = spec.key.split('.');
        payments[p][sub] = raw;
      } else if (spec.kind === 'number') {
        payload[spec.key] = raw === '' ? null : Number(raw);
      } else {
        payload[spec.key] = raw;
      }
    }
  }
  const memberRows = currentMemberDetailRows();
  payload.memberDetails = memberRows;
  payload.members = [...new Set(memberRows.map((row) => row.member))];
  if (state.formImages.length) payload.images = state.formImages.map((img) => img.url);
  else if (state.formMode !== 'detail') payload.images = [];
  payload.payments = payments;
  return payload;
}

function claimDraftHasContent(payload) {
  const keys = ['name', 'group', 'comeback', 'category', 'store', 'gom', 'status', 'claimed', 'round', 'itemType', 'claimType', 'masterlist', 'notes'];
  if (keys.some((key) => payload[key] !== null && payload[key] !== undefined && String(payload[key]).trim() !== '')) return true;
  if ((payload.memberDetails || []).some((row) => row.member)) return true;
  if ((payload.paymentMethods || []).length) return true;
  if ((payload.images || []).length) return true;
  for (const payment of Object.values(payload.payments || {})) {
    if (num(payment?.amount) || payment?.date) return true;
  }
  return false;
}

function clearPendingClaimImage() {
  releaseImageEntries(state.formImages);
  state.formImages = [];
}

function clearClaimDraft() {
  state.claimDraft = null;
  clearPendingClaimImage();
  document.getElementById('form-error').textContent = '';
  renderForm(null);
  const clear = document.getElementById('btn-clear-draft');
  if (clear) clear.hidden = state.formMode !== 'new';
}

function collectionDraftHasContent(payload) {
  if (payload.name) return true;
  if (payload.artist || payload.group) return true;
  if ((payload.hashtags || []).length) return true;
  if ((payload.members || []).length) return true;
  if (['shop', 'eventVenueShop', 'merchType', 'notes'].some((key) => String(payload[key] ?? '').trim())) return true;
  if (payload.quantity && Number(payload.quantity) > 1) return true;
  if (payload.round) return true;
  if (payload.releaseId) return true;
  if (payload.iso || payload.wtt || payload.wts || payload.otw) return true;
  if ((payload.images || []).length) return true;
  return false;
}

function clearPendingCollectionImage() {
  releaseImageEntries(state.collectionFormImages);
  state.collectionFormImages = [];
}

function clearCollectionDraft() {
  state.collectionDrafts[state.collectionType] = null;
  clearPendingCollectionImage();
  document.getElementById('collection-form-error').textContent = '';
  renderCollectionForm(null);
  const clear = document.getElementById('collection-clear-draft');
  if (clear) clear.hidden = false;
}

function pushModalHistory() {
  if (state.modalHistory) return;
  state.modalHistory = true;
  try {
    history.pushState({ kcModal: true }, '');
  } catch {
    state.modalHistory = false;
  }
}

function releaseModalHistory() {
  if (!state.modalHistory) return;
  state.modalHistory = false;
  state.ignorePop = true;
  try {
    history.back();
  } catch {
    state.ignorePop = false;
  }
}

function applyRouteFromLocation() {
  if (!state.user) return;
  const view = viewFromLocation();
  if (!view) return;
  if (!isViewEnabled(view)) {
    showView(homeView(), { replace: true });
    return;
  }
  showView(view, { updateHash: false });
}

function handleModalPopState() {
  if (state.ignorePop) {
    state.ignorePop = false;
    return;
  }
  if (!state.modalHistory) {
    applyRouteFromLocation();
    return;
  }
  state.modalHistory = false;
  if (!document.getElementById('collection-modal').hidden) closeCollectionModal();
  else if (!document.getElementById('modal').hidden) closeModal();
}

function setupInfoPopover() {
  const popover = document.getElementById('info-popover');
  if (!popover) return;
  const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let openBtn = null;
  let shownAt = 0;

  const hide = () => {
    if (!openBtn) return;
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn = null;
    popover.hidden = true;
  };

  const show = (btn) => {
    const text = btn?.dataset?.info;
    if (!text) return;
    if (openBtn && openBtn !== btn) openBtn.setAttribute('aria-expanded', 'false');
    openBtn = btn;
    shownAt = performance.now();
    popover.textContent = text;
    popover.hidden = false;

    const rect = btn.getBoundingClientRect();
    const margin = 10;
    const width = Math.min(280, window.innerWidth - margin * 2);
    popover.style.width = `${width}px`;
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    popover.style.left = `${left}px`;

    const below = rect.bottom + 8;
    popover.style.top = `${below}px`;
    const height = popover.offsetHeight;
    if (below + height > window.innerHeight - margin) {
      popover.style.top = `${Math.max(margin, rect.top - height - 8)}px`;
    }
    btn.setAttribute('aria-expanded', 'true');
  };

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('.info-btn');
    if (btn) {
      event.preventDefault();
      event.stopPropagation();
      if (!canHover && openBtn === btn) hide();
      else show(btn);
      return;
    }
    if (!event.target.closest('#info-popover')) hide();
  });

  document.addEventListener('focusout', (event) => {
    if (event.target.closest('.info-btn')) hide();
  });

  if (canHover) {
    document.addEventListener('mouseover', (event) => {
      const btn = event.target.closest('.info-btn');
      if (btn && btn !== openBtn) show(btn);
    });
    document.addEventListener('mouseout', (event) => {
      const btn = event.target.closest('.info-btn');
      if (btn && btn === openBtn && !event.relatedTarget?.closest?.('.info-btn')) hide();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide();
  });
  window.addEventListener('scroll', () => {
    if (performance.now() - shownAt < 400) return;
    hide();
  }, true);
  window.addEventListener('resize', hide);
}

function setupSheetGestures() {
  const closers = {
    modal: () => closeModal(),
    "collection-modal": () => closeCollectionModal(),
    "catalog-modal": () => closeCatalogModal(),
    "news-modal": () => closeNews(),
  };
  let drag = null;

  const start = (event) => {
    if (!window.matchMedia("(max-width: 640px)").matches) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("button, a, input, select, textarea")) return;
    const overlay = event.currentTarget.closest(".modal-overlay");
    const modal = overlay?.querySelector(".modal");
    if (!overlay || !modal || overlay.hidden) return;
    drag = {
      modal,
      overlay,
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      startTime: performance.now(),
      active: false,
    };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
  };

  const move = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dy = Math.max(0, event.clientY - drag.startY);
    if (!drag.active) {
      if (dy < 6) return;
      drag.active = true;
      drag.modal.style.transition = "none";
    }
    drag.lastY = event.clientY;
    if (event.cancelable) event.preventDefault();
    drag.modal.style.transform = `translateY(${dy}px)`;
    if (drag.overlay) {
      drag.overlay.style.background = `rgba(0, 0, 0, ${Math.max(0.12, 0.55 - dy / 700)})`;
    }
  };

  const end = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const current = drag;
    drag = null;
    const dy = Math.max(0, current.lastY - current.startY);
    const velocity = dy / Math.max(1, performance.now() - current.startTime);
    const shouldClose = dy > 110 || (dy > 40 && velocity > 0.55);
    current.modal.style.transition = "transform 0.22s ease";
    if (shouldClose) {
      current.modal.style.transform = "translateY(100%)";
      if (current.overlay) current.overlay.style.background = "";
      setTimeout(() => {
        const close = closers[current.overlay.id];
        if (close) close();
        current.modal.style.transform = "";
        current.modal.style.transition = "";
      }, 180);
    } else {
      current.modal.style.transform = "";
      if (current.overlay) current.overlay.style.background = "";
      setTimeout(() => { current.modal.style.transition = ""; }, 240);
    }
  };

  document.querySelectorAll(".modal").forEach((modal) => {
    let handle = modal.querySelector(".sheet-handle");
    if (!handle) {
      handle = document.createElement("div");
      handle.className = "sheet-handle";
      handle.setAttribute("aria-hidden", "true");
      modal.prepend(handle);
    }
    handle.addEventListener("pointerdown", start);
    const head = modal.querySelector(".modal-head");
    if (head) head.addEventListener("pointerdown", start);
  });

  document.addEventListener("pointermove", move, { passive: false });
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
}

function openNew() {
  state.editing = null;
  state.formMode = 'new';
  const draft = state.claimDraft;
  if (!draft) clearPendingClaimImage();
  document.getElementById('form-error').textContent = '';
  setModalTitle('modal.new');
  document.getElementById('btn-edit-all').hidden = true;
  document.getElementById('btn-duplicate').hidden = true;
  document.getElementById('btn-delete').hidden = true;
  document.getElementById('btn-clear-draft').hidden = false;
  renderForm(draft || null);
  document.getElementById('modal').hidden = false;
  pushModalHistory();
}


function openDetail(id) {
  const claim = state.claims.find((c) => c.id === id);
  if (!claim) return;
  state.editing = id;
  state.formMode = 'detail';
  clearPendingClaimImage();
  document.getElementById('form-error').textContent = '';
  setModalTitle('modal.detail');
  document.getElementById('btn-edit-all').hidden = false;
  document.getElementById('btn-duplicate').hidden = false;
  document.getElementById('btn-delete').hidden = false;
  document.getElementById('btn-clear-draft').hidden = true;
  const ff = document.getElementById('form-fields');
  ff.classList.remove('form-grid');
  ff.innerHTML = hardenAutofillHtml(renderDetail(claim));
  const detailImages = (claim.images || []).filter(Boolean);
  for (const img of document.getElementById('form-fields').querySelectorAll('.detail-img, .detail-thumb')) {
    img.addEventListener('click', () =>
      openLightbox(img.src, detailImages, Math.max(0, detailImages.indexOf(img.src))),
    );
  }
  document.getElementById('modal').hidden = false;
  pushModalHistory();
}

function openFullEdit(id) {
  const claim = state.claims.find((c) => c.id === id);
  if (!claim) return;
  state.editing = id;
  state.formMode = 'full';
  clearPendingClaimImage();
  setClaimImages(claim.images);
  document.getElementById('form-error').textContent = '';
  setModalTitle('modal.edit');
  document.getElementById('btn-edit-all').hidden = true;
  document.getElementById('btn-duplicate').hidden = true;
  document.getElementById('btn-delete').hidden = false;
  document.getElementById('btn-clear-draft').hidden = true;
  renderForm(claim);
  document.getElementById('modal').hidden = false;
  pushModalHistory();
}

function closeModal({ discard = false } = {}) {
  const modal = document.getElementById('modal');
  const wasOpen = !modal.hidden;
  if (wasOpen && state.formMode === 'new') {
    if (discard) {
      state.claimDraft = null;
      clearPendingClaimImage();
    } else {
      let payload = null;
      try {
        payload = collectForm();
      } catch {
        payload = null;
      }
      if (payload && claimDraftHasContent(payload)) {
        state.claimDraft = payload;
      } else {
        state.claimDraft = null;
        clearPendingClaimImage();
      }
    }
  } else if (wasOpen && discard) {
    clearPendingClaimImage();
  }
  modal.hidden = true;
  state.editing = null;
  const clear = document.getElementById('btn-clear-draft');
  if (clear) clear.hidden = true;
  releaseModalHistory();
}

const lightboxState = { images: [], index: 0 };

function openLightbox(source, images, index = 0) {
  const list = (Array.isArray(images) ? images : [source]).filter(Boolean);
  lightboxState.images = list.length ? list : source ? [source] : [];
  const found = lightboxState.images.indexOf(source);
  const safeIndex = Number.isInteger(index) && index >= 0 ? index : found;
  lightboxState.index = Math.max(
    0,
    Math.min(safeIndex >= 0 ? safeIndex : 0, lightboxState.images.length - 1),
  );
  renderLightbox();
  document.getElementById('lightbox').hidden = false;
}

function renderLightbox() {
  const { images, index } = lightboxState;
  document.getElementById('lightbox-img').src = images[index] || '';
  const multi = images.length > 1;
  const prev = document.getElementById('lightbox-prev');
  const next = document.getElementById('lightbox-next');
  const count = document.getElementById('lightbox-count');
  prev.hidden = !multi;
  next.hidden = !multi;
  count.hidden = !multi;
  if (multi) count.textContent = `${index + 1} / ${images.length}`;
}

function lightboxStep(delta) {
  const { images } = lightboxState;
  if (images.length < 2) return;
  lightboxState.index = (lightboxState.index + delta + images.length) % images.length;
  renderLightbox();
}

function closeLightbox() {
  document.getElementById('lightbox').hidden = true;
  lightboxState.images = [];
  lightboxState.index = 0;
}

async function saveForm() {
  const isDetail = state.formMode === 'detail';
  const editing = Boolean(state.editing);
  const payload = isDetail ? collectQuick() : collectForm();
  if (!isDetail && (!payload.name || !payload.name.trim())) {
    document.getElementById('form-error').textContent = t('form.required');
    return;
  }
  const btn = document.getElementById('btn-save');
  btn.disabled = true;
  try {
    if (!isDetail && payload.gom) {
      const gomInput = document.querySelector('.field[data-key="gom"] .gom-combobox-input');
      const typedGom = String(gomInput?.value || payload.gom || '').trim();
      if (typedGom) {
        payload.gom = await ensureGomForClaim(typedGom);
        if (gomInput) gomInput.value = payload.gom;
      }
    }
    if (state.editing) {
      await api(`/api/claims/${state.editing}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      await api('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
  } catch (err) {
    document.getElementById('form-error').textContent = err.message;
    btn.disabled = false;
    return;
  }

  trackEvent(editing ? 'claim-update' : 'claim-create', editing ? 'Claim updated' : 'Claim created');
  markAnalyticsActive();
  closeModal({ discard: true });
  showToast(t('toast.claimSaved'));
  try {
    await loadClaims();
    renderAll();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

// ---------------- Export / Elimina / Duplica ----------------

function flatClaim(c) {
  return {
    name: c.name, group: c.group, comeback: c.comeback, category: c.category,
    shop: c.store, gom: c.gom, status: c.status,
    members: (c.members || []).join('; '),
    memberDetails: (c.memberDetails || []).map((row) => `${row.member} ×${row.quantity}${row.note ? ` — ${row.note}` : ''}`).join('\n'),
    round: c.round ?? '', itemType: c.itemType ?? '', claimType: c.claimType ?? '',
    currency: claimCurrency(c),
    init: c.payments?.init?.amount ?? '', initDate: c.payments?.init?.date ?? '',
    ems: c.payments?.ems?.amount ?? '', emsDate: c.payments?.ems?.date ?? '',
    customs: c.payments?.customs?.amount ?? '', customsDate: c.payments?.customs?.date ?? '',
    doms: c.payments?.doms?.amount ?? '', domsDate: c.payments?.doms?.date ?? '',
    batchFilled: c.batchFilled ? t('common.yes') : '',
    paymentMethods: (c.paymentMethods || []).join('; '),
    masterlist: c.masterlist ?? '', claimed: c.claimed ?? '', notes: c.notes ?? '',
  };
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const cols = ['name', 'group', 'comeback', 'category', 'shop', 'gom', 'status', 'members', 'memberDetails', 'round', 'itemType', 'claimType', 'currency', 'init', 'initDate', 'ems', 'emsDate', 'customs', 'customsDate', 'doms', 'domsDate', 'batchFilled', 'paymentMethods', 'masterlist', 'claimed', 'notes'];
  const header = cols.join(',');
  const rows = state.claims.map((c) => {
    const f = flatClaim(c);
    return cols.map((k) => csvCell(f[k])).join(',');
  });
  downloadFile('k-claims.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  trackEvent('export-csv', 'Export CSV');
  markAnalyticsActive();
}

function exportJSON() {
  downloadFile('k-claims.json', JSON.stringify(state.claims, null, 2), 'application/json;charset=utf-8');
  trackEvent('export-json', 'Export JSON');
  markAnalyticsActive();
}

async function importCSV(file) {
  const text = await file.text();
  const result = await api('/api/claims/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csv: text }),
  });
  await loadClaims();
  renderAll();
  trackEvent('import-csv', 'Import CSV');
  markAnalyticsActive();
  showToast(t('toast.imported', { n: result.imported }));
}

async function downloadBackup() {
  try {
    const backup = await api('/api/backup');
    downloadFile('k-claims-backup.json', JSON.stringify(backup, null, 2), 'application/json;charset=utf-8');
    trackEvent('backup-download', 'Backup download');
    markAnalyticsActive();
    showToast(t('toast.backupDownloaded'));
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function restoreBackup(file) {
  const text = await file.text();
  let backup;
  try {
    backup = JSON.parse(text);
  } catch {
    showToast(t('toast.backupInvalid'), 'error');
    return;
  }
  const ok = await confirmDialog(t('confirm.restoreBackup'), { danger: true, okText: t('data.backupRestore') });
  if (!ok) return;
  try {
    const result = await api('/api/backup/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ backup }),
    });
    await loadAll();
    renderAll();
    renderSettings();
    trackEvent('backup-restore', 'Backup restore');
    markAnalyticsActive();
    const restored = result.restored || {};
    showToast(t('toast.backupRestored', {
      claims: restored.claims || 0,
      groups: restored.groups || 0,
      goms: restored.goms || 0,
      releases: restored.releases || 0,
      albums: restored.albums || 0,
      photocards: restored.photocards || 0,
    }));
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteClaim() {
  if (!state.editing) return;
  const claim = state.claims.find((c) => c.id === state.editing);
  const name = claim?.name || t('confirm.thisClaim');
  const ok = await confirmDialog(t('confirm.moveTrash', { name }), { danger: true, okText: t('confirm.moveTrashOk') });
  if (!ok) return;
  try {
    await api(`/api/claims/${state.editing}`, { method: 'DELETE' });
  } catch (err) {
    document.getElementById('form-error').textContent = err.message;
    return;
  }
  trackEvent('claim-delete', 'Claim deleted');
  markAnalyticsActive();
  closeModal({ discard: true });
  try {
    await loadClaims();
    renderAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openDuplicate(id) {
  const claim = state.claims.find((c) => c.id === id);
  if (!claim) return;
  state.editing = null;
  state.formMode = 'new';
  clearPendingClaimImage();
  document.getElementById('form-error').textContent = '';
  setModalTitle('modal.duplicate');
  document.getElementById('btn-edit-all').hidden = true;
  document.getElementById('btn-duplicate').hidden = true;
  document.getElementById('btn-delete').hidden = true;
  document.getElementById('btn-clear-draft').hidden = false;
  renderForm(claim);
  document.getElementById('modal').hidden = false;
  pushModalHistory();
}

// ---------------- Tabs gruppo / Cestino ----------------

function renderGroupTabs() {
  const container = document.getElementById('group-tabs');
  const groups = claimGroupNames();
  if (!groups.length) {
    container.style.display = 'none';
    container.innerHTML = '';
    state.filters.group = '';
    return;
  }
  const cur = state.filters.group;
  const currentExists =
    cur && groups.some((group) => group.toLowerCase() === cur.toLowerCase());
  if (cur && !currentExists) state.filters.group = '';
  container.style.display = 'flex';
  const active = state.filters.group;
  const tabs = [`<button class="gtab${!active ? ' on' : ''}" data-g="">${esc(t('table.all'))}</button>`]
    .concat(groups.map((g) => `<button class="gtab${active && active.toLowerCase() === g.toLowerCase() ? ' on' : ''}" data-g="${esc(g)}">${esc(g)}</button>`))
    .join('');
  container.innerHTML = tabs;
  container.querySelectorAll('.gtab').forEach((b) => b.addEventListener('click', () => {
    state.filters.group = b.dataset.g;
    renderGroupTabs();
    renderFilters();
    renderTable();
    updateFilterUI();
  }));
}

function renderTrashTable() {
  const area = document.getElementById('trash-area');
  if (!state.trash.length) {
    area.innerHTML = `<p class="count">${esc(t('trash.empty'))}</p>`;
    return;
  }
  const rows = state.trash.map((c) => `
    <tr>
      <td>${esc(c.name)}</td>
      <td>${esc(c.group || '')}</td>
      <td>${esc(catLabel(c.category) || '')}</td>
      <td>${esc(c.status || '')}</td>
      <td>${esc(c.deletedAt ? fmtDate(String(c.deletedAt).slice(0, 10)) : '')}</td>
      <td class="row-actions">
        <button class="btn btn-ghost btn-sm" data-act="restore" data-id="${esc(c.id)}">${esc(t('trash.restore'))}</button>
        <button class="btn btn-danger btn-sm" data-act="perm" data-id="${esc(c.id)}">${esc(t('trash.delete'))}</button>
      </td>
    </tr>`).join('');
  area.innerHTML = `<table id="claims-table"><thead><tr><th>${esc(t('col.name'))}</th><th>${esc(t('col.group'))}</th><th>${esc(t('col.type'))}</th><th>${esc(t('col.status'))}</th><th>${esc(t('trash.table.eliminated'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
  area.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.id;
    if (b.dataset.act === 'perm') {
      const ok = await confirmDialog(t('confirm.permanent'), { danger: true, okText: t('confirm.permanentOk') });
      if (!ok) return;
    }
    try {
      const url = b.dataset.act === 'restore' ? `/api/claims/${id}/restore` : `/api/claims/${id}/permanent`;
      await api(url, { method: b.dataset.act === 'restore' ? 'POST' : 'DELETE' });
      await loadClaims();
      renderTrashTable();
      renderAll();
      showToast(b.dataset.act === 'restore' ? t('toast.claimRestored') : t('toast.claimDeleted'));
    } catch (err) {
      showToast(err.message, 'error');
    }
  }));
}

// ---------------- Init ----------------

function renderStats() {
  renderSummary();
  renderDashboard();
}

function renderClaims() {
  renderHomeSummary();
  renderGroupTabs();
  renderFilters();
  renderTable();
  updateFilterUI();
}

function renderAll() {
  renderStats();
  renderClaims();
}

async function init() {
  if (!KC_DEMO_MODE && 'serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
  document.getElementById('auth-form').addEventListener('submit', submitAuth);
  document.getElementById('public-setup-form').addEventListener('submit', submitPublicSetup);
  ['setup-name', 'setup-token', 'setup-page'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', saveSetupDraft);
  });
  document.getElementById('btn-public-disconnect').addEventListener('click', disconnectPublicNotion);
  document.getElementById('btn-public-qr').addEventListener('click', showPublicQr);
  document.getElementById('btn-public-qr-hide').addEventListener('click', hidePublicQr);
  document.getElementById('btn-news').addEventListener('click', () => openNews(true));
  document.getElementById('support-send').addEventListener('click', sendSupport);
  document.getElementById('news-close').addEventListener('click', closeNews);
  document.getElementById('news-ok').addEventListener('click', closeNews);
  document.getElementById('news-modal').addEventListener('click', (event) => {
    if (event.target === document.getElementById('news-modal')) closeNews();
  });
  document.getElementById('btn-logout').addEventListener('click', logout);
  document.querySelectorAll('#main-tabs [data-workspace]').forEach((button) => {
    button.addEventListener('click', () => {
      showView(button.dataset.workspace === 'collection' ? 'collection' : 'dashboard');
    });
  });
  document.querySelectorAll('#claims-subtabs [data-view]').forEach((button) => {
    button.addEventListener('click', () => showView(button.dataset.view));
  });
  document.querySelectorAll('#settings-page-tabs .stab').forEach((button) => {
    button.addEventListener('click', () => {
      showView(button.dataset.settingsTab === 'catalogs' ? 'catalogs' : 'settings');
    });
  });
  const brand = document.getElementById('brand-home');
  const goHome = () => {
    closeMenus();
    showView(homeView());
  };
  brand.addEventListener('click', goHome);
  brand.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      goHome();
    }
  });
  document.addEventListener('click', closeMenus);
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.menu-wrap')) closeMenus();
  });
  document.addEventListener('scroll', closeMenus, { capture: true, passive: true });
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  const backToTop = document.getElementById('btn-back-to-top');
  backToTop.addEventListener('click', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  document.getElementById('btn-help').addEventListener('click', openHelpPage);
  document.getElementById('btn-help-back').addEventListener('click', closeProfilePage);
  document.getElementById('btn-settings').addEventListener('click', openProfilePage);
  document.getElementById('btn-back').addEventListener('click', closeProfilePage);
  document.getElementById('profile-save-name').addEventListener('click', saveProfileName);
  document.querySelectorAll('.catalog-tabs .stab').forEach((b) => b.addEventListener('click', () => switchCatalogTab(b.dataset.tab)));
  document.getElementById('btn-catalog-add').addEventListener('click', () => openCatalogModal(null));
  document.getElementById('catalog-search').addEventListener('input', (e) => {
    state.catalog.search = e.target.value;
    renderCatalogTable();
  });
  document.getElementById('catalog-modal-close').addEventListener('click', closeCatalogModal);
  document.getElementById('catalog-cancel').addEventListener('click', closeCatalogModal);
  document.getElementById('catalog-save').addEventListener('click', saveCatalogItem);
  document.getElementById('catalog-delete').addEventListener('click', deleteCatalogItem);
  document.getElementById('catalog-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('catalog-modal')) closeCatalogModal();
  });
  document.getElementById('support-send').addEventListener('click', sendSupport);
  document.querySelectorAll('.collection-tabs .stab').forEach((b) => b.addEventListener('click', () => {
    state.collectionTab = b.dataset.collectionTab;
    state.collectionFilters.search = '';
    document.getElementById('collection-search').value = '';
    setCollectionSelectMode(false);
    resetCollectionFilters();
  }));
  document.getElementById('btn-collection-select').addEventListener('click', () => {
    setCollectionSelectMode(!state.collectionSelectMode);
  });
  document.getElementById('btn-collection-select-all').addEventListener('click', collectionSelectAllFiltered);
  document.getElementById('btn-collection-select-none').addEventListener('click', collectionSelectNone);
  document.getElementById('btn-collection-select-cancel').addEventListener('click', () => {
    setCollectionSelectMode(false);
  });
  document.getElementById('btn-collection-create-template').addEventListener('click', openTemplateEditor);
  document.getElementById('collection-search').addEventListener('input', (e) => {
    state.collectionFilters.search = e.target.value.toLowerCase();
    renderCollection();
  });
  document.getElementById('btn-collection-filters').addEventListener('click', toggleCollectionFilters);
  document.getElementById('btn-collection-reset-filters').addEventListener('click', () => {
    state.collectionFiltersOpen = false;
    resetCollectionFilters();
  });
  document.getElementById('collection-modal-close').addEventListener('click', closeCollectionModal);
  document.getElementById('collection-cancel').addEventListener('click', closeCollectionModal);
  document.getElementById('collection-clear-draft').addEventListener('click', clearCollectionDraft);
  document.getElementById('collection-save').addEventListener('click', saveCollection);
  document.getElementById('collection-delete').addEventListener('click', deleteCollectionItem);
  document.getElementById('collection-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('collection-modal')) closeCollectionModal();
  });
  document.querySelectorAll('#theme-options .theme-opt').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.theme)));
  document.querySelectorAll('#lang-options .theme-opt').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  document.querySelectorAll('#mode-options .theme-opt').forEach((b) => b.addEventListener('click', () => savePreferences({ mode: b.dataset.mode })));
  document.querySelectorAll('#home-options .theme-opt').forEach((b) => b.addEventListener('click', () => savePreferences({ home: b.dataset.home })));
  document.querySelectorAll('#icon-color-options [data-icon-color]').forEach((b) => b.addEventListener('click', () => {
    applyIconColor(b.dataset.iconColor);
    showToast(t('toast.iconColorUpdated'));
  }));
  document.getElementById('btn-install').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('btn-install').hidden = true;
  });

  const newButton = document.getElementById('btn-new');
  newButton.addEventListener('click', (event) => {
    event.stopPropagation();
    const kinds = availableNewKinds();
    if (kinds.length === 1) {
      closeMenus();
      openNewKind(kinds[0]);
      return;
    }
    const menu = document.getElementById('new-menu');
    const willShow = menu.hidden;
    closeMenus();
    menu.hidden = !willShow;
    newButton.setAttribute('aria-expanded', String(willShow));
  });
  document.querySelectorAll('#new-menu [data-new]').forEach((button) => {
    button.addEventListener('click', () => {
      closeMenus();
      openNewKind(button.dataset.new);
    });
  });
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('btn-clear-draft').addEventListener('click', clearClaimDraft);
  document.getElementById('btn-save').addEventListener('click', saveForm);
  document.getElementById('btn-edit-all').addEventListener('click', () => {
    if (state.editing) openFullEdit(state.editing);
  });
  document.getElementById('btn-delete').addEventListener('click', deleteClaim);
  document.getElementById('btn-duplicate').addEventListener('click', () => {
    if (state.editing) openDuplicate(state.editing);
  });
  document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
  document.getElementById('btn-export-json').addEventListener('click', exportJSON);
  document.getElementById('btn-import').addEventListener('click', () => {
    document.getElementById('import-file').click();
  });
  document.getElementById('import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importCSV(file);
    } catch (err) {
      showToast(err.message, 'error');
    }
    e.target.value = '';
  });
  document.getElementById('btn-backup-download').addEventListener('click', downloadBackup);
  document.getElementById('btn-backup-restore').addEventListener('click', () => {
    document.getElementById('backup-file').click();
  });
  document.getElementById('backup-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await restoreBackup(file);
    } catch (err) {
      showToast(err.message, 'error');
    }
    e.target.value = '';
  });
  document.getElementById('btn-filters').addEventListener('click', toggleFilters);
  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    state.filtersOpen = false;
    resetFilters();
  });
  document.getElementById('stats-month').addEventListener('change', (e) => {
    state.dashMonth = e.target.value;
    renderSummary();
    renderDashboard();
  });
  document.getElementById('btn-stats-claims').addEventListener('click', viewPeriodClaims);
  const periodChip = document.getElementById('period-chip');
  if (periodChip) {
    periodChip.addEventListener('click', () => {
      state.filters.period = '';
      renderTable();
      updateFilterUI();
    });
  }
  document.getElementById('filter-due').addEventListener('change', (e) => {
    state.filters.due = e.target.checked;
    renderTable();
    updateFilterUI();
  });
  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal')) closeModal();
  });
  setupSheetGestures();
  setupInfoPopover();
  watchAutofill();
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev').addEventListener('click', () => lightboxStep(-1));
  document.getElementById('lightbox-next').addEventListener('click', () => lightboxStep(1));
  document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target === document.getElementById('lightbox')) closeLightbox();
  });
  const lightboxEl = document.getElementById('lightbox');
  let lightboxTouchX = null;
  let lightboxTouchY = null;
  lightboxEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      lightboxTouchX = e.touches[0].clientX;
      lightboxTouchY = e.touches[0].clientY;
    },
    { passive: true },
  );
  lightboxEl.addEventListener(
    'touchend',
    (e) => {
      if (lightboxTouchX == null) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - lightboxTouchX;
      const dy = touch.clientY - lightboxTouchY;
      lightboxTouchX = null;
      lightboxTouchY = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        lightboxStep(dx < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );
  document.addEventListener('keydown', (e) => {
    const lightboxOpen = !document.getElementById('lightbox').hidden;
    if (lightboxOpen) {
      if (e.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        lightboxStep(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        lightboxStep(1);
        return;
      }
    }
    if (e.key === 'Escape') {
      closeCollectionModal();
      closeCatalogModal();
      closeNews();
    }
  });
  window.addEventListener('popstate', handleModalPopState);
  document.getElementById('search').addEventListener('input', (e) => {
    state.filters.search = e.target.value.toLowerCase();
    renderTable();
  });
  document.querySelectorAll('.view-switcher .view-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      try { localStorage.setItem(CLAIMS_VIEW_KEY, state.view); } catch {}
      renderTable();
    });
  });

  document.documentElement.lang = currentLang;
  refreshMoney();
  applyTranslations();
  updateAuthModeText();
  renderThemeOptions();
  renderLangOptions();

  if (KC_DEMO_MODE) {
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) logoutBtn.hidden = true;
    await enterDemoApp();
    return;
  }

  if (KC_PUBLIC_MODE) {
    document.getElementById('btn-logout').hidden = true;
    const qrConfig = setupConfigFromHash();
    if (qrConfig !== null) {
      history.replaceState(null, '', location.pathname + location.search);
      if (qrConfig === undefined) {
        showPublicSetup();
        document.getElementById('public-setup-error').textContent =
          t('setup.qrImportError');
        return;
      }
      try {
        await enterPublicApp(qrConfig);
        trackEvent('setup-complete', 'Setup completed');
        clearSetupDraft();
      } catch (err) {
        clearPublicConfig();
        showPublicSetup();
        document.getElementById('public-setup-error').textContent =
          err.message || t('setup.qrImportError');
      }
      return;
    }
    const config = readPublicConfig();
    if (!config) {
      showPublicSetup();
      return;
    }
    try {
      await enterPublicApp(config);
    } catch (err) {
      clearPublicConfig();
      showPublicSetup();
      document.getElementById('public-setup-error').textContent =
        err.message || t('auth.error');
    }
    return;
  }

  const user = await checkSession();
  if (!user) {
    showAuth();
    return;
  }
  showApp(user);
  showAppLoader('common.loading');
  try {
    await loadClaims();
    renderClaims();
    await loadCatalogs();
    await ensureGroups();
    renderAll();
    renderCatalogs();
    if (!applyCatalogDeepLink()) {
      const routed = viewFromLocation();
      const target = routed && isViewEnabled(routed) ? routed : homeView();
      showView(target, { updateHash: false });
      setViewRoute(target, { replace: true });
      maybeShowNews();
    }
  } finally {
    hideAppLoader();
  }
}

init().catch((err) => {
  document.getElementById('summary').innerHTML = `<div class="card total"><div class="label">${esc(t('common.error'))}</div><div class="value" style="font-size:16px">${esc(err.message)}</div></div>`;
});
