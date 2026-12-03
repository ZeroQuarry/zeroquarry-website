#!/usr/bin/env node
/* Consent behaviour for the analytics that runs on zeroquarry.com.
 *
 * The banner has three outcomes and each has to be observably different:
 *
 *   no choice yet  -> GA4 in the cookieless, signal-free reduced mode
 *   accepted       -> GA4 in the full configuration, cookies included
 *   declined       -> GA4 never loads
 *
 * and accepting after a reduced load has to actually upgrade the
 * configuration, otherwise "Accept All" grants nothing.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.join(__dirname, '..', 'cookie-consent.js');
const HOSTNAME = 'zeroquarry.com';
const MEASUREMENT_ID = 'G-ZRT44MWJT1';

let failures = 0;

function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok   ${name}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

/* Run cookie-consent.js in a sandbox and hand back what GA was asked to do. */
function run({ priorChoice = null, cookies = {} } = {}) {
  const gtagCalls = [];
  // A minimal cookie jar. A hard-coded '' made every cookie purge a silent
  // no-op here, which is how a module-scope purge of the accepted visitor's
  // identity cookies shipped unnoticed. Expired writes delete; Domain, Path
  // and the rest are accepted and ignored (one jar for the whole host).
  const jar = new Map(Object.entries(cookies));
  const head = { scripts: [], appendChild(node) { head.scripts.push(node); } };
  const localStore = new Map();
  if (priorChoice) localStore.set('zeroquarry_cookie_consent', priorChoice);

  const document = {
    currentScript: {
      dataset: {
        analyticsId: MEASUREMENT_ID,
        posthogKey: 'phc_test',
        posthogHost: 'https://events.zeroquarry.com',
        posthogUiHost: 'https://us.posthog.com',
      },
      getAttribute: () => null,
    },
    readyState: 'complete',
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    },
    set cookie(value) {
      const [pair, ...attrs] = String(value).split(';');
      const eq = pair.indexOf('=');
      const name = pair.slice(0, eq).trim();
      const val = pair.slice(eq + 1).trim();
      const expired = attrs.some((a) => /^\s*expires=thu, 01 jan 1970/i.test(a))
        || attrs.some((a) => /^\s*max-age=0\s*$/i.test(a));
      if (expired) jar.delete(name);
      else jar.set(name, val);
    },
    forms: {},
    getElementById: () => null,
    createElement: () => ({ id: '', innerHTML: '', addEventListener() {}, remove() {},
      setAttribute() {}, getAttribute: () => null, closest: () => null }),
    head,
    body: { appendChild() {} },
    getElementsByTagName: () => [{ parentNode: { insertBefore() {} } }],
    addEventListener() {},
    querySelectorAll: () => [],
  };

  const window = {
    location: new URL(`https://${HOSTNAME}/`),
    localStorage: {
      getItem: (k) => (localStore.has(k) ? localStore.get(k) : null),
      setItem: (k, v) => localStore.set(k, v),
      removeItem: (k) => localStore.delete(k),
    },
    sessionStorage: { getItem: () => null, setItem() {} },
  };
  // gtag is created by cookie-consent.js itself; record every call it makes.
  window.gtag = function (...args) { gtagCalls.push(args); };

  const context = {
    console, URL, URLSearchParams, setTimeout, document, window,
    gaConsentTest: true,
  };
  window.window = window;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(SRC, 'utf8'), context);

  // These are getters, not snapshots: the upgrade/decline assertions below
  // mutate the sandbox after run() has already returned, so a value copied at
  // return time would report the pre-mutation state and pass or fail wrongly.
  return {
    gtagCalls,
    get configs() {
      return gtagCalls
        .filter(([cmd]) => cmd === 'config')
        .map(([, id, cfg]) => ({ id, cfg }));
    },
    get gaDisable() { return window[`ga-disable-${MEASUREMENT_ID}`]; },
    get gtagScriptRequested() {
      return head.scripts.some((s) => String(s.src || '').includes('googletagmanager.com'));
    },
    // The consent stub queues every method call as [name, ...args] onto the
    // window.posthog array itself (only init() lands on ._i), so this sees
    // set_config / opt_in_capturing / opt_out_capturing the loader asked for.
    get posthogCalls() {
      return Array.isArray(window.posthog) ? window.posthog.filter(Array.isArray) : [];
    },
    store: localStore,
    jar,
    api: window.zeroQuarryCookieConsent,
    marketing: window.zeroQuarryMarketing,
  };
}

function pageEvents(r, name) {
  const ga = r.gtagCalls.filter(([cmd, n]) => cmd === 'event' && n === name).map(([, , p]) => p);
  const ph = r.posthogCalls.filter(([cmd, n]) => cmd === 'capture' && n === name).map(([, , p]) => p);
  return { ga, ph };
}

console.log('no prior choice -> GA4 runs reduced and cookieless');
{
  const r = run();
  check('exactly one config', r.configs.length === 1, `got ${r.configs.length}`);
  const cfg = (r.configs[0] || {}).cfg || {};
  check('client_storage is "none"', cfg.client_storage === 'none', JSON.stringify(cfg.client_storage));
  check('google signals off', cfg.allow_google_signals === false);
  check('ad personalisation off', cfg.allow_ad_personalization_signals === false);
  check('ip anonymised', cfg.anonymize_ip === true);
  check('no cookie_domain while reduced', cfg.cookie_domain === undefined, JSON.stringify(cfg.cookie_domain));
  check('gtag.js requested', r.gtagScriptRequested);
  check('pageview still counted (config sent)', r.configs.length === 1);
}

console.log('\nprior accepted -> GA4 runs in the full configuration');
{
  const r = run({ priorChoice: 'accepted' });
  const cfg = (r.configs[0] || {}).cfg || {};
  check('exactly one config', r.configs.length === 1, `got ${r.configs.length}`);
  check('cookies allowed (no client_storage none)', cfg.client_storage === undefined,
        JSON.stringify(cfg.client_storage));
  check('cookie_domain is zeroquarry.com', cfg.cookie_domain === 'zeroquarry.com');
  check('ip anonymised', cfg.anonymize_ip === true);
  // A fresh full init already has persistence and the cross-subdomain
  // cookie; the mid-session upgrade call below is only for a page that
  // started in the consent-free mode.
  check('fresh full init queues no set_config',
        !r.posthogCalls.some(([op]) => op === 'set_config'));
}

console.log('\nprior accepted -> the identity cookies survive the page load');
{
  // The consent cookie is what the console and every page read first.
  const r = run({
    cookies: {
      zq_analytics_consent: 'accepted',
      _ga: 'GA1.1.111.222',
      [`_ga_${MEASUREMENT_ID.slice(2)}`]: 'GS1.1.333',
      ph_phc_test_posthog: '%7B%22distinct_id%22%3A%22abc%22%7D',
    },
  });
  check('consent read from the cookie (full config)', r.configs.length === 1
    && (r.configs[0].cfg || {}).client_storage === undefined);
  check('_ga survives', r.jar.get('_ga') === 'GA1.1.111.222', JSON.stringify([...r.jar.keys()]));
  check('_ga_<id> survives', r.jar.has(`_ga_${MEASUREMENT_ID.slice(2)}`));
  check('ph_* survives', r.jar.has('ph_phc_test_posthog'));
  check('ga-disable lifted', r.gaDisable === false);
}

console.log('\nno prior choice -> nothing written to the device, stale identity purged');
{
  const r = run({ cookies: { _ga: 'GA1.1.stale', ph_phc_test_posthog: 'stale' } });
  check('stale _ga purged', !r.jar.has('_ga'));
  check('stale ph_* purged', !r.jar.has('ph_phc_test_posthog'));
  // opt_in_capturing() persists an opt-in flag to localStorage.
  check('PostHog opt_in_capturing not called before a choice',
    !r.posthogCalls.some(([op]) => op === 'opt_in_capturing'),
    JSON.stringify(r.posthogCalls.map(([op]) => op)));
  check('no consent choice stored', r.store.size === 0 && !r.jar.has('zq_analytics_consent'));
}

console.log('\nprior declined -> GA4 never loads');
{
  const r = run({ priorChoice: 'declined' });
  check('no config call', r.configs.length === 0, `got ${r.configs.length}`);
  check('gtag.js not requested', !r.gtagScriptRequested);
  check('ga-disable set', r.gaDisable === true);
}

console.log('\naccepting after a reduced load actually upgrades');
{
  const r = run();
  r.api.accept();
  check('two configs now', r.configs.length === 2, `got ${r.configs.length}`);
  const upgraded = (r.configs[1] || {}).cfg || {};
  // The reduced config already sent this page's page_view.
  check('upgrade does not count the page view again', upgraded.send_page_view === false,
        JSON.stringify(upgraded.send_page_view));
  check('PostHog opted in once accepted',
        r.posthogCalls.some(([op]) => op === 'opt_in_capturing'));
  check('upgrade drops client_storage none', upgraded.client_storage === undefined,
        JSON.stringify(upgraded.client_storage));
  check('upgrade sets cookie_domain', upgraded.cookie_domain === 'zeroquarry.com');
  check('choice recorded as accepted', r.store.get('zeroquarry_cookie_consent') === 'accepted');
  // PostHog was initialised with disable_persistence before the banner was
  // answered, so consent alone switches nothing — the identity this visitor
  // got on this page only ever reaches the console (or the next page) if
  // persistence and the cross-subdomain cookie are turned back on here.
  const setConfig = r.posthogCalls.find(([op]) => op === 'set_config');
  check('upgrade re-enables persistence mid-session',
        Boolean(setConfig) && setConfig[1].disable_persistence === false,
        JSON.stringify(setConfig ? setConfig[1] : null));
  check('upgrade enables the cross-subdomain cookie',
        Boolean(setConfig) && setConfig[1].cross_subdomain_cookie === true,
        JSON.stringify(setConfig ? setConfig[1] : null));
}

console.log('\ndeclining after a reduced load switches GA4 off');
{
  const r = run();
  r.api.decline();
  check('choice recorded as declined', r.store.get('zeroquarry_cookie_consent') === 'declined');
  check('ga-disable set', r.gaDisable === true);
}
{
  const r = run({ priorChoice: 'accepted', cookies: { zq_analytics_consent: 'accepted' } });
  r.jar.set('_ga', 'GA1.1.written-after-accept');
  r.api.decline();
  check('decline purges identity cookies', !r.jar.has('_ga'));
}

console.log('\nreset() withdraws a stored choice');
{
  const r = run({ priorChoice: 'accepted', cookies: { zq_analytics_consent: 'accepted' } });
  r.jar.set('_ga', 'GA1.1.after-accept');
  r.api.reset();
  check('consent cookie removed', !r.jar.has('zq_analytics_consent'), JSON.stringify([...r.jar]));
  check('stored choice removed', !r.store.has('zeroquarry_cookie_consent'));
  check('GA4 stopped on this page', r.gaDisable === true);
  check('PostHog opted out on this page', r.posthogCalls.some(([op]) => op === 'opt_out_capturing'));
  check('identity cookies purged', !r.jar.has('_ga'));
  r.api.accept();
  check('a later accept on the same page lifts the kill switch', r.gaDisable === false);
}

console.log('\npage events (connect.js) follow the consent state');
{
  const r = run();
  const sent = r.marketing.track('connect_command_copied',
    { harness: 'cursor', step: 'add_server', command: 'cursor-json' });
  const { ga, ph } = pageEvents(r, 'connect_command_copied');
  check('accepted for an allowlisted name', sent === true);
  check('counted in GA4 reduced mode before a choice', ga.length === 1, JSON.stringify(r.gtagCalls));
  check('counted in PostHog reduced mode before a choice', ph.length === 1, JSON.stringify(r.posthogCalls));
  check('carries the allowlisted properties',
    ga[0] && ga[0].harness === 'cursor' && ga[0].step === 'add_server'
      && ga[0].command === 'cursor-json' && ga[0].source_path === '/',
    JSON.stringify(ga[0]));
}
{
  const r = run();
  const sent = r.marketing.track('request_scan_submitted', {});
  check('a non-connect_ name is refused', sent === false);
  check('and nothing is sent for it', pageEvents(r, 'request_scan_submitted').ga.length === 0);
  r.marketing.track('connect_link_shared',
    { method: 'Someone@Example.com', email: 'someone@example.com', harness: 'chatgpt' });
  const [props] = pageEvents(r, 'connect_link_shared').ga;
  check('free-form values are dropped', props && props.method === undefined, JSON.stringify(props));
  check('unknown keys are dropped', props && props.email === undefined, JSON.stringify(props));
  check('valid values on the same event survive', props && props.harness === 'chatgpt');
}
{
  const r = run({ priorChoice: 'declined' });
  r.marketing.track('connect_harness_selected', { harness: 'chatgpt' });
  const { ga, ph } = pageEvents(r, 'connect_harness_selected');
  check('declined -> no GA4 page event', ga.length === 0, JSON.stringify(r.gtagCalls));
  check('declined -> no PostHog page event', ph.length === 0);
}

console.log('');
if (failures) {
  console.error(`${failures} consent check(s) failed`);
  process.exit(1);
}
console.log('all consent checks passed');