/* ProxyFaMega — popup logic (v2.4: FA icons, Iran toggle, update banner, exit-IP) */
'use strict';

(function () {
  var S = null;
  var TAB = null; /* { url, host } of the active tab, when readable */
  var UPDATE = null;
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

  function renderHero() {
    var info = effectiveInfo(S, function (fa, en) { return i18n.tLang(fa, en); });
    var el = $('heroCard');
    var proxied = S.applied && (S.mode === 'profile' || S.mode === 'auto');

    var tile = info.profile
      ? '<span class="hero-icon" style="background:' + gradCss(info.profile.color) + '">' + icon(migrateProfileIcon(info.profile.icon), 19) + '</span>'
      : '<span class="hero-icon mode-icon">' + icon(info.svg || 'circle-info', 19) + '</span>';

    var downWarn = (S.applied && S.mode === 'profile' && S.settings.killSwitch && S.__down)
      ? '<div class="hero-down">' + icon('plug-circle-xmark', 12) + '<span>' + escapeHtml(i18n.t('popup.proxyDown')) + '</span></div>'
      : '';

    el.innerHTML =
      tile +
      '<div class="hero-body">' +
        '<div class="hero-label">' + escapeHtml(i18n.t('popup.current')) + '</div>' +
        '<div class="hero-name">' + escapeHtml(info.label) + '</div>' +
        '<div class="hero-sub">' + escapeHtml(info.sub || '') + '</div>' +
        downWarn +
      '</div>' +
      '<div class="hero-lat" id="heroLat"></div>' +
      '<span class="status-dot' + (proxied ? ' on' : '') + '" id="statusDot"></span>';
  }

  function renderModes() {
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
      b.innerHTML = icon(m.icon, 13) + '<span></span>';
      b.querySelector('span').textContent = i18n.t(m.key);
      b.onclick = function () { switchTo(m.id); };
      seg.appendChild(b);
    });
  }

  /* ---------------- Iran-direct toggle row ---------------- */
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
    var body = document.createElement('div');
    body.className = 'iran-body';
    body.innerHTML =
      '<div class="iran-title">' + icon('flag', 13) + '<span></span></div>' +
      '<div class="iran-desc"></div>';
    body.querySelector('.iran-title span').textContent = i18n.t('popup.iranDirect');
    body.querySelector('.iran-desc').textContent = i18n.t('popup.iranHint');
    row.appendChild(body);
  }

  /* ---------------- update banner ---------------- */
  function renderUpdBanner() {
    var b = $('updBanner');
    if (!(UPDATE && UPDATE.newer && UPDATE.latest) || UPDATE.dismissed) {
      b.hidden = true; b.innerHTML = '';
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

  /* ---------------- this-site card (quick per-site exception) ---------------- */
  function renderSiteCard() {
    var card = $('siteCard');
    if (!TAB || !TAB.host || !S.profiles.length) { card.hidden = true; card.innerHTML = ''; return; }
    card.hidden = false;

    var d = decideForUrl(S, TAB.url, TAB.host);
    var prof = d.action !== 'direct' ? findProfile(S, d.action) : null;
    var routeLabel = prof ? prof.name : i18n.t('mode.direct');

    /* an exception already covering this host? */
    var existing = (S.exceptions && S.exceptions.rules || []).filter(function (r) {
      return r.enabled && r.type === 'domain' && (r.pattern === TAB.host || r.pattern === '*.' + TAB.host || r.pattern === TAB.rootHost || r.pattern === '*.' + TAB.rootHost);
    })[0];

    var sel = document.createElement('select');
    sel.className = 'select site-sel';
    sel.appendChild(new Option(i18n.t('auto.direct'), 'direct', true, true));
    S.profiles.forEach(function (p) {
      sel.appendChild(new Option(p.name, p.id, false, p.id === (existing && existing.action)));
    });
    if (existing && existing.action !== 'direct') sel.value = existing.action;

    var addBtn = document.createElement('button');
    addBtn.className = 'btn btn-primary btn-xs site-btn';
    addBtn.innerHTML = icon('plus', 11) + '<span></span>';
    addBtn.querySelector('span').textContent = i18n.t('popup.excAdd');

    function doSave() {
      var pattern = '*.' + TAB.rootHost;
      sendMsg({ type: 'update-state', mutator: { addException: { pattern: pattern, action: sel.value } } }).then(function (res) {
        if (res && res.ok && res.state) {
          S = res.state;
          UI_renderAll();
          toast(i18n.t('popup.excSaved'));
        }
      });
    }
    addBtn.onclick = doSave;

    var rmBtn = null;
    if (existing) {
      rmBtn = document.createElement('button');
      rmBtn.className = 'btn-icon danger';
      rmBtn.title = i18n.t('profiles.delete');
      rmBtn.innerHTML = icon('xmark', 12);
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
    var head = document.createElement('div');
    head.className = 'site-head';
    head.innerHTML =
      '<span class="site-globe">' + icon('globe', 13) + '</span>' +
      '<span class="site-label">' + escapeHtml(i18n.t('popup.thisSite')) + '</span>' +
      '<span class="site-host mono" title="' + escapeHtml(TAB.host) + '">' + escapeHtml(TAB.host) + '</span>' +
      (d.reason === 'iran' ? '<span class="chip chip-ok site-chip">' + escapeHtml(i18n.t('iran.chip')) + '</span>' : '') +
      (existing ? '<span class="chip chip-ok site-chip">' + escapeHtml(i18n.t('popup.excActive')) + '</span>' : '') +
      '<span class="chip site-chip route-chip">' + escapeHtml(routeLabel) + '</span>';
    card.appendChild(head);

    var row = document.createElement('div');
    row.className = 'site-row';
    row.appendChild(sel);
    row.appendChild(addBtn);
    if (rmBtn) row.appendChild(rmBtn);
    card.appendChild(row);

    var hint = document.createElement('div');
    hint.className = 'site-hint';
    hint.textContent = i18n.t('popup.excHint');
    card.appendChild(hint);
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
    });
  }

  function UI_renderAll() {
    document.documentElement.dir = i18n.lang() === 'fa' ? 'rtl' : 'ltr';
    renderHero();
    renderModes();
    renderIranRow();
    renderUpdBanner();
    renderSiteCard();
    renderList($('searchInput') ? $('searchInput').value : '');
    $('searchWrap').hidden = S.profiles.length <= 6;
    $('btnOptions').innerHTML = icon('sliders', 15);
    $('btnOptions').title = i18n.t('popup.settings');
    $('btnTest').innerHTML = icon('bolt', 12) + ' ' + i18n.t('popup.test');
    $('searchInput').placeholder = i18n.t('popup.search');
    $('ipChip').innerHTML = icon('location-dot', 11) + '<span class="mono">' + i18n.t('popup.ip') + '</span>';
    $('ipChip').title = i18n.t('popup.ipHint');
    $('creditLink').textContent = i18n.t('popup.madeBy');
  }
  /* backwards-compatible name used elsewhere */
  var renderAll = UI_renderAll;

  function switchTo(mode, profileId) {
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
        if (!host || host.indexOf('.') === -1) return; /* internal / IP-less pages */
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
    var lat = $('heroLat');
    btn.disabled = true;
    out.className = 'mono';
    out.innerHTML = '<span class="spinner"></span>';
    sendMsg({ type: 'test-latency' }).then(function (res) {
      btn.disabled = false;
      if (res && res.ok && typeof res.ms === 'number') {
        var cls = res.ms < 300 ? 'ok' : (res.ms < 900 ? 'mid' : 'bad');
        out.className = 'mono ' + cls;
        out.textContent = i18n.fmtNum(res.ms) + ' ms';
        if (lat) { lat.textContent = i18n.fmtNum(res.ms) + ' ms'; lat.classList.add('show'); }
      } else {
        out.className = 'mono bad';
        out.textContent = i18n.t('popup.testFail');
      }
    });
  }

  /* ---------- exit IP check ---------- */
  function runIpCheck() {
    var chip = $('ipChip');
    chip.classList.add('busy');
    chip.innerHTML = icon('location-dot', 11) + '<span class="spinner"></span>';
    sendMsg({ type: 'ip-check' }).then(function (res) {
      chip.classList.remove('busy');
      var txt;
      if (res && res.ok) {
        txt = res.ip + (res.loc ? ' · ' + res.loc : '');
        chip.classList.add('has-ip');
      } else {
        txt = i18n.t('popup.ip');
        chip.classList.remove('has-ip');
      }
      chip.innerHTML = icon('location-dot', 11) + '<span class="mono">' + escapeHtml(txt) + '</span>';
      if (!res || !res.ok) toast(i18n.t('popup.ipFail'));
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
    $('ipChip').onclick = runIpCheck;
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
