/* ProxyFaMega — popup logic v2.5
   Power toggle, exit-location pill (IP/country/city/ISP), security center
   with live score ring, timezone consistency check, Iran toggle, quick
   per-site exception, update banner, donate link. */
'use strict';

(function () {
  var S = null;
  var TAB = null;    /* { url, host, rootHost } of the active tab, when readable */
  var UPDATE = null;
  var GEO = null;    /* { ok, ip, cc, country, city, isp, tz, at } */
  var lastProxied = null; /* remembered { mode, profileId } for the power toggle */
  var $ = function (id) { return document.getElementById(id); };

  function sendMsg(msg) {
    return new Promise(function (resolve) {
      try {
        chrome.runtime.sendMessage(msg, function (res) {
          if (chrome.runtime.lastError) return resolve({ ok: false });
          resolve(res || { ok: false });
        });
      } catch (e) { resolve({ ok: false }); }
    });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function icon(name, size) { return faIcon(name, size || 16); }

  function isProxied() {
    return !!(S && S.applied && (S.mode === 'profile' || S.mode === 'auto'));
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'pop-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('show'); }, 10);
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.remove(); }, 300);
    }, 2200);
  }

  function copyText(txt) {
    try {
      navigator.clipboard.writeText(txt).then(function () { toast(i18n.t('popup.ipCopy')); }, function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }

  /* ================================================================
     HERO — status banner with the big power toggle + meta pills
     ================================================================ */
  function renderHero() {
    var info = effectiveInfo(S, function (fa, en) { return i18n.tLang(fa, en); });
    var proxied = isProxied();
    var hero = $('heroCard');
    hero.className = 'hero' + (proxied ? '' : ' off');

    var tile = info.profile
      ? '<span class="hero-icon" style="background:' + gradCss(info.profile.color) + '">' + icon(migrateProfileIcon(info.profile.icon), 17) + '</span>'
      : '<span class="hero-icon mode-icon">' + icon(info.svg || 'circle-info', 17) + '</span>';

    var top = $('heroTop');
    top.innerHTML =
      tile +
      '<div class="hero-body">' +
        '<div class="hero-name" title="' + escapeHtml(i18n.t('popup.current') + ' — ' + info.label) + '">' + escapeHtml(info.label) + '</div>' +
        '<div class="hero-sub">' + escapeHtml(info.sub || '') + '</div>' +
      '</div>' +
      '<label class="toggle big power" title="' + escapeHtml(proxied ? i18n.t('popup.powerOn') : i18n.t('popup.powerOff')) + '">' +
        '<input type="checkbox" id="powerTog"' + (proxied ? ' checked' : '') + '><span class="track"></span>' +
      '</label>';
    $('powerTog').onchange = function (e) { powerSwitch(e.target.checked); };

    renderMeta();
    renderModes();
    renderDown();
  }

  /* status + geo + latency pills */
  function renderMeta() {
    var proxied = isProxied();
    var meta = $('heroMeta');
    var geoTxt, geoTitle;

    if (GEO && GEO.ok) {
      geoTxt = (GEO.cc || GEO.country || '') + (GEO.city ? ' · ' + GEO.city : '');
      geoTitle = (GEO.country || GEO.cc || '') + (GEO.city ? ' — ' + GEO.city : '') +
        '\n' + GEO.ip + (GEO.isp ? '\n' + GEO.isp : '') + (GEO.tz ? '\n' + GEO.tz : '');
    } else {
      geoTxt = i18n.t('popup.geo');
      geoTitle = i18n.t('popup.geoHint');
    }

    meta.innerHTML =
      '<span class="m-pill' + (proxied ? ' live' : '') + '"><span class="dot"></span><span>' +
        escapeHtml(proxied ? i18n.t('popup.on') : i18n.t('popup.off')) + '</span></span>' +
      '<button class="m-pill geo" id="geoPill" title="' + escapeHtml(geoTitle) + '">' +
        icon('location-dot', 11) + '<span class="g-txt">' + escapeHtml(geoTxt) + '</span>' +
        (GEO && GEO.ok ? '<span class="copy-ico" id="geoCopy" title="' + escapeHtml(i18n.t('common.copy')) + '">' + icon('copy', 9) + '</span>' : '') +
      '</button>' +
      '<span class="m-pill lat" id="latPill" hidden></span>';

    $('geoPill').onclick = runGeoCheck;
    var cp = $('geoCopy');
    if (cp) {
      cp.onclick = function (ev) { ev.stopPropagation(); if (GEO && GEO.ip) copyText(GEO.ip); };
    }
  }

  /* kill-switch DOWN warning */
  function renderDown() {
    var el = $('heroDown');
    var down = isProxied() && S.mode === 'profile' && S.settings.killSwitch && S.__down;
    el.hidden = !down;
    if (down) el.innerHTML = icon('plug-circle-xmark', 12) + '<span>' + escapeHtml(i18n.t('popup.proxyDown')) + '</span>';
  }

  /* power toggle: remember the last proxied mode, OFF = direct */
  function powerSwitch(on) {
    if (on) {
      var mode = (lastProxied && lastProxied.mode) || 'profile';
      var pid = (lastProxied && lastProxied.profileId) || S.currentProfileId;
      switchTo(mode, mode === 'profile' ? pid : undefined);
    } else {
      if (isProxied()) lastProxied = { mode: S.mode, profileId: S.currentProfileId };
      switchTo('direct');
    }
  }

  /* ================================================================
     SECURITY CENTER — score ring + live checks
     ================================================================ */
  function computeChecks() {
    var proxied = isProxied();
    var geo = (GEO && GEO.ok) ? GEO : null;
    var browserTz = '';
    try { browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignore */ }

    var checks = [];

    /* 1. proxy active */
    checks.push({
      ico: 'route', name: i18n.t('popup.secProxy'),
      state: proxied ? 'ok' : 'warn',
      note: proxied ? i18n.t('popup.secProxyOn') : i18n.t('popup.secProxyOff'),
    });

    /* 2. exit routing — is traffic really leaving through the proxy? */
    if (!proxied) {
      checks.push({ ico: 'globe', name: i18n.t('popup.secRoute'), state: 'idle', note: '—' });
    } else if (!geo) {
      checks.push({ ico: 'globe', name: i18n.t('popup.secRoute'), state: 'idle', note: i18n.t('popup.secRouteUnknown') });
    } else if (geo.cc === 'IR') {
      /* Iranian exit while a proxy is active => traffic is NOT proxied */
      checks.push({ ico: 'globe', name: i18n.t('popup.secRoute'), state: 'bad', note: i18n.t('popup.secRouteBad') });
    } else {
      checks.push({ ico: 'globe', name: i18n.t('popup.secRoute'), state: 'ok', note: (geo.cc || geo.country || '') + (geo.isp ? ' · ' + geo.isp : '') });
    }

    /* 3. WebRTC shield */
    checks.push({
      ico: 'tower-broadcast', name: i18n.t('popup.secWebrtc'),
      state: S.settings.webRtcShield ? 'ok' : 'bad',
      note: S.settings.webRtcShield ? i18n.t('popup.secWebrtcOn') : i18n.t('popup.secWebrtcOff'),
    });

    /* 4. kill switch */
    checks.push({
      ico: 'plug-circle-xmark', name: i18n.t('popup.secKill'),
      state: S.settings.killSwitch ? 'ok' : 'warn',
      note: S.settings.killSwitch ? i18n.t('popup.secKillOn') : i18n.t('popup.secKillOff'),
    });

    /* 5. timezone consistency (detectability) */
    if (!proxied || !geo || !geo.tz) {
      checks.push({ ico: 'clock', name: i18n.t('popup.secTz'), state: 'idle', note: '—' });
    } else if (geo.tz === browserTz) {
      checks.push({ ico: 'clock', name: i18n.t('popup.secTz'), state: 'ok', note: i18n.t('popup.secTzOk') });
    } else if (S.settings.tzMask) {
      checks.push({ ico: 'clock', name: i18n.t('popup.secTz'), state: 'ok', note: i18n.t('popup.secTzMasked') });
    } else {
      checks.push({ ico: 'clock', name: i18n.t('popup.secTz'), state: 'warn', note: i18n.t('popup.secTzBad') });
    }

    return checks;
  }

  function renderSec() {
    var checks = computeChecks();
    var score = 0;
    var n = 0;
    checks.forEach(function (c) {
      if (c.state === 'idle') return;
      n++;
      if (c.state === 'ok') score += 1;
      else if (c.state === 'warn') score += 0.5;
    });
    var pct = n ? Math.round((score / n) * 100) : 0;

    /* animated score ring */
    var R = 13, C = 2 * Math.PI * R;
    var off = C * (1 - pct / 100);
    var cls = pct >= 85 ? 'ok' : (pct >= 60 ? 'mid' : 'bad');
    var stroke = pct >= 85 ? 'var(--ok)' : (pct >= 60 ? 'var(--warn)' : 'var(--danger)');
    $('scRing').innerHTML =
      '<svg width="34" height="34" viewBox="0 0 34 34">' +
        '<circle class="track" cx="17" cy="17" r="' + R + '" fill="none" stroke-width="3.5"></circle>' +
        '<circle class="val" cx="17" cy="17" r="' + R + '" fill="none" stroke-width="3.5" stroke-linecap="round" ' +
          'stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" style="stroke:' + stroke + '"></circle>' +
      '</svg><span class="num">' + i18n.fmtNum(pct) + '%</span>';

    $('scTitle').textContent = i18n.t('popup.secTitle');
    var grade = pct >= 85 ? i18n.t('popup.secExcellent') : (pct >= 60 ? i18n.t('popup.secGood') : i18n.t('popup.secWeak'));
    var g = $('scGrade');
    g.className = 'sc-grade ' + cls;
    g.textContent = i18n.t('popup.secScore') + ' — ' + grade;

    /* compact state chips (always visible) — route / WebRTC / kill / timezone */
    var stateIco = { ok: 'circle-check', warn: 'triangle-exclamation', bad: 'circle-xmark', idle: 'circle-question' };
    var chipDefs = [
      { idx: 1, key: 'popup.secChipRoute' },
      { idx: 2, key: 'popup.secChipWebrtc' },
      { idx: 3, key: 'popup.secChipKill' },
      { idx: 4, key: 'popup.secChipTz' },
    ];
    var chips = $('scChips');
    chips.innerHTML = '';
    chipDefs.forEach(function (cd) {
      var c = checks[cd.idx];
      var ch = document.createElement('span');
      ch.className = 'sc-chip ' + c.state;
      ch.title = c.name + ' — ' + c.note;
      ch.innerHTML = '<span class="st-ico">' + icon(stateIco[c.state], 10) + '</span><span></span>';
      ch.querySelector('span:last-child').textContent = i18n.t(cd.key);
      chips.appendChild(ch);
    });

    /* full detail rows (expand from the header) */
    var box = $('scChecks');
    box.innerHTML = '';
    checks.forEach(function (c, i) {
      var row = document.createElement('div');
      row.className = 'sc-row ' + c.state;
      row.style.animationDelay = Math.min(i * 0.03, 0.2) + 's';
      row.innerHTML =
        '<span class="st">' + icon(stateIco[c.state], 12) + '</span>' +
        '<span class="sc-name">' + escapeHtml(c.name) + '</span>' +
        '<span class="sc-note" title="' + escapeHtml(c.note) + '">' + escapeHtml(c.note) + '</span>';
      box.appendChild(row);
    });

    $('scHead').title = i18n.t('popup.secHint');
    $('scArrow').innerHTML = icon('chevron-down', 13);
  }

  /* geo check — exit IP, country, city, ISP, timezone */
  function runGeoCheck() {
    var pill = $('geoPill');
    if (!pill) return;
    pill.innerHTML = icon('location-dot', 11) + '<span class="g-txt">' + escapeHtml(i18n.t('popup.geoChecking')) + '</span><span class="spinner"></span>';
    sendMsg({ type: 'ip-check' }).then(function (res) {
      if (res && res.ok) {
        GEO = res;
        renderMeta();
        renderSec();
      } else {
        GEO = { ok: false };
        renderMeta();
        renderSec();
        toast(i18n.t('popup.geoFail'));
      }
    });
  }

  function loadGeo() {
    sendMsg({ type: 'get-geo' }).then(function (res) {
      var geo = res && res.geo;
      if (geo) GEO = geo;
      /* refresh silently if stale (> 5 min) or missing — opening the popup
         counts as the user asking "where am I?" */
      var stale = !geo || !geo.ok || !geo.at || (Date.now() - geo.at > 5 * 60 * 1000);
      renderMeta();
      renderSec();
      if (stale) runGeoCheck();
    });
  }

  /* ================================================================
     MODES / IRAN / SITE / LIST
     ================================================================ */
  function renderModes() {
    /* v2.6: the Direct / System / Auto segment lives INSIDE the hero (the
       current-status card) as a compact pill row — one line, no separate
       section, so the profile list gets its space back. */
    var modes = [
      { id: 'direct', icon: 'ban', key: 'mode.direct' },
      { id: 'system', icon: 'desktop', key: 'mode.system' },
      { id: 'auto', icon: 'shuffle', key: 'mode.auto' },
    ];
    var seg = $('modeSeg');
    seg.innerHTML = '';
    modes.forEach(function (m) {
      var b = document.createElement('button');
      b.className = (S.applied && S.mode === m.id) ? 'on' : '';
      b.title = i18n.t(m.key);
      b.innerHTML = icon(m.icon, 10) + '<span></span>';
      b.querySelector('span').textContent = i18n.t(m.key);
      b.onclick = function () { switchTo(m.id); };
      seg.appendChild(b);
    });
  }

  function renderIranRow() {
    var row = $('iranRow');
    row.innerHTML = '';

    var tog = document.createElement('label');
    tog.className = 'toggle';
    tog.innerHTML = '<input type="checkbox"' + (S.settings.iranDirect ? ' checked' : '') + '><span class="track"></span>';
    tog.querySelector('input').onchange = function (e) {
      var on = e.target.checked;
      sendMsg({ type: 'update-state', mutator: { setSetting: { key: 'iranDirect', value: on } } }).then(function (res) {
        if (res && res.ok && res.state) {
          S = res.state;
          UI_renderAll();
          toast(i18n.t(on ? 'iran.on' : 'iran.off'));
        }
      });
    };

    row.appendChild(tog);
    /* v2.6: slim one-line row — the long description moved into the tooltip */
    var body = document.createElement('div');
    body.className = 'iran-body';
    body.title = i18n.t('popup.iranHint');
    body.innerHTML =
      '<div class="iran-title">' + icon('flag', 12) + '<span></span></div>';
    body.querySelector('span').textContent = i18n.t('popup.iranDirect');
    row.appendChild(body);
  }

  /* ---------------- update banner ---------------- */
  function renderUpdBanner() {
    var b = $('updBanner');
    if (!(UPDATE && UPDATE.newer && UPDATE.latest) || UPDATE.dismissed) {
      b.hidden = true;
      b.innerHTML = '';
      return;
    }
    b.hidden = false;
    b.innerHTML =
      icon('cloud-arrow-down', 14) +
      '<div class="upd-txt"><b>v' + escapeHtml(UPDATE.latest) + '</b> ' + escapeHtml(i18n.t('upd.available')) + '</div>' +
      '<button class="btn btn-xs btn-primary" id="updDl"></button>' +
      '<button class="btn-icon upd-x" id="updX">' + icon('xmark', 12) + '</button>';
    $('updDl').innerHTML = icon('download', 11) + '<span></span>';
    $('updDl').querySelector('span').textContent = i18n.t('upd.get');
    $('updDl').onclick = function () {
      try { window.open(UPDATE.asset || UPDATE.url || PFM.SITE + '/releases', '_blank'); } catch (e) { /* ignore */ }
    };
    $('updX').onclick = function () {
      UPDATE.dismissed = true;
      renderUpdBanner();
    };
  }

  /* ---------------- this-site card (v2.6: ONE compact row) ----------------
     globe + host + [exception chip] + route select + save — everything the
     old 3-row card did, on a single line. The hint lives in the tooltip. */
  function renderSiteCard() {
    var card = $('siteCard');
    if (!TAB || !TAB.host || !S.profiles.length) { card.hidden = true; card.innerHTML = ''; return; }
    card.hidden = false;

    var d = decideForUrl(S, TAB.url, TAB.host);

    var existing = (S.exceptions && S.exceptions.rules || []).filter(function (r) {
      return r.enabled && r.type === 'domain' && (r.pattern === TAB.host || r.pattern === '*.' + TAB.host || r.pattern === TAB.rootHost || r.pattern === '*.' + TAB.rootHost);
    })[0];

    /* the select opens on the CURRENT effective route for this site */
    var current = existing ? existing.action : d.action;
    if (current !== 'direct' && !findProfile(S, current)) current = 'direct';

    var sel = document.createElement('select');
    sel.className = 'select site-sel';
    sel.title = i18n.t('popup.excHint');
    sel.appendChild(new Option(i18n.t('auto.direct'), 'direct', true, current === 'direct'));
    S.profiles.forEach(function (p) {
      sel.appendChild(new Option(p.name, p.id, false, p.id === current));
    });
    sel.value = current;

    var addBtn = document.createElement('button');
    addBtn.className = 'btn btn-primary btn-xs site-btn';
    addBtn.title = i18n.t('popup.excAdd');
    addBtn.innerHTML = icon(existing ? 'arrow-rotate-right' : 'plus', 11);
    addBtn.onclick = function () {
      var pattern = '*.' + TAB.rootHost;
      sendMsg({ type: 'update-state', mutator: { addException: { pattern: pattern, action: sel.value } } }).then(function (res) {
        if (res && res.ok && res.state) {
          S = res.state;
          UI_renderAll();
          toast(i18n.t('popup.excSaved'));
        }
      });
    };

    var rmBtn = null;
    if (existing) {
      rmBtn = document.createElement('button');
      rmBtn.className = 'btn-icon danger site-rm';
      rmBtn.title = i18n.t('profiles.delete');
      rmBtn.innerHTML = icon('xmark', 11);
      rmBtn.onclick = function () {
        sendMsg({ type: 'update-state', mutator: { removeExceptionId: existing.id } }).then(function (res) {
          if (res && res.ok && res.state) {
            S = res.state;
            UI_renderAll();
            toast(i18n.t('popup.excRemoved'));
          }
        });
      };
    }

    card.innerHTML = '';
    card.title = i18n.t('popup.excHint');

    var row = document.createElement('div');
    row.className = 'site-row';
    row.innerHTML =
      '<span class="site-globe">' + icon('globe', 12) + '</span>' +
      '<span class="site-host" title="' + escapeHtml(TAB.host) + '">' + escapeHtml(TAB.host) + '</span>' +
      (d.reason === 'iran' ? '<span class="chip chip-ok site-chip">' + escapeHtml(i18n.t('iran.chip')) + '</span>' : '') +
      (existing ? '<span class="chip chip-ok site-chip">' + escapeHtml(i18n.t('popup.excActive')) + '</span>' : '');
    row.appendChild(sel);
    row.appendChild(addBtn);
    if (rmBtn) row.appendChild(rmBtn);
    card.appendChild(row);
  }

  function renderList(filter) {
    var list = $('plist');
    var items = S.profiles;
    if (filter) {
      var f = filter.toLowerCase();
      items = items.filter(function (p) {
        return p.name.toLowerCase().indexOf(f) !== -1 || (p.host + ':' + p.port).indexOf(f) !== -1;
      });
    }
    list.innerHTML = '';
    if (!items.length) {
      list.innerHTML = '<div class="empty-note">' + i18n.t('popup.noProfiles') + '</div>';
      return;
    }
    items.forEach(function (p, i) {
      var on = S.applied && S.mode === 'profile' && S.currentProfileId === p.id;
      var d = document.createElement('div');
      d.className = 'pitem' + (on ? ' on' : '');
      d.style.animationDelay = Math.min(i * 0.02, 0.2) + 's';
      d.innerHTML =
        '<span class="avatar" style="background:' + gradCss(p.color) + '">' + icon(migrateProfileIcon(p.icon), 15) + '</span>' +
        '<div class="p-info">' +
          '<div class="p-name">' + escapeHtml(p.name) + ' <span class="chip">' + escapeHtml(protoById(p.protocol).id.toUpperCase()) + '</span></div>' +
          '<div class="p-addr">' + escapeHtml(p.host) + ':' + p.port + '</div>' +
        '</div>' +
        (on ? '<span class="p-check">' + icon('check', 11) + '</span>' : '');
      d.onclick = function () { switchTo('profile', p.id); };
      list.appendChild(d);
      /* keep the active profile in view when the popup opens */
      if (on && typeof d.scrollIntoView === 'function') {
        try { d.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ }
      }
    });
  }

  function UI_renderAll() {
    document.documentElement.dir = i18n.lang() === 'fa' ? 'rtl' : 'ltr';
    renderHero();
    renderIranRow();
    renderUpdBanner();
    renderSiteCard();
    renderList($('searchInput') ? $('searchInput').value : '');
    $('searchWrap').hidden = S.profiles.length <= 12;
    $('popVer').textContent = 'v' + PFM.VERSION;
    $('btnDonate').innerHTML = icon('heart', 14);
    $('btnDonate').title = i18n.t('popup.donate');
    $('btnDonate').href = PFM.DONATE_URL;
    $('btnOptions').innerHTML = icon('sliders', 15);
    $('btnOptions').title = i18n.t('popup.settings');
    $('btnTest').innerHTML = icon('bolt', 12) + ' ' + i18n.t('popup.test');
    $('searchInput').placeholder = i18n.t('popup.search');
    $('creditLink').textContent = i18n.t('popup.madeBy');
  }
  /* backwards-compatible name used elsewhere */
  var renderAll = UI_renderAll;

  function switchTo(mode, profileId) {
    if (isProxied()) lastProxied = { mode: S.mode, profileId: S.currentProfileId };
    sendMsg({ type: 'switch', mode: mode, profileId: profileId }).then(function (res) {
      if (res && res.ok && res.state) {
        S = res.state;
        renderAll();
      }
    });
  }

  /* ---------------- active tab (activeTab permission) ---------------- */
  function loadActiveTab() {
    try {
      if (!chrome.tabs || !chrome.tabs.query) return;
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (chrome.runtime.lastError || !tabs || !tabs.length) return;
        var t = tabs[0];
        if (!t || !t.url) return;
        var host = '';
        try { host = new URL(t.url).hostname; } catch (e) { return; }
        if (!host || host.indexOf('.') === -1) return;
        var rootHost = host.indexOf('www.') === 0 ? host.slice(4) : host;
        TAB = { url: t.url, host: host, rootHost: rootHost };
        if (S) renderSiteCard();
      });
    } catch (e) { /* no tabs access (demo etc.) */ }
  }

  /* ---------- latency test ---------- */
  function runTest() {
    var btn = $('btnTest');
    var out = $('testResult');
    var pill = $('latPill');
    btn.disabled = true;
    out.className = 'lat-text';
    out.innerHTML = '<span class="spinner"></span>';
    sendMsg({ type: 'test-latency' }).then(function (res) {
      btn.disabled = false;
      if (res && res.ok && typeof res.ms === 'number') {
        var cls = res.ms < 300 ? 'ok' : (res.ms < 900 ? 'mid' : 'bad');
        out.className = 'lat-text ' + cls;
        out.textContent = i18n.fmtNum(res.ms) + ' ms';
        if (pill) {
          pill.hidden = false;
          pill.innerHTML = icon('bolt', 9) + '<span>' + i18n.fmtNum(res.ms) + ' ms</span>';
        }
      } else {
        out.className = 'lat-text bad';
        out.textContent = i18n.t('popup.testFail');
      }
    });
  }

  /* ---------- update info ---------- */
  function loadUpdateInfo() {
    var dismissed = null;
    try { dismissed = localStorage.getItem('pfm:updDismissed'); } catch (e) { /* ignore */ }
    sendMsg({ type: 'get-update' }).then(function (res) {
      if (res && res.ok && res.update) {
        UPDATE = res.update;
        UPDATE.dismissed = (dismissed && dismissed === UPDATE.latest);
        renderUpdBanner();
      }
    });
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    Store.load().then(function (st) {
      S = st;
      i18n.setLang(S.settings.lang);
      applyUiTheme(S);
      renderAll();
      loadActiveTab();
      loadUpdateInfo();
      loadGeo();
      /* flag from the background (kill switch) if present */
      try {
        chrome.runtime.sendMessage({ type: 'get-state' }, function (res) {
          if (chrome.runtime.lastError) return;
          if (res && res.ok && res.state) {
            S = res.state;
            S.__down = !!res.down;
            renderAll();
          }
        });
      } catch (e) { /* ignore */ }
    });

    $('btnOptions').onclick = function () {
      try { chrome.runtime.openOptionsPage(); } catch (e) {
        window.open(chrome.runtime.getURL('options/options.html'));
      }
    };
    $('btnTest').onclick = runTest;
    $('scHead').onclick = function () {
      $('secCenter').classList.toggle('open');
    };
    $('searchInput').addEventListener('input', function (e) {
      renderList(e.target.value);
    });

    /* live update while popup is open */
    try {
      chrome.runtime.onMessage.addListener(function (msg) {
        if (msg && msg.type === 'state-changed' && msg.state) {
          S = msg.state;
          renderAll();
        }
      });
    } catch (e) { /* ignore */ }

    Store.onChanged(function (newValue) {
      if (newValue) {
        S = newValue;
        i18n.setLang(S.settings.lang);
        applyUiTheme(S);
        renderAll();
      }
    });
  });
})();
