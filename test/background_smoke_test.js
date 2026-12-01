/* ProxyFaMega — background wiring smoke test (node).
   Loads the real Chromium MV3 service worker (src/background/chromium.js) in a
   VM with an importScripts shim and a full chrome mock, then drives it the
   way the browser would: startup, storage changes, and the message router.
   v2.1.0: the 100riVPN module is gone — this also verifies that it is REALLY
   gone (no alarms, no arman routes) and that legacy VPN data is purged. */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const nodeCrypto = require('crypto');

const SRC = path.join(__dirname, '..', 'src');

let failures = 0, passes = 0;
function ok(cond, name) {
  if (cond) { console.log('  ✓', name); passes++; }
  else { console.error('  ✗ FAIL:', name); failures++; }
}

function makeWorker(opts) {
  opts = opts || {};
  const captured = { alarms: [], notifications: [], tabs: [], messages: [], requests: [] };
  const storage = Object.assign({}, opts.storage || {});

  const listeners = {
    onInstalled: [], onStartup: [], onMessage: [], onCommand: [], onClicked: [],
    storageOnChanged: [], menusOnClicked: [],
  };

  const storageArea = {
    get(keys, cb) {
      const ks = Array.isArray(keys) ? keys : [keys];
      const out = {};
      ks.forEach(k => { if (storage[k] !== undefined) out[k] = JSON.parse(JSON.stringify(storage[k])); });
      if (cb) Promise.resolve().then(() => cb(out));
      return Promise.resolve(out);
    },
    set(obj, cb) { Object.assign(storage, JSON.parse(JSON.stringify(obj))); if (cb) Promise.resolve().then(() => cb()); return Promise.resolve(); },
    remove(keys, cb) {
      (Array.isArray(keys) ? keys : [keys]).forEach(k => { delete storage[k]; });
      if (cb) Promise.resolve().then(() => cb());
      return Promise.resolve();
    },
  };

  const chromeApi = {
    runtime: {
      lastError: null,
      sendMessage(msg, cb) { captured.messages.push(msg); if (cb) Promise.resolve().then(() => cb(undefined)); },
      onMessage: { addListener: fn => listeners.onMessage.push(fn) },
      onInstalled: { addListener: fn => listeners.onInstalled.push(fn) },
      onStartup: { addListener: fn => listeners.onStartup.push(fn) },
      openOptionsPage(cb) { if (cb) Promise.resolve().then(() => cb()); },
      getURL: p => 'chrome-extension://pfm/' + p,
    },
    storage: {
      local: storageArea,
      sync: storageArea,
      onChanged: { addListener: fn => listeners.storageOnChanged.push(fn) },
    },
    proxy: { settings: { set(value, cb) { captured.lastProxy = value; if (cb) Promise.resolve().then(() => cb()); }, onChange: { addListener: fn => (listeners.proxyOnChanged = (listeners.proxyOnChanged || []).concat(fn)) } } },
    privacy: { network: { webRTCIPHandlingPolicy: { set(v, cb) { captured.webRtc = v; if (cb) Promise.resolve().then(() => cb()); } } } },
    alarms: { create(name, spec) { captured.alarms.push({ name, spec }); }, onAlarm: { addListener: fn => listeners.onAlarm = (listeners.onAlarm || []).concat(fn) } },
    notifications: { create(a, b, c) { captured.notifications.push(b || a); const cb = c || (typeof b === 'function' ? b : null); if (cb) Promise.resolve().then(() => cb()); } },
    contextMenus: {
      removeAll(cb) { if (cb) Promise.resolve().then(() => cb()); },
      create(spec) { },
      onClicked: { addListener: fn => listeners.menusOnClicked.push(fn) },
    },
    commands: { onCommand: { addListener: fn => listeners.onCommand.push(fn) } },
    tabs: { create(spec, cb) { captured.tabs.push(spec); if (cb) Promise.resolve().then(() => cb({ id: 55 })); return { id: 55 }; } },
    action: { setBadgeText() {}, setBadgeBackgroundColor() {}, setTitle() {} },
    i18n: { getMessage: k => k },
  };

  const routes = opts.routes || {};
  async function fetchMock(url, init) {
    init = init || {};
    captured.requests.push({ url, method: init.method || 'GET', body: init.body || '', headers: init.headers || {} });
    const key = (init.method || 'GET') + ' ' + url;
    for (const k of Object.keys(routes)) {
      if (key.indexOf(k) === 0) {
        const r = routes[k];
        const o = typeof r === 'function' ? r(url, init) : r;
        if (o.reject) return Promise.reject(new TypeError('Failed to fetch (simulated net error)'));
        return Promise.resolve({
          status: o.status || 200,
          text: () => Promise.resolve(o.body || ''),
          json: () => Promise.resolve(JSON.parse(o.body || 'null')),
          headers: { get: n => (o.headers || {})[n] != null ? String(o.headers[n]) : null },
        });
      }
    }
    return Promise.resolve({ status: 404, text: () => Promise.resolve(''), headers: { get: () => null } });
  }

  const sandbox = {
    console, Promise, Date, Math, JSON, RegExp, Object, Array, String, Number, Boolean, Error,
    setTimeout: (fn, ms) => setTimeout(fn, ms >= 900 ? 8 : ms), clearTimeout, setInterval, clearInterval,
    performance: { now: () => Date.now() },
    URL, URLSearchParams, TextEncoder, TextDecoder, AbortController,
    crypto: nodeCrypto.webcrypto,
    btoa: s => Buffer.from(s, 'binary').toString('base64'),
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    fetch: fetchMock,
    chrome: chromeApi,
    importScripts: function () {
      for (const f of arguments) {
        vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), sandbox, { filename: f });
      }
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'background/chromium.js'), 'utf8'), sandbox, { filename: 'background/chromium.js' });

  return {
    sandbox, captured, storage, listeners, routes,
    message(msg) {
      return new Promise(resolve => {
        let replied = false;
        for (const fn of listeners.onMessage) {
          const ret = fn(msg, { tab: msg._tab || undefined }, res => { replied = true; resolve(res); });
          if (ret === true) { /* async */ }
        }
        setTimeout(() => { if (!replied) resolve(undefined); }, 400);
      });
    },
  };
}

async function main() {
  console.log('— background service worker (chromium.js, full load) —');

  /* a fresh install: exactly the three v2.5 alarms (update check + watchdog + geo/tz refresh) */
  const w = makeWorker({
    routes: {
      'GET https://www.gstatic.com/generate_204': { status: 204, body: '' },
    },
  });
  for (const fn of w.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 250));

  const alarmNames = [...new Set(w.captured.alarms.map(a => a.name))].sort(); /* real chrome.alarms replaces by name */
  ok(alarmNames.length === 3 && alarmNames[0] === 'pfm-geo' && alarmNames[1] === 'pfm-update' && alarmNames[2] === 'pfm-watch',
    'exactly three alarms: pfm-update + pfm-watch + pfm-geo (VPN renewal alarm stays gone)');
  const updAlarm = w.captured.alarms.find(a => a.name === 'pfm-update');
  const watchAlarm = w.captured.alarms.find(a => a.name === 'pfm-watch');
  const geoAlarm = w.captured.alarms.find(a => a.name === 'pfm-geo');
  ok(updAlarm && updAlarm.spec.periodInMinutes === 360, 'update check runs every 6 hours');
  ok(watchAlarm && watchAlarm.spec.periodInMinutes === 2, 'kill-switch watchdog probes every 2 minutes');
  ok(geoAlarm && geoAlarm.spec.periodInMinutes === 30, 'geo/timezone-mask refresh runs every 30 minutes');
  ok(w.listeners.onAlarm && w.listeners.onAlarm.length === 1, 'one alarm listener is registered');
  ok(w.captured.webRtc && w.captured.webRtc.value === 'disable_non_proxied_udp', 'WebRTC shield applies disable_non_proxied_udp at startup');

  /* message routing: the classic messages still work */
  const res1 = await w.message({ type: 'get-state' });
  ok(res1 && res1.ok === true && res1.state && res1.state.settings, 'the classic get-state message still works');

  const resV = await w.message({ type: 'arman-get' });
  ok(resV && resV.ok === false, 'an arman-* message now answers ok:false (the module is truly removed)');

  const resL = await w.message({ type: 'test-latency' });
  ok(resL && resL.ok === true && typeof resL.ms === 'number', 'the latency test works through the router');

  /* the proxy switch still drives chrome.proxy — with Iran-direct ON (default)
     a fixed profile routes via PAC so Iranian sites can go direct */
  const res5 = await w.message({ type: 'switch', mode: 'profile', profileId: 'hiddify' });
  ok(res5 && res5.ok === true, 'switching to a profile works');
  let pv = w.captured.lastProxy && w.captured.lastProxy.value;
  ok(pv && pv.mode === 'pac_script' && pv.pacScript.data.includes('digikala.com'),
    'Iran direct (default ON) -> fixed profile routes through PAC with Iranian domains direct');

  /* Iran direct OFF -> classic fixed_servers pointing at the SOCKS port */
  const resIr = await w.message({ type: 'update-state', mutator: { setSetting: { key: 'iranDirect', value: false } } });
  ok(resIr && resIr.ok === true && resIr.state.settings.iranDirect === false, 'the popup can toggle iranDirect off via update-state');
  pv = w.captured.lastProxy && w.captured.lastProxy.value;
  ok(pv && pv.mode === 'fixed_servers' &&
    pv.rules.singleProxy.host === '127.0.0.1' && pv.rules.singleProxy.port === 12334 && pv.rules.singleProxy.scheme === 'socks5',
    'with Iran OFF and no exceptions, the browser proxy points at the Hiddify SOCKS port 12334 (fixed_servers)');

  /* per-site exceptions: a fixed profile WITH exceptions switches to PAC routing */
  const wExc = makeWorker({
    storage: {
      'pfm:state': {
        applied: true,
        mode: 'profile',
        currentProfileId: 'hiddify',
        settings: { lang: 'fa' },
        profiles: [
          { id: 'hiddify', name: 'Hiddify', protocol: 'socks5', host: '127.0.0.1', port: 12334, color: 'g2', icon: '🛡️', builtIn: true, desc: { fa: '', en: '' }, bypass: [] },
          { id: 'tor', name: 'Tor', protocol: 'socks5', host: '127.0.0.1', port: 9050, color: 'g11', icon: '🧅', builtIn: true, desc: { fa: '', en: '' }, bypass: [] },
        ],
        exceptions: {
          enabled: true,
          rules: [
            { id: 'x1', type: 'domain', pattern: '*.ir', action: 'direct', enabled: true },
            { id: 'x2', type: 'domain', pattern: '*.youtube.com', action: 'tor', enabled: true },
          ],
        },
        autoSwitch: { defaultAction: 'direct', rules: [] },
      },
    },
    routes: {},
  });
  for (const fn of wExc.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 300));
  const pvx = wExc.captured.lastProxy && wExc.captured.lastProxy.value;
  ok(pvx && pvx.mode === 'pac_script', 'a fixed profile + exceptions routes through a PAC script');
  const pacData = pvx && pvx.pacScript && pvx.pacScript.data || '';
  ok(pacData.includes('return "DIRECT";') && pacData.includes('*.ir'), 'the PAC script routes the *.ir exception direct');
  ok(pacData.includes('SOCKS5 127.0.0.1:9050'), 'the PAC script routes the youtube exception through the Tor profile');
  ok(pacData.includes('return "SOCKS5 127.0.0.1:12334";'), 'the PAC script falls back to the active Hiddify profile');

  /* without exceptions the classic fixed_servers mode is used */
  const resNoExc = await w.message({ type: 'switch', mode: 'auto', profileId: undefined });
  ok(resNoExc && resNoExc.ok === true, 'switching to auto works');
  const resBack = await w.message({ type: 'switch', mode: 'profile', profileId: 'tor' });
  ok(resBack && resBack.ok === true, 'switching back to a profile works');
  const pv2 = w.captured.lastProxy && w.captured.lastProxy.value;
  ok(pv2 && pv2.mode === 'fixed_servers' && pv2.rules.singleProxy.port === 9050,
    'with no exceptions and Iran OFF the plain fixed_servers mode is used (Tor 9050)');

  /* the popup quick-exception mutation message round-trips */
  const resExc = await w.message({ type: 'update-state', mutator: { addException: { pattern: '*.aparat.com', action: 'direct' } } });
  ok(resExc && resExc.ok === true && resExc.state.exceptions.rules.some(r => r.pattern === '*.aparat.com'),
    'the update-state message adds a per-site exception');
  const pv3 = w.captured.lastProxy && w.captured.lastProxy.value;
  ok(pv3 && pv3.mode === 'pac_script' && pv3.pacScript.data.includes('*.aparat.com'),
    'adding an exception flips the active profile into PAC routing immediately');
  const resRm = await w.message({ type: 'update-state', mutator: { removeExceptionId: resExc.state.exceptions.rules[0].id } });
  ok(resRm && resRm.ok === true, 'removing an exception via update-state works');

  /* legacy v2.0.0 VPN data: tokens must not linger in storage */
  const w2 = makeWorker({
    storage: {
      'pfm:arman': { accounts: [{ id: 'a1', email: 'x@y.z', tokens: { access_token: 'at-x', refresh_token: 'rt-x' } }] },
    },
    routes: {},
  });
  for (const fn of w2.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 400));
  ok(w2.storage['pfm:arman'] === undefined, 'legacy VPN data (pfm:arman) is purged on browser startup');

  const w3 = makeWorker({
    storage: {
      'pfm:arman': { accounts: [{ id: 'a1', email: 'x@y.z', tokens: { access_token: 'at-x' } }] },
    },
    routes: {},
  });
  for (const fn of w3.listeners.onInstalled) fn({ reason: 'update' });
  await new Promise(r => setTimeout(r, 400));
  ok(w3.storage['pfm:arman'] === undefined, 'legacy VPN data (pfm:arman) is purged on extension update');

  /* ---- v2.4: GitHub update checker ---- */
  const wUpd = makeWorker({
    storage: {
      'pfm:state': { applied: true, mode: 'profile', currentProfileId: 'hiddify', settings: { lang: 'fa', notifications: false, autoUpdate: true } },
    },
    routes: {
      'GET https://api.github.com/repos/100ri-ir/ProxyFaMega/releases/latest': {
        status: 200,
        body: JSON.stringify({
          tag_name: 'v9.9.9',
          html_url: 'https://github.com/100ri-ir/ProxyFaMega/releases/tag/v9.9.9',
          assets: [
            { name: 'ProxyFaMega-v9.9.9-chrome.zip', browser_download_url: 'https://github.com/100ri-ir/ProxyFaMega/releases/download/v9.9.9/ProxyFaMega-v9.9.9-chrome.zip' },
            { name: 'ProxyFaMega-v9.9.9-firefox.zip', browser_download_url: 'https://github.com/100ri-ir/ProxyFaMega/releases/download/v9.9.9/ProxyFaMega-v9.9.9-firefox.zip' },
          ],
        }),
      },
    },
  });
  for (const fn of wUpd.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 300));
  const resChk = await wUpd.message({ type: 'check-update' });
  ok(resChk && resChk.ok === true && resChk.update && resChk.update.latest === '9.9.9' && resChk.update.newer === true,
    'check-update hits the GitHub API and detects v9.9.9 as newer');
  ok(resChk.update.asset && resChk.update.asset.endsWith('ProxyFaMega-v9.9.9-chrome.zip'),
    'the update asset points at the per-browser chrome zip');
  ok(wUpd.storage['pfm:update'] && wUpd.storage['pfm:update'].latest === '9.9.9', 'update info is cached in storage');
  const resGet = await wUpd.message({ type: 'get-update' });
  ok(resGet && resGet.ok === true && resGet.update && resGet.update.latest === '9.9.9', 'get-update returns the cached info');

  /* same-version check: not newer, no banner */
  const wSame = makeWorker({
    routes: {
      'GET https://api.github.com/repos/100ri-ir/ProxyFaMega/releases/latest': {
        status: 200,
        body: JSON.stringify({ tag_name: 'v' + '2.5.0', html_url: 'x', assets: [] }),
      },
    },
  });
  for (const fn of wSame.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 250));
  const resSame = await wSame.message({ type: 'check-update' });
  ok(resSame && resSame.ok === true && resSame.update && resSame.update.newer === false, 'same version -> not newer');

  /* API rate-limited -> atom feed fallback */
  const wAtom = makeWorker({
    routes: {
      'GET https://api.github.com/repos/100ri-ir/ProxyFaMega/releases/latest': { status: 403, body: '' },
      'GET https://github.com/100ri-ir/ProxyFaMega/releases.atom': {
        status: 200,
        body: '<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><entry><id>tag:github.com,2008:Repository/1/v9.8.0</id><title>v9.8.0</title><link href="https://github.com/100ri-ir/ProxyFaMega/releases/tag/v9.8.0"/></entry></feed>',
      },
    },
  });
  for (const fn of wAtom.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 250));
  const resAtom = await wAtom.message({ type: 'check-update' });
  ok(resAtom && resAtom.ok === true && resAtom.update && resAtom.update.latest === '9.8.0' && resAtom.update.newer === true,
    'API 403 -> falls back to the releases.atom feed and still detects the new version');

  /* ---- v2.5: exit-IP / geo intelligence (ipwho.is with trace fallback) ---- */
  const wIp = makeWorker({
    routes: {
      'GET https://www.cloudflare.com/cdn-cgi/trace': {
        status: 200,
        body: 'fl=abc\nip=203.0.113.7\nts=1\nh=example.com\nvisit_scheme=https\nuag=\ncolo=AMS\nsliver=none\nhttp=http/2\nloc=NL\ntls=TLSv1.3\n',
      },
    },
  });
  for (const fn of wIp.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 250));
  const resIp = await wIp.message({ type: 'ip-check' });
  ok(resIp && resIp.ok === true && resIp.ip === '203.0.113.7' && resIp.cc === 'NL',
    'ip-check falls back to the Cloudflare trace and returns ip + country code');

  /* ipwho.is: full geo (country/city/ISP/timezone) + the timezone mask */
  const wGeo = makeWorker({
    storage: {
      'pfm:state': {
        applied: true, mode: 'profile', currentProfileId: 'hiddify',
        settings: { lang: 'fa', tzMask: true },
        profiles: [
          { id: 'hiddify', name: 'Hiddify', protocol: 'socks5', host: '127.0.0.1', port: 12334, color: 'g2', icon: 'shield-halved', builtIn: true, desc: { fa: '', en: '' }, bypass: [] },
        ],
      },
    },
    routes: {
      'GET https://ipwho.is/': {
        status: 200,
        body: JSON.stringify({
          ip: '203.0.113.9', success: true, country: 'Germany', country_code: 'DE',
          city: 'Frankfurt', connection: { isp: 'Hetzner Online GmbH' },
          timezone: { id: 'Europe/Berlin' },
        }),
      },
    },
  });
  for (const fn of wGeo.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 250));
  const resGeo = await wGeo.message({ type: 'ip-check' });
  ok(resGeo && resGeo.ok === true && resGeo.ip === '203.0.113.9' && resGeo.cc === 'DE' &&
    resGeo.city === 'Frankfurt' && resGeo.isp === 'Hetzner Online GmbH' && resGeo.tz === 'Europe/Berlin',
    'ip-check returns the full geo (IP, country, city, ISP, timezone) from ipwho.is');
  ok(wGeo.storage['pfm:geo'] && wGeo.storage['pfm:geo'].cc === 'DE', 'geo result is cached in storage');
  ok(wGeo.storage['pfm:tzmask'] && wGeo.storage['pfm:tzmask'].tz === 'Europe/Berlin',
    'while proxied with tzMask on, the exit timezone is published for the content script');
  /* turning the proxy off must withdraw the mask */
  await wGeo.message({ type: 'switch', mode: 'direct' });
  await new Promise(r => setTimeout(r, 250));
  ok(wGeo.storage['pfm:tzmask'] === undefined, 'switching to direct withdraws the timezone mask');
  const resCached = await wGeo.message({ type: 'get-geo' });
  ok(resCached && resCached.ok === true && resCached.geo && resCached.geo.cc === 'DE', 'get-geo returns the cached geo');

  /* ---- v2.4: kill-switch watchdog flips the DOWN state ---- */
  const wDown = makeWorker({
    storage: {
      'pfm:state': {
        applied: true, mode: 'profile', currentProfileId: 'hiddify',
        settings: { lang: 'fa', notifications: false, killSwitch: true },
        profiles: [
          { id: 'hiddify', name: 'Hiddify', protocol: 'socks5', host: '127.0.0.1', port: 12334, color: 'g2', icon: 'shield-halved', builtIn: true, desc: { fa: '', en: '' }, bypass: [] },
        ],
      },
    },
    routes: {
      'GET https://www.gstatic.com/generate_204': { reject: true },  /* net-level failure = proxy down */
      'GET https://cp.cloudflare.com/generate_204': { reject: true },
    },
  });
  for (const fn of wDown.listeners.onStartup) fn();
  await new Promise(r => setTimeout(r, 300));
  ok(wDown.listeners.onAlarm && wDown.listeners.onAlarm.length === 1, 'watchdog alarm listener present');
  for (const fn of wDown.listeners.onAlarm) fn({ name: 'pfm-watch' });
  await new Promise(r => setTimeout(r, 300));
  ok(wDown.storage['pfm:down'] && wDown.storage['pfm:down'].down === true, 'failed probes flip the kill-switch DOWN flag');
  const resDown = await wDown.message({ type: 'get-state' });
  ok(resDown && resDown.ok === true && resDown.down === true, 'get-state reports down=true so the popup can warn');
  /* recovery: endpoints work again -> flag clears */
  wDown.routes['GET https://www.gstatic.com/generate_204'] = { status: 204, body: '' };
  wDown.routes['GET https://cp.cloudflare.com/generate_204'] = { status: 204, body: '' };
  /* the update-check fetches must not interfere with the watchdog verdict */
  wDown.routes['GET https://api.github.com/repos/100ri-ir/ProxyFaMega/releases/latest'] = { reject: true };
  wDown.routes['GET https://github.com/100ri-ir/ProxyFaMega/releases.atom'] = { reject: true };
  for (const fn of wDown.listeners.onAlarm) fn({ name: 'pfm-watch' });
  await new Promise(r => setTimeout(r, 300));
  ok(wDown.storage['pfm:down'] && wDown.storage['pfm:down'].down === false, 'a successful probe clears the DOWN flag');

  console.log('— summary —');
  console.log(`  ${passes} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
