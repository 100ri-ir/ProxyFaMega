/* ProxyFaMega — popup logic */
'use strict';

(function () {
  var S = null;
  var TAB = null; /* { url, host } of the active tab, when readable */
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

  function iconSvg(name, size) {
    var paths = {
      gear: '<path d="M12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5zm7.4-2.6a7 7 0 0 0 0-1.8l2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.6-.9L15 3.5h-4l-.4 2.6a7 7 0 0 0-1.6.9l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 1.8l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 1.6.9l.4 2.7h4l.4-2.7a7 7 0 0 0 1.6-.9l2.4 1 2-3.4z"/>',
      zap: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
      check: '<path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
      ban: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5.6 5.6l12.8 12.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
      pc: '<rect x="3" y="4" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 21h8M12 17.5V21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      shuffle: '<path d="M3 7h4l4 5 4-5h4M3 17h4l2.5-3.1M14.5 13.4 17 17h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
      globe: '<circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8c2.7 2.5 4 5.9 4 9.2s-1.3 6.7-4 9.2c-2.7-2.5-4-5.9-4-9.2s1.3-6.7 4-9.2z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 9.5v5M12 17.6v.4"/>',
    };
    return '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' + (paths[name] || '') + '</svg>';
  }

  function renderHero() {
    var info = effectiveInfo(S, function (fa, en) { return i18n.tLang(fa, en); });
    var el = $('heroCard');

    var tile = info.profile
      ? '<span class="hero-icon" style="background:' + gradCss(info.profile.color) + '">' + escapeHtml(info.icon || '🌐') + '</span>'
      : '<span class="hero-icon mode-icon">' + iconSvg(info.svg || 'alert', 19) + '</span>';

    el.innerHTML =
      tile +
      '<div class="hero-body">' +
        '<div class="hero-label">' + escapeHtml(i18n.t('popup.current')) + '</div>' +
        '<div class="hero-name">' + escapeHtml(info.label) + '</div>' +
        '<div class="hero-sub">' + escapeHtml(info.sub || '') + '</div>' +
      '</div>' +
      '<div class="hero-lat" id="heroLat"></div>';
  }

  function renderModes() {
    var modes = [
      { id: 'direct', icon: 'ban', key: 'mode.direct' },
      { id: 'system', icon: 'pc', key: 'mode.system' },
      { id: 'auto', icon: 'shuffle', key: 'mode.auto' },
    ];
    var seg = $('modeSeg');
    seg.innerHTML = '';
    modes.forEach(function (m) {
      var b = document.createElement('button');
      b.className = (S.applied && S.mode === m.id) ? 'on' : '';
      b.innerHTML = iconSvg(m.icon, 13) + '<span>' + i18n.t(m.key) + '</span>';
      b.onclick = function () { switchTo(m.id); };
      seg.appendChild(b);
    });
  }

  /* ---------------- this-site card (quick per-site exception) ---------------- */
  function renderSiteCard() {
    var card = $('siteCard');
    if (!TAB || !TAB.host || !S.profiles.length) { card.hidden = true; card.innerHTML = ''; return; }
    card.hidden = false;

    var d = decideForUrl(S, TAB.url, TAB.host);
    var prof = d.action !== 'direct' ? findProfile(S, d.action) : null;
    var routeLabel = prof ? (prof.icon + ' ' + prof.name) : i18n.t('mode.direct');

    /* an exception already covering this host? */
    var existing = (S.exceptions && S.exceptions.rules || []).filter(function (r) {
      return r.enabled && r.type === 'domain' && (r.pattern === TAB.host || r.pattern === '*.' + TAB.host || r.pattern === TAB.rootHost || r.pattern === '*.' + TAB.rootHost);
    })[0];

    var sel = document.createElement('select');
    sel.className = 'select site-sel';
    sel.appendChild(new Option(i18n.t('auto.direct'), 'direct', true, true));
    S.profiles.forEach(function (p) {
      sel.appendChild(new Option(p.icon + ' ' + p.name, p.id, false, p.id === (existing && existing.action)));
    });
    if (existing && existing.action !== 'direct') sel.value = existing.action;

    var addBtn = document.createElement('button');
    addBtn.className = 'btn btn-primary btn-xs site-btn';
    addBtn.innerHTML = iconSvg('plus', 12) + '<span></span>';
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
      rmBtn.innerHTML = iconSvg('x', 12);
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
      '<span class="site-globe">' + iconSvg('globe', 13) + '</span>' +
      '<span class="site-label">' + escapeHtml(i18n.t('popup.thisSite')) + '</span>' +
      '<span class="site-host mono" title="' + escapeHtml(TAB.host) + '">' + escapeHtml(TAB.host) + '</span>' +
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
      d.innerHTML =
        '<span class="avatar" style="background:' + gradCss(p.color) + '">' + (p.icon || '🌐') + '</span>' +
        '<div class="p-info">' +
          '<div class="p-name">' + escapeHtml(p.name) + ' <span class="chip">' + escapeHtml(protoById(p.protocol).id.toUpperCase()) + '</span></div>' +
          '<div class="p-addr">' + escapeHtml(p.host) + ':' + p.port + '</div>' +
        '</div>' +
        (on ? '<span class="p-check">' + iconSvg('check', 12) + '</span>' : '');
      d.onclick = function () { switchTo('profile', p.id); };
      list.appendChild(d);
    });
  }

  function UI_renderAll() {
    document.documentElement.dir = i18n.lang() === 'fa' ? 'rtl' : 'ltr';
    renderHero();
    renderModes();
    renderSiteCard();
    renderList($('searchInput') ? $('searchInput').value : '');
    $('searchWrap').hidden = S.profiles.length <= 6;
    $('btnOptions').innerHTML = iconSvg('gear', 16);
    $('btnOptions').title = i18n.t('popup.settings');
    $('btnTest').innerHTML = iconSvg('zap', 12) + ' ' + i18n.t('popup.test');
    $('popVer').textContent = 'v' + PFM.VERSION;
    $('searchInput').placeholder = i18n.t('popup.search');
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
      if (res && res.ok) {
        var cls = res.ms < 300 ? 'ok' : (res.ms < 900 ? 'mid' : 'bad');
        out.className = 'mono ' + cls;
        out.textContent = res.ms + ' ms';
        if (lat) { lat.textContent = res.ms + ' ms'; lat.classList.add('show'); }
      } else {
        out.className = 'mono bad';
        out.textContent = i18n.t('popup.testFail');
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
    });

    $('btnOptions').onclick = function () {
      try { chrome.runtime.openOptionsPage(); } catch (e) {
        window.open(chrome.runtime.getURL('options/options.html'));
      }
    };
    $('btnTest').onclick = runTest;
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
