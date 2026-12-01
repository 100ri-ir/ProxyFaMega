/* ProxyFaMega — background service worker (Chromium MV3: Chrome / Edge / Brave ...)
   v2.5: static toolbar icon (no text badge), exit-IP geo intelligence, timezone
   mask for anti-detection, forced update check on every browser start,
   kill-switch watchdog, WebRTC shield, Iran-direct routing. */
'use strict';

importScripts(
  'common/fa-icons.js',
  'common/constants.js',
  'common/i18n.js',
  'common/defaults.js',
  'common/matcher.js',
  'common/storage.js',
  'common/theme.js'
);

var state = null;
var MENU_CONTEXT = 'action'; /* MV3 toolbar */
var badgeApi = chrome.action || chrome.browserAction;
var downFlag = false;        /* kill switch: the active proxy is unreachable */
var lastProxyApplyAt = 0;    /* anti-tamper: ignore echoes of our own proxy set */
var badgeCleared = false;    /* v2.5: wipe any text badge left over from v2.4 once */

function log() {
  var args = Array.prototype.slice.call(arguments);
  args.unshift('[ProxyFaMega]');
  console.log.apply(console, args);
}

function reloadState() {
  return Store.load().then(function (st) {
    state = st;
    i18n.setLang(st.settings.lang || 'fa');
    return loadDownFlag().then(function () { return st; });
  });
}

function loadDownFlag() {
  return new Promise(function (resolve) {
    try {
      chrome.storage.local.get([PFM.KEY_DOWN], function (res) {
        if (chrome.runtime.lastError) return resolve();
        var d = res && res[PFM.KEY_DOWN];
        downFlag = !!(d && d.down);
        resolve();
      });
    } catch (e) { resolve(); }
  });
}

function setDown(flag) {
  if (downFlag === flag) return;
  downFlag = flag;
  try {
    chrome.storage.local.set({ [PFM.KEY_DOWN]: { down: flag, at: Date.now() } }, function () { chrome.runtime.lastError; });
  } catch (e) { /* ignore */ }
}

function applyAll() {
  if (!state) return;
  applyProxy();
  clearBadgeOnce();
  updateToolbarIcon();
  rebuildMenus();
  applyPrivacy();
  ensureAlarms();
  refreshTzMask();
}

/* ---------------- proxy ---------------- */
function expectedProxyMode(st) {
  if (!st.applied || st.mode === 'system') return 'system';
  if (st.mode === 'direct') return 'direct';
  if (st.mode === 'auto') return 'pac_script';
  if (st.mode === 'profile') return profileNeedsPac(st) ? 'pac_script' : 'fixed_servers';
  return 'system';
}

function applyProxy() {
  var value;
  if (!state.applied || state.mode === 'system') {
    value = { mode: 'system' };
  } else if (state.mode === 'direct') {
    value = { mode: 'direct' };
  } else if (state.mode === 'profile') {
    var p = findProfile(state, state.currentProfileId);
    if (p) {
      if (profileNeedsPac(state)) {
        /* per-site exceptions / Iran-direct need per-URL routing -> PAC script */
        value = {
          mode: 'pac_script',
          pacScript: { data: buildPacForProfile(state), mandatory: false },
        };
      } else {
        var proto = protoById(p.protocol);
        value = {
          mode: 'fixed_servers',
          rules: {
            singleProxy: { scheme: proto.chrome, host: p.host, port: p.port },
            bypassList: profileBypassList(state, p),
          },
        };
      }
    } else {
      value = { mode: 'direct' };
    }
  } else if (state.mode === 'auto') {
    value = {
      mode: 'pac_script',
      pacScript: { data: buildPac(state), mandatory: false },
    };
  } else {
    value = { mode: 'system' };
  }
  try {
    chrome.proxy.settings.set({ value: value, scope: 'regular' }, function () {
      if (chrome.runtime.lastError) log('proxy set error:', chrome.runtime.lastError.message);
    });
    lastProxyApplyAt = Date.now();
  } catch (e) {
    log('proxy exception:', e);
  }
}

/* anti-tamper: if something else (another extension / policy / user) reverts
   our proxy settings while a proxied mode is active, put them right back. */
function watchProxySettings() {
  try {
    if (!chrome.proxy.settings || !chrome.proxy.settings.onChange) return;
    chrome.proxy.settings.onChange.addListener(function (ev) {
      if (!state || !state.applied) return;
      if (Date.now() - lastProxyApplyAt < 2000) return; /* echo of our own set() */
      var want = expectedProxyMode(state);
      var got = ev && ev.value && ev.value.mode;
      if (got === want) return;
      log('proxy settings changed externally (', got, ') — re-applying', want);
      applyProxy();
    });
  } catch (e) { /* older engines */ }
}

/* ---------------- anti-leak: WebRTC shield ---------------- */
function applyPrivacy() {
  try {
    if (!chrome.privacy || !chrome.privacy.network || !chrome.privacy.network.webRTCIPHandlingPolicy) return;
    var on = !!(state && state.settings && state.settings.webRtcShield);
    /* disable_non_proxied_udp = no UDP leaves the machine outside the proxy
       (blocks the classic WebRTC local/public IP leak) */
    chrome.privacy.network.webRTCIPHandlingPolicy.set({ value: on ? 'disable_non_proxied_udp' : 'default' }, function () {
      chrome.runtime.lastError; /* enterprise policy may block this — fine */
    });
  } catch (e) { /* ignore */ }
}

/* ---------------- toolbar icon ----------------
   v2.6: the icon ANSWERS "am I connected?" — when a specific profile is
   active, the toolbar shows THAT profile's own glyph painted live on the
   brand squircle (canvas -> imageData); any other mode (direct / system /
   auto-without-profile / off) shows the default ProxyFaMega icon.
   Still NO text badge — glyphs only. */
function clearBadgeOnce() {
  if (badgeCleared) return;
  badgeCleared = true;
  try {
    badgeApi.setBadgeText({ text: '' });
  } catch (e) { /* ignore */ }
}

var lastIconKey = ''; /* debounce repaints between state changes */

function activeIconProfile(st) {
  if (!st || !st.applied) return null;
  if (st.mode === 'profile') return findProfile(st, st.currentProfileId);
  if (st.mode === 'auto' && st.autoSwitch) {
    var da = st.autoSwitch.defaultAction;
    if (da && da !== 'direct' && da !== 'system') return findProfile(st, da);
  }
  return null;
}

function updateToolbarIcon() {
  try {
    var p = activeIconProfile(state);
    var key = p ? ('p:' + p.id + ':' + migrateProfileIcon(p.icon) + ':' + p.color)
                : 'default';
    if (key === lastIconKey) return;
    lastIconKey = key;
    if (!p || typeof faIconImageData !== 'function') {
      badgeApi.setIcon({ path: {
        16: 'assets/icons/icon16.png',
        32: 'assets/icons/icon32.png',
        48: 'assets/icons/icon48.png',
        128: 'assets/icons/icon128.png',
      } });
      return;
    }
    var sizes = [16, 32, 128];
    var imgs = {};
    var ok = true;
    for (var i = 0; i < sizes.length; i++) {
      var d = faIconImageData(migrateProfileIcon(p.icon), sizes[i], p.color);
      if (!d) { ok = false; break; }
      imgs[sizes[i]] = d;
    }
    if (!ok || !badgeApi.setIcon) {
      lastIconKey = '';
      return;
    }
    badgeApi.setIcon({ imageData: imgs });
  } catch (e) { /* keep whatever icon is set */ }
}

/* ---------------- context menus ---------------- */
var menusBuilt = false;

function rebuildMenus() {
  if (!state || !chrome.contextMenus) return;
  try {
    chrome.contextMenus.removeAll(function () {
      chrome.runtime.lastError;
      var checkedMode = function (m) { return state.applied && state.mode === m; };
      chrome.contextMenus.create({ id: 'pfm-direct', title: i18n.t('menu.direct'), type: 'radio', checked: checkedMode('direct'), contexts: [MENU_CONTEXT] });
      chrome.contextMenus.create({ id: 'pfm-system', title: i18n.t('menu.system'), type: 'radio', checked: checkedMode('system'), contexts: [MENU_CONTEXT] });
      chrome.contextMenus.create({ id: 'pfm-auto', title: i18n.t('menu.auto'), type: 'radio', checked: checkedMode('auto'), contexts: [MENU_CONTEXT] });
      chrome.contextMenus.create({ type: 'separator', id: 'pfm-sep', contexts: [MENU_CONTEXT] });
      state.profiles.forEach(function (p) {
        chrome.contextMenus.create({
          id: 'pfm-p:' + p.id,
          title: p.name,
          type: 'radio',
          checked: state.applied && state.mode === 'profile' && state.currentProfileId === p.id,
          contexts: [MENU_CONTEXT],
        });
      });
      menusBuilt = true;
    });
  } catch (e) {
    log('menu error:', e);
  }
}

/* ---------------- switching ---------------- */
function doSwitch(mode, profileId, silent) {
  return Store.switchMode(state, { mode: mode, profileId: profileId }).then(function (r) {
    state = r.state;
    applyProxy();
    rebuildMenus();
    refreshTzMask();
    broadcast();
    if (!silent && state.settings.notifications) notifySwitch();
    return state;
  });
}

function notifySwitch() {
  var info = effectiveInfo(state, function (fa, en) { return (state.settings.lang === 'fa') ? fa : en; });
  try {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
      title: PFM.NAME,
      message: i18n.t('notify.switched', { name: info.label }),
    }, function () { chrome.runtime.lastError; });
  } catch (e) { /* ignore */ }
}

function broadcast() {
  try {
    chrome.runtime.sendMessage({ type: 'state-changed', state: state }, function () { chrome.runtime.lastError; });
  } catch (e) { /* no listener */ }
}

/* small state mutations sent by the popup (quick per-site exceptions, toggles) */
var SETTING_WHITELIST = ['iranDirect', 'webRtcShield', 'killSwitch', 'autoUpdate', 'notifications', 'tzMask'];

function applyStateMutator(st, m) {
  if (!st || !m || typeof m !== 'object') return { error: 'bad-mutator' };
  if (!st.exceptions || typeof st.exceptions !== 'object') st.exceptions = { enabled: true, rules: [] };
  if (!Array.isArray(st.exceptions.rules)) st.exceptions.rules = [];
  if (m.addException) {
    var pattern = String(m.addException.pattern || '').trim();
    if (pattern) {
      st.exceptions.rules = st.exceptions.rules.filter(function (r) { return r.pattern !== pattern; });
      st.exceptions.rules.unshift({
        id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        type: 'domain', pattern: pattern, action: m.addException.action || 'direct', enabled: true,
      });
      st.exceptions.enabled = true;
    }
  }
  if (m.removeExceptionId) {
    st.exceptions.rules = st.exceptions.rules.filter(function (r) { return r.id !== m.removeExceptionId; });
  }
  if (m.setSetting) {
    var key = m.setSetting.key;
    if (SETTING_WHITELIST.indexOf(key) !== -1) st.settings[key] = m.setSetting.value;
  }
  if (m.addIranDomain) {
    var dom = String(m.addIranDomain).trim().toLowerCase().replace(/^www\./, '').replace(/^\*\./, '');
    if (dom && st.settings.iranExtra.indexOf(dom) === -1 && IRAN_DIRECT_DOMAINS.indexOf(dom) === -1) {
      st.settings.iranExtra.push(dom);
    }
  }
  return { ok: true };
}

/* ---------------- network probes ---------------- */
function fetchWithTimeout(url, ms) {
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, ms || 5000);
  return fetch(url, { cache: 'no-store', signal: ctrl.signal }).then(function (r) {
    clearTimeout(timer);
    return r;
  }, function (err) {
    clearTimeout(timer);
    throw err;
  });
}

/* Connection test — measures the ACTIVE route (proxy or direct).
   v2.4 fix: performance.now() is relative to the worker start; mixing it
   with Date.now() produced absurd values like -1796114513124 ms. */
function testLatency() {
  var tryOne = function (url) {
    var t0 = performance.now();
    return fetchWithTimeout(url + (url.indexOf('?') === -1 ? '?' : '&') + 'pfm=' + Date.now(), 6000)
      .then(function () {
        var ms = Math.round(performance.now() - t0);
        if (!isFinite(ms) || ms < 0) ms = 0;
        return { ok: true, ms: ms };
      })
      .catch(function () {
        return { ok: false };
      });
  };
  return tryOne(TEST_ENDPOINTS[0]).then(function (r) {
    if (r.ok) return r;
    return tryOne(TEST_ENDPOINTS[1]);
  });
}

/* ---------------- exit-IP / geo intelligence ----------------
   ipwho.is gives IP + country + city + ISP + timezone (what the popup's
   security center and the timezone mask need). Cloudflare trace is the
   no-frills fallback (IP + country only). Result is cached 5 minutes. */
function getStorageGeo() {
  return new Promise(function (resolve) {
    try {
      chrome.storage.local.get([PFM.KEY_GEO], function (res) {
        if (chrome.runtime.lastError) return resolve(null);
        resolve(res && res[PFM.KEY_GEO]);
      });
    } catch (e) { resolve(null); }
  });
}

function setStorageGeo(geo) {
  return new Promise(function (resolve) {
    try {
      chrome.storage.local.set({ [PFM.KEY_GEO]: geo }, function () { chrome.runtime.lastError; resolve(); });
    } catch (e) { resolve(); }
  });
}

function geoFromWhoIs(j) {
  return {
    ok: true,
    ip: j.ip,
    cc: j.country_code || '',
    country: j.country || '',
    city: j.city || '',
    isp: (j.connection && (j.connection.isp || j.connection.org)) || '',
    tz: (j.timezone && j.timezone.id) || '',
    at: Date.now(),
  };
}

function geoFromTrace(txt) {
  var mIp = txt.match(/^ip=(.+)$/m);
  if (!mIp) return null;
  var mLoc = txt.match(/^loc=(.+)$/m);
  return {
    ok: true, ip: mIp[1].trim(), cc: mLoc ? mLoc[1].trim() : '',
    country: '', city: '', isp: '', tz: '', at: Date.now(),
  };
}

function geoCheck(force) {
  return getStorageGeo().then(function (prev) {
    var fresh = prev && prev.ok && prev.at && (Date.now() - prev.at < 5 * 60 * 1000);
    if (!force && fresh) return prev;
    return fetchWithTimeout(GEO_API, 8000)
      .then(function (r) {
        if (!r || r.status !== 200) return { ok: false };
        return r.json().then(function (j) {
          if (!j || j.success === false || !j.ip) return { ok: false };
          var geo = geoFromWhoIs(j);
          return setStorageGeo(geo).then(function () { updateTzMask(geo); return geo; });
        });
      })
      .catch(function () { return { ok: false }; })
      .then(function (res) {
        if (res && res.ok) return res;
        /* fallback: Cloudflare trace */
        return fetchWithTimeout(IP_CHECK_URL, 7000)
          .then(function (r) { return (r && r.status === 200) ? r.text() : ''; })
          .then(function (txt) {
            var geo = txt ? geoFromTrace(txt) : null;
            if (!geo) return { ok: false };
            return setStorageGeo(geo).then(function () { updateTzMask(geo); return geo; });
          })
          .catch(function () { return { ok: false }; });
      });
  });
}

/* ---------------- timezone mask (anti-detection) ----------------
   When a proxied mode is on, tzMask is enabled and the exit IP's timezone
   differs from the browser's, we publish it for the content script. */
function browserTz() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
}

function setTzMask(payload) {
  try {
    if (payload) chrome.storage.local.set({ [PFM.KEY_TZ]: payload }, function () { chrome.runtime.lastError; });
    else chrome.storage.local.remove(PFM.KEY_TZ, function () { chrome.runtime.lastError; });
  } catch (e) { /* ignore */ }
}

function updateTzMask(geo) {
  var want = null;
  if (state && state.applied && (state.mode === 'profile' || state.mode === 'auto') &&
      state.settings.tzMask && geo && geo.ok && geo.tz && geo.tz !== browserTz()) {
    want = { tz: geo.tz };
  }
  setTzMask(want);
}

function refreshTzMask() {
  getStorageGeo().then(function (geo) { updateTzMask(geo); });
}

/* ---------------- kill switch watchdog ----------------
   While a fixed profile is active with kill switch ON, probe the route every
   couple of minutes. Chrome already fails closed (no silent direct leak) when
   fixed_servers is unreachable, so this is a loud WARNING + re-assert:
   the badge flips to DOWN and a notification goes out once per episode. */
function watchdogCheck() {
  if (!state || !state.applied || state.mode !== 'profile' || !state.settings.killSwitch) return;
  var p = findProfile(state, state.currentProfileId);
  if (!p) return;
  testLatency().then(function (r) {
    if (r.ok) {
      if (downFlag) setDown(false);
      return;
    }
    if (!downFlag) {
      setDown(true);
      if (state.settings.notifications) {
        try {
          chrome.notifications.create({
            type: 'basic',
            iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
            title: PFM.NAME,
            message: i18n.t('notify.down', { name: p.name }),
          }, function () { chrome.runtime.lastError; });
        } catch (e) { /* ignore */ }
      }
    }
    applyProxy(); /* re-assert in case something reverted our settings */
  });
}

/* ---------------- GitHub update checker ---------------- */
function getStorageUpdate() {
  return new Promise(function (resolve) {
    try {
      chrome.storage.local.get([PFM.KEY_UPDATE], function (res) {
        if (chrome.runtime.lastError) return resolve(null);
        resolve(res && res[PFM.KEY_UPDATE]);
      });
    } catch (e) { resolve(null); }
  });
}

function setStorageUpdate(info) {
  return new Promise(function (resolve) {
    try {
      chrome.storage.local.set({ [PFM.KEY_UPDATE]: info }, function () { chrome.runtime.lastError; resolve(); });
    } catch (e) { resolve(); }
  });
}

function updateAssetSuffix() {
  try {
    var ua = navigator.userAgent;
    if (ua.indexOf('Edg/') !== -1) return '-edge.zip';
  } catch (e) { /* SW without navigator — treat as chrome */ }
  return '-chrome.zip';
}

function parseAtomFeed(text) {
  try {
    var entry = text.match(/<entry>[\s\S]*?<\/entry>/);
    if (!entry) return null;
    var t = entry[0].match(/<title>([^<]+)<\/title>/);
    var l = entry[0].match(/<link[^>]*href="([^"]+)"/);
    var ver = t && t[1].match(/(\d+\.\d+\.\d+)/);
    if (!ver) return null;
    return { tag: 'v' + ver[1], url: l ? l[1] : PFM.SITE + '/releases' };
  } catch (e) { return null; }
}

function finishUpdate(tag, url, assets) {
  var latest = String(tag || '').replace(/^v/i, '');
  var newer = compareVersions(latest, PFM.VERSION) > 0;
  var want = updateAssetSuffix();
  var asset = null;
  (assets || []).forEach(function (a) {
    if (a && a.name && a.name.indexOf(want) !== -1 && a.name.slice(-4) === '.zip' && a.browser_download_url) {
      asset = a.browser_download_url;
    }
  });
  var info = { latest: latest, newer: newer, url: url || PFM.SITE + '/releases', asset: asset || (url || PFM.SITE + '/releases'), checkedAt: Date.now() };
  return setStorageUpdate(info).then(function () {
    if (newer && state && state.settings.autoUpdate && state.settings.notifications) {
      try {
        chrome.notifications.create('pfm-update', {
          type: 'basic',
          iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
          title: PFM.NAME,
          message: i18n.t('notify.update', { v: latest }),
        }, function () { chrome.runtime.lastError; });
      } catch (e) { /* ignore */ }
    }
    return { ok: true, update: info, current: PFM.VERSION };
  });
}

function checkForUpdate(manual) {
  return getStorageUpdate().then(function (prev) {
    var fresh = prev && prev.checkedAt && (Date.now() - prev.checkedAt < 6 * 3600 * 1000);
    if (!manual && fresh) return { ok: true, update: prev, current: PFM.VERSION, skipped: true };
    return fetchWithTimeout(UPDATE_API, 7000)
      .then(function (r) {
        if (r.status !== 200) return { error: 'http-' + r.status };
        return r.json().then(function (rel) {
          if (!rel || !rel.tag_name) return { error: 'bad-json' };
          return finishUpdate(rel.tag_name, rel.html_url, rel.assets);
        });
      })
      .catch(function () { return { error: 'api' }; })
      .then(function (res) {
        if (res && !res.error) return res;
        /* fallback: the releases atom feed (no rate limit) */
        return fetchWithTimeout(UPDATE_FEED, 7000)
          .then(function (r) { return r.status === 200 ? r.text() : ''; })
          .then(function (text) {
            var atom = parseAtomFeed(text);
            if (!atom) return { ok: true, error: 'offline', update: prev, current: PFM.VERSION };
            return finishUpdate(atom.tag, atom.url, null);
          })
          .catch(function () { return { ok: true, error: 'offline', update: prev, current: PFM.VERSION }; });
      });
  });
}

/* ---------------- alarms ---------------- */
function ensureAlarms() {
  try {
    if (!chrome.alarms || !chrome.alarms.create) return;
    chrome.alarms.create('pfm-update', { delayInMinutes: 30, periodInMinutes: 360 });
    chrome.alarms.create('pfm-watch', { delayInMinutes: 2, periodInMinutes: 2 });
    /* keep the timezone mask fresh while proxying (only fetches when needed) */
    chrome.alarms.create('pfm-geo', { delayInMinutes: 10, periodInMinutes: 30 });
  } catch (e) { /* ignore */ }
}

function onAlarm(name) {
  var ensure = state ? Promise.resolve(state) : reloadState();
  ensure.then(function () {
    if (name === 'pfm-update') {
      if (state && state.settings.autoUpdate) checkForUpdate(false);
    } else if (name === 'pfm-watch') {
      watchdogCheck();
    } else if (name === 'pfm-geo') {
      /* silent refresh only while a proxied mode + tz mask are active */
      if (state && state.applied && (state.mode === 'profile' || state.mode === 'auto') && state.settings.tzMask) {
        geoCheck(false);
      }
    }
  });
}

/* ---------------- legacy VPN data cleanup ----------------
   v2.0.0 (the 100riVPN module) kept Firefox-account tokens under the
   'pfm:arman' storage key. The module is gone in v2.1.0, and stale OAuth
   tokens must not linger in storage: they are removed once, on every
   browser start and on update. */
function purgeLegacyVpnData() {
  try {
    chrome.storage.local.get(['pfm:arman'], function (res) {
      if (chrome.runtime.lastError) return;
      if (res && res['pfm:arman'] !== undefined) {
        chrome.storage.local.remove('pfm:arman', function () { chrome.runtime.lastError; });
        log('removed legacy VPN data (pfm:arman)');
      }
    });
  } catch (e) { /* ignore */ }
}

/* ---------------- events ---------------- */
chrome.runtime.onInstalled.addListener(function (details) {
  reloadState().then(function (st) {
    if (details.reason === 'install') {
      st.installedAt = Date.now();
      applyAll();
      chrome.runtime.openOptionsPage(function () { chrome.runtime.lastError; });
    } else {
      applyAll();
    }
    purgeLegacyVpnData();
    if (st.settings.autoUpdate) checkForUpdate(false);
  });
});

chrome.runtime.onStartup.addListener(function () {
  purgeLegacyVpnData();
  reloadState().then(function (st) {
    applyAll();
    /* v2.5: the user asked for a check on EVERY browser start — force it,
       bypassing the 6-hour cache */
    if (st.settings.autoUpdate) checkForUpdate(true);
  });
});

watchProxySettings();

Store.onChanged(function () {
  reloadState().then(function (st) {
    applyAll();
    if (st && st.settings && st.settings.lang) i18n.setLang(st.settings.lang);
  });
});

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  Promise.resolve().then(function () {
    if (!msg || !msg.type) return { ok: false };
    var ensure = state ? Promise.resolve(state) : reloadState();
    switch (msg.type) {
      case 'get-state':
        return ensure.then(function () { return { ok: true, state: state, down: downFlag }; });
      case 'switch':
        return ensure.then(function () { return doSwitch(msg.mode, msg.profileId, !!msg.silent).then(function () { return { ok: true, state: state }; }); });
      case 'update-state':
        return ensure.then(function () {
          var r = applyStateMutator(state, msg.mutator);
          if (r.error) return { ok: false, error: r.error };
          return Store.save(state).then(function () {
            applyAll();
            broadcast();
            return { ok: true, state: state };
          });
        });
      case 'apply':
        return ensure.then(function () { applyAll(); return { ok: true }; });
      case 'test-latency':
        return testLatency();
      case 'ip-check':
        return ensure.then(function () { return geoCheck(true); });
      case 'get-geo':
        return getStorageGeo().then(function (geo) { return { ok: true, geo: geo || null }; });
      case 'get-update':
        return getStorageUpdate().then(function (info) { return { ok: true, update: info, current: PFM.VERSION }; });
      case 'check-update':
        return ensure.then(function () { return checkForUpdate(true); });
      default:
        return { ok: false };
    }
  }).then(sendResponse).catch(function (e) {
    log('message error:', e);
    sendResponse({ ok: false, error: String(e) });
  });
  return true; /* async */
});

chrome.commands.onCommand.addListener(function (cmd) {
  var ensure = state ? Promise.resolve(state) : reloadState();
  ensure.then(function () {
    if (!state.profiles.length) return;
    var idx = state.mode === 'profile'
      ? state.profiles.findIndex(function (p) { return p.id === state.currentProfileId; })
      : -1;
    var dir = cmd === 'cycle-next-profile' ? 1 : -1;
    var next = idx < 0 ? (dir > 0 ? 0 : state.profiles.length - 1) : (idx + dir + state.profiles.length) % state.profiles.length;
    doSwitch('profile', state.profiles[next].id);
  });
});

if (chrome.alarms && chrome.alarms.onAlarm) {
  chrome.alarms.onAlarm.addListener(function (a) { onAlarm(a && a.name); });
}

if (chrome.notifications && chrome.notifications.onClicked) {
  chrome.notifications.onClicked.addListener(function (id) {
    if (id !== 'pfm-update') return;
    getStorageUpdate().then(function (info) {
      var url = info && (info.asset || info.url);
      if (url) { try { chrome.tabs.create({ url: url }); } catch (e) { /* ignore */ } }
    });
  });
}

if (chrome.contextMenus && chrome.contextMenus.onClicked) {
  chrome.contextMenus.onClicked.addListener(function (info) {
    var ensure = state ? Promise.resolve(state) : reloadState();
    ensure.then(function () {
      var id = info.menuItemId;
      if (id === 'pfm-direct') doSwitch('direct');
      else if (id === 'pfm-system') doSwitch('system');
      else if (id === 'pfm-auto') doSwitch('auto');
      else if (id && id.indexOf('pfm-p:') === 0) doSwitch('profile', id.slice(6));
    });
  });
}

/* first run of the service worker */
reloadState().then(function (st) {
  applyAll();
  purgeLegacyVpnData();
  if (st.settings.autoUpdate) checkForUpdate(false);
}).catch(function (e) { log('init error:', e); });
