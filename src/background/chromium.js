/* ProxyFaMega — background service worker (Chromium MV3: Chrome / Edge / Brave ...)
   v2.4: latency-fix, anti-leak (WebRTC shield, kill switch, anti-tamper),
   Iran-direct routing, GitHub update checker, exit-IP check. */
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
  applyBadge();
}

function applyAll() {
  if (!state) return;
  applyProxy();
  applyBadge();
  rebuildMenus();
  applyPrivacy();
  ensureAlarms();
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

/* ---------------- badge ---------------- */
function badgeTextFor(st) {
  if (!st.settings.badge) return '';
  if (!st.applied) return '';
  if (st.mode === 'direct') return 'OFF';
  if (st.mode === 'system') return 'SYS';
  if (downFlag && st.mode === 'profile' && st.settings.killSwitch) return 'DOWN';
  if (st.mode === 'auto') return 'AUTO';
  var p = findProfile(st, st.currentProfileId);
  if (!p) return '';
  var latin = String(p.name).replace(/[^A-Za-z0-9]/g, '');
  if (latin) return latin.slice(0, 3).toUpperCase();
  return String(p.name).trim().slice(0, 2);
}

function badgeColorFor(st) {
  if (downFlag && st.mode === 'profile' && st.settings.killSwitch) return '#DC2626';
  if (st.mode === 'auto') return themeById(st.settings.themeId).colors[0];
  var p = findProfile(st, st.currentProfileId);
  if (p) return gradById(p.color).colors[0];
  return '#8A8F9E';
}

function applyBadge() {
  if (!state) return;
  try {
    badgeApi.setBadgeText({ text: badgeTextFor(state) });
    if (state.settings.badge && state.applied) badgeApi.setBadgeBackgroundColor({ color: badgeColorFor(state) });
  } catch (e) { /* ignore */ }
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
    applyBadge();
    rebuildMenus();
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
var SETTING_WHITELIST = ['iranDirect', 'webRtcShield', 'killSwitch', 'autoUpdate', 'notifications', 'badge'];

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

/* Exit-IP check (Cloudflare trace) — shows which IP/country the world sees */
function ipCheck() {
  return fetchWithTimeout(IP_CHECK_URL, 7000).then(function (r) {
    if (!r || r.status !== 200) return { ok: false };
    return r.text().then(function (txt) {
      var mIp = txt.match(/^ip=(.+)$/m);
      var mLoc = txt.match(/^loc=(.+)$/m);
      var mColo = txt.match(/^colo=(.+)$/m);
      if (!mIp) return { ok: false };
      return {
        ok: true,
        ip: mIp[1].trim(),
        loc: mLoc ? mLoc[1].trim() : '',
        colo: mColo ? mColo[1].trim() : '',
      };
    });
  }).catch(function () { return { ok: false }; });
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
    chrome.alarms.create('pfm-update', { delayInMinutes: 30, periodInMinutes: 720 });
    chrome.alarms.create('pfm-watch', { delayInMinutes: 2, periodInMinutes: 2 });
  } catch (e) { /* ignore */ }
}

function onAlarm(name) {
  var ensure = state ? Promise.resolve(state) : reloadState();
  ensure.then(function () {
    if (name === 'pfm-update') {
      if (state && state.settings.autoUpdate) checkForUpdate(false);
    } else if (name === 'pfm-watch') {
      watchdogCheck();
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
    if (st.settings.autoUpdate) checkForUpdate(false);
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
        return ipCheck();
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
