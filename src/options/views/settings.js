/* ProxyFaMega — settings view (general proxy settings) */
'use strict';

window.VIEWS = window.VIEWS || {};

VIEWS.settings = {
  icon: 'gear',

  render: function (root) {
    var T = i18n.t;
    var st = App.state;
    var s = st.settings;

    function setRow(opts) {
      /* opts: {title, desc, example, ctrl} */
      return UI.el('div', { class: 'set-row' }, [
        UI.el('div', { class: 's-body' }, [
          UI.el('div', { class: 's-title', text: opts.title }),
          UI.el('div', { class: 's-desc', text: opts.desc }),
          opts.example ? UI.el('span', { class: 's-example', text: opts.example }) : null,
        ]),
        UI.el('div', { class: 's-ctrl' }, [opts.ctrl]),
      ]);
    }

    /* section header (compact) */
    function secHead(iconName, title, _grad, chipText) {
      return UI.el('div', { class: 'sec-head' }, [
        UI.el('span', { class: 's-ico', html: UI.icon(iconName, 15) }),
        UI.el('span', { text: title }),
        chipText ? UI.el('span', { class: 'chip s-chip', text: chipText }) : null,
      ]);
    }

    /* ================================================================
       SECTION 1 — ProxyFaMega (general)
       ================================================================ */
    root.appendChild(secHead('gear', T('set.secGeneral'), 'g1'));

    /* ---- appearance & language ---- */
    var appCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('sparkle', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.appearanceDesc') }),
    ]);
    appCard.querySelector('.card-title span').textContent = T('set.appearanceTitle');

    /* language */
    var langSeg = UI.el('div', { class: 'seg', style: { minWidth: '168px' } });
    [['fa', 'فارسی'], ['en', 'English']].forEach(function (x) {
      var b = UI.el('button', { text: x[1], class: s.lang === x[0] ? 'on' : '' });
      b.onclick = function () {
        App.update(function (stx) { stx.settings.lang = x[0]; }, { rerender: false });
        i18n.setLang(x[0]);
        applyLangGlobal(x[0]);
        applyUiTheme(App.state);
        App.rerender();
        UI.toast(T('set.langDone'), 'ok');
      };
      langSeg.appendChild(b);
    });
    appCard.appendChild(setRow({
      title: T('set.lang'),
      desc: T('set.langDesc'),
      example: T('set.langExample'),
      ctrl: langSeg,
    }));

    /* appearance mode — auto follows the browser (the factory default) */
    var appSeg = UI.el('div', { class: 'seg', style: { minWidth: '168px' } });
    [['auto', 'monitor'], ['light', 'sun'], ['dark', 'moon']].forEach(function (x) {
      var b = UI.el('button', { class: s.appearance === x[0] ? 'on' : '', html: UI.icon(x[1], 12) + '<span></span>' });
      b.querySelector('span').textContent = T('set.app.' + x[0]);
      b.onclick = function () {
        App.update(function (stx) { stx.settings.appearance = x[0]; }, { rerender: false });
        applyUiTheme(App.state);
        App.rerender();
      };
      appSeg.appendChild(b);
    });
    appCard.appendChild(setRow({
      title: T('set.appearance'),
      desc: T('set.appearanceDesc2'),
      example: T('set.appearanceExample'),
      ctrl: appSeg,
    }));

    /* font size */
    var fsSeg = UI.el('div', { class: 'seg', style: { minWidth: '168px' } });
    [['sm', 'set.fs.sm'], ['md', 'set.fs.md'], ['lg', 'set.fs.lg']].forEach(function (x) {
      var b = UI.el('button', { text: T(x[1]), class: s.fontSize === x[0] ? 'on' : '' });
      b.onclick = function () {
        App.update(function (stx) { stx.settings.fontSize = x[0]; }, { rerender: false });
        applyUiTheme(App.state);
        App.rerender();
      };
      fsSeg.appendChild(b);
    });
    appCard.appendChild(setRow({
      title: T('set.fontSize'),
      desc: T('set.fontSizeDesc'),
      example: T('set.fontSizeExample'),
      ctrl: fsSeg,
    }));
    root.appendChild(appCard);

    /* ---- color theme gallery ---- */
    var themeCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('sparkle', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.themeDesc') }),
      UI.el('div', { class: 'theme-gallery' }),
    ]);
    themeCard.querySelector('.card-title span').textContent = T('set.themeTitle');
    var gallery = themeCard.querySelector('.theme-gallery');
    THEMES.forEach(function (th) {
      var c = UI.el('button', { class: 'theme-card' + (s.themeId === th.id ? ' on' : '') }, [
        UI.el('div', { class: 't-grad', style: { background: th.colors[0] } }),
        UI.el('div', { class: 't-name', text: i18n.lang() === 'fa' ? th.fa : th.en }),
        UI.el('span', { class: 't-check', html: UI.icon('check', 12) }),
      ]);
      c.onclick = function () {
        App.update(function (stx) { stx.settings.themeId = th.id; }, { rerender: false });
        applyUiTheme(App.state);
        App.rerender();
        UI.toast(T('set.themeDone'), 'ok');
      };
      gallery.appendChild(c);
    });
    root.appendChild(themeCard);

    /* ---- behavior ---- */
    var behCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('gear', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.behaviorDesc') }),
    ]);
    behCard.querySelector('.card-title span').textContent = T('set.behaviorTitle');

    function toggleRow(key, titleK, descK, exK, onChange) {
      var tog = UI.el('label', { class: 'toggle' }, [
        UI.el('input', { type: 'checkbox', checked: !!s[key] }),
        UI.el('span', { class: 'track' }),
      ]);
      tog.querySelector('input').onchange = function (e) {
        App.update(function (stx) { stx.settings[key] = e.target.checked; }, { rerender: false });
        if (onChange) onChange(e.target.checked);
      };
      behCard.appendChild(setRow({ title: T(titleK), desc: T(descK), example: T(exK), ctrl: tog }));
    }

    toggleRow('badge', 'set.badge', 'set.badgeDesc', 'set.badgeExample', function () {
      UI.sendMsg({ type: 'apply' }).then(function () {});
    });
    toggleRow('notifications', 'set.notif', 'set.notifDesc', 'set.notifExample');
    toggleRow('saveToast', 'set.saveToast', 'set.saveToastDesc', 'set.saveToastExample');
    toggleRow('bypassLocal', 'set.bypassLocal', 'set.bypassLocalDesc', 'set.bypassLocalExample', function () { App.rerender(); });
    toggleRow('remoteDns', 'set.remoteDns', 'set.remoteDnsDesc', 'set.remoteDnsExample');
    toggleRow('fallbackDirect', 'set.fallback', 'set.fallbackDesc', 'set.fallbackExample');

    /* sync */
    var syncTog = UI.el('label', { class: 'toggle' }, [
      UI.el('input', { type: 'checkbox', checked: !!s.sync }),
      UI.el('span', { class: 'track' }),
    ]);
    syncTog.querySelector('input').onchange = function (e) {
      var turnOn = e.target.checked;
      App.update(function (stx) { stx.settings.sync = turnOn; }, { rerender: false });
      if (turnOn) {
        Store.save(App.state).then(function (r) {
          if (r && r.error === 'sync-quota') {
            UI.toast(T('set.syncQuota'), 'err');
            App.rerender();
          } else {
            UI.toast(T('set.syncOn'), 'ok');
          }
        });
      } else {
        UI.toast(T('set.syncOff'), 'ok');
      }
    };
    behCard.appendChild(setRow({
      title: T('set.sync'),
      desc: T('set.syncDesc'),
      example: T('set.syncExample'),
      ctrl: syncTog,
    }));
    root.appendChild(behCard);

    /* ================================================================
       SECTION — Security & anti-leak (v2.4)
       ================================================================ */
    root.appendChild(secHead('shield-halved', T('set.securityTitle'), 'g2'));
    var secCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('shield-halved', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.securityDesc') }),
    ]);
    secCard.querySelector('.card-title span').textContent = T('set.securityTitle');

    function secToggleRow(key, titleK, descK, exK, onChange) {
      var tog = UI.el('label', { class: 'toggle' }, [
        UI.el('input', { type: 'checkbox', checked: !!s[key] }),
        UI.el('span', { class: 'track' }),
      ]);
      tog.querySelector('input').onchange = function (e) {
        App.update(function (stx) { stx.settings[key] = e.target.checked; }, { rerender: false });
        UI.sendMsg({ type: 'apply' }).then(function () {});
        if (onChange) onChange(e.target.checked);
      };
      secCard.appendChild(setRow({ title: T(titleK), desc: T(descK), example: T(exK), ctrl: tog }));
    }

    secToggleRow('webRtcShield', 'set.webRtc', 'set.webRtcDesc', 'set.webRtcExample');
    secToggleRow('killSwitch', 'set.killSwitch', 'set.killSwitchDesc', 'set.killSwitchExample');
    root.appendChild(secCard);

    /* ================================================================
       SECTION — Iranian sites (v2.4)
       ================================================================ */
    root.appendChild(secHead('flag', T('set.iranTitle'), 'g7'));
    var iranCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('flag', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.iranDesc') }),
    ]);
    iranCard.querySelector('.card-title span').textContent = T('set.iranTitle');

    var iranTog = UI.el('label', { class: 'toggle' }, [
      UI.el('input', { type: 'checkbox', checked: !!s.iranDirect }),
      UI.el('span', { class: 'track' }),
    ]);
    iranTog.querySelector('input').onchange = function (e) {
      var on = e.target.checked;
      App.update(function (stx) { stx.settings.iranDirect = on; }, { rerender: false });
      UI.sendMsg({ type: 'apply' }).then(function () {});
      UI.toast(T(on ? 'set.iranOn' : 'set.iranOff'), 'ok');
    };
    iranCard.appendChild(setRow({
      title: T('set.iran'),
      desc: T('set.iranDesc'),
      example: T('set.iranExtraExample'),
      ctrl: iranTog,
    }));

    /* extra Iranian domains editor */
    var iranTa = UI.el('textarea', { class: 'textarea mono', dir: 'ltr', placeholder: 'mycompany.com' });
    iranTa.value = (s.iranExtra || []).join('\n');
    var iranSaveBtn = UI.el('button', { class: 'btn btn-sm btn-primary', html: UI.icon('check', 13) + '<span></span>' });
    iranSaveBtn.querySelector('span').textContent = T('common.save');
    iranSaveBtn.onclick = function () {
      var list = iranTa.value.split('\n').map(function (x) { return x.trim().toLowerCase().replace(/^www\./, '').replace(/^\*\./, ''); })
        .filter(function (x) { return x && /^[a-z0-9.-]+$/.test(x); });
      App.update(function (stx) { stx.settings.iranExtra = list; }, { rerender: false });
      UI.sendMsg({ type: 'apply' }).then(function () {});
      UI.toast(T('set.iranSaved'), 'ok');
    };
    iranCard.appendChild(UI.el('div', { class: 'col', style: { gap: '7px', marginTop: '4px' } }, [
      UI.el('div', { class: 'label', text: T('set.iranExtra') }),
      iranTa,
      UI.el('div', { class: 'row', style: { justifyContent: 'flex-end' } }, [iranSaveBtn]),
      UI.el('div', { class: 'hint', text: T('set.iranExtraDesc') }),
    ]));
    root.appendChild(iranCard);

    /* ================================================================
       SECTION — Auto-update from GitHub (v2.4)
       ================================================================ */
    root.appendChild(secHead('cloud-arrow-down', T('set.updateTitle'), 'g5'));
    var updCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('cloud-arrow-down', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.updateDesc') }),
    ]);
    updCard.querySelector('.card-title span').textContent = T('set.updateTitle');

    var updTog = UI.el('label', { class: 'toggle' }, [
      UI.el('input', { type: 'checkbox', checked: !!s.autoUpdate }),
      UI.el('span', { class: 'track' }),
    ]);
    updTog.querySelector('input').onchange = function (e) {
      App.update(function (stx) { stx.settings.autoUpdate = e.target.checked; }, { rerender: false });
      if (e.target.checked) UI.sendMsg({ type: 'check-update' }).then(function () { renderUpdateStatus(); });
    };
    updCard.appendChild(setRow({
      title: T('set.autoUpdate'),
      desc: T('set.autoUpdateDesc'),
      example: T('set.autoUpdateExample'),
      ctrl: updTog,
    }));

    var updStatus = UI.el('div', { class: 'row', style: { marginTop: '4px', flexWrap: 'wrap' } });
    updCard.appendChild(updStatus);
    var checkBtn = UI.el('button', { class: 'btn btn-sm btn-primary', html: UI.icon('arrow-rotate-right', 13) + '<span></span>' });
    checkBtn.querySelector('span').textContent = T('set.checkNow');
    checkBtn.onclick = function () {
      checkBtn.disabled = true;
      updStatus.innerHTML = '<span class="spinner"></span>';
      UI.sendMsg({ type: 'check-update' }).then(function (res) {
        checkBtn.disabled = false;
        renderUpdateStatus(res && res.update, res && res.error);
      });
    };
    updCard.appendChild(UI.el('div', { class: 'row', style: { marginTop: '7px', justifyContent: 'flex-end' } }, [
      UI.el('a', { class: 'btn btn-sm', href: PFM.SITE + '/releases', target: '_blank', rel: 'noopener noreferrer', html: UI.icon('github', 13) + '<span></span>' }),
      checkBtn,
    ]));
    var relLink = updCard.querySelector('a.btn span');
    if (relLink) relLink.textContent = T('set.releasesPage');

    function renderUpdateStatus(info, err) {
      updStatus.innerHTML = '';
      var parts = [];
      parts.push(UI.el('span', { class: 'chip', text: T('set.currentVersion') + ': v' + PFM.VERSION }));
      if (err && !info) {
        parts.push(UI.el('span', { class: 'chip chip-warn', text: T('upd.err') }));
      } else if (info) {
        parts.push(UI.el('span', { class: 'chip' + (info.newer ? ' chip-warn' : ' chip-ok'),
          text: T('set.latestVersion') + ': v' + info.latest + (info.newer ? '' : ' — ' + T('upd.upToDate')) }));
        if (info.checkedAt) parts.push(UI.el('span', { class: 'chip', text: T('upd.checkedAt') + ': ' + i18n.fmtDate(info.checkedAt) }));
      }
      parts.forEach(function (p) { updStatus.appendChild(p); });
    }
    /* seed from the background's cached info */
    UI.sendMsg({ type: 'get-update' }).then(function (res) {
      if (res && res.ok) renderUpdateStatus(res.update, null);
    });
    root.appendChild(updCard);

    /* ---- shortcuts ---- */
    var isFirefox = navigator.userAgent.indexOf('Firefox') !== -1;
    var kbdCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('keyboard', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.kbdDesc') }),
      UI.el('table', { class: 'kbd-table' }, [
        UI.el('tr', {}, [
          UI.el('td', { text: T('set.kbdNext') }),
          UI.el('td', { html: '<kbd>Alt + Shift + P</kbd>' }),
        ]),
        UI.el('tr', {}, [
          UI.el('td', { text: T('set.kbdPrev') }),
          UI.el('td', { html: '<kbd>Alt + Shift + O</kbd>' }),
        ]),
      ]),
      UI.el('div', { class: 'row', style: { marginTop: '9px' } }, [
        UI.el('span', { class: 'chip', text: isFirefox ? 'about:addons' : 'chrome://extensions/shortcuts' }),
        UI.el('button', { class: 'btn btn-sm', html: UI.icon('copy', 12) + '<span></span>', onclick: function (e) {
          UI.copyText(isFirefox ? 'about:addons' : 'chrome://extensions/shortcuts').then(function () {
            UI.toast(T('set.copied'), 'ok');
          });
        } }),
        UI.el('span', { class: 'muted', style: { fontSize: '0.68rem' }, text: T('set.kbdWhere') }),
      ]),
    ]);
    kbdCard.querySelector('.card-title span').textContent = T('set.kbdTitle');
    kbdCard.querySelector('.btn span').textContent = T('common.copy');
    root.appendChild(kbdCard);

    /* ---- danger zone ---- */
    var danger = UI.el('section', { class: 'card danger-zone' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('alert', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('set.dangerDesc') }),
      UI.el('div', { class: 'row' }, [
        UI.el('button', { class: 'btn btn-danger', html: UI.icon('refresh', 13) + '<span></span>', onclick: function () {
          UI.confirmModal({
            title: T('set.resetAll'),
            message: T('set.resetConfirm'),
            danger: true,
            confirmInput: i18n.lang() === 'fa' ? 'بازنشانی' : 'RESET',
            okLabel: T('set.resetAll'),
          }).then(function (yes) {
            if (!yes) return;
            var fresh = defaultState();
            fresh.settings.lang = App.state.settings.lang;
            fresh.settings.themeId = App.state.settings.themeId;
            fresh.settings.appearance = App.state.settings.appearance;
            Store.addSnapshot('reset-all', App.state).then(function () {
              App.setState(fresh);
              UI.toast(T('set.resetDone'), 'ok');
            });
          });
        } }),
      ]),
    ]);
    danger.querySelector('.card-title span').textContent = T('set.dangerTitle');
    danger.querySelector('.btn span').textContent = T('set.resetAll');
    root.appendChild(danger);
  },
};
