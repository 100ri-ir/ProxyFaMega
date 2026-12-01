/* ProxyFaMega — options UI helpers (icons, modal, toast, misc) */
'use strict';

var UI = (function () {

  /* ---------------- tiny DOM builder ---------------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), v);
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k === 'checked' || k === 'disabled' || k === 'selected') { if (v) node[k] = true; }
        else if (k === 'hidden') node.hidden = !!v;
        else if (typeof v === 'boolean') { if (v) node.setAttribute(k, ''); }
        else node.setAttribute(k, v);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- icon set: Font Awesome 6 Free ----------------
     All glyphs come from common/fa-icons.js (inlined FA paths).
     Old internal names are kept as aliases so existing views keep working. */
  var ICON_ALIASES = {
    home: 'house', layers: 'layer-group', shuffle: 'shuffle', gear: 'gear',
    database: 'database', info: 'circle-info', plus: 'plus', edit: 'pen',
    copy: 'copy', trash: 'trash-can', check: 'check', x: 'xmark',
    download: 'download', upload: 'upload', clock: 'clock', zap: 'bolt',
    sun: 'sun', moon: 'moon', monitor: 'desktop', search: 'magnifying-glass',
    chevronUp: 'chevron-up', chevronDown: 'chevron-down', refresh: 'arrow-rotate-right',
    shield: 'shield-halved', users: 'users', alert: 'triangle-exclamation',
    keyboard: 'keyboard', cloud: 'cloud', link: 'link', lock: 'lock',
    history: 'clock-rotate-left', globe: 'globe', play: 'play', stop: 'stop',
    key: 'key', file: 'file-lines', sparkle: 'wand-magic-sparkles',
    arrowUp: 'arrow-up', arrowDown: 'arrow-down',
  };

  function icon(name, size) {
    var fa = ICON_ALIASES[name] || name; /* unknown names pass through as FA ids */
    return faIcon(fa, size || 18);
  }

  /* profile identity icon: migrate legacy emoji -> FA id, then render */
  function profileIcon(iconId, size) {
    return faIcon(migrateProfileIcon(iconId), size || 16);
  }

  /* ---------------- toast ---------------- */
  function toast(msg, kind) {
    var root = document.getElementById('toastRoot');
    var t = el('div', { class: 'toast ' + (kind || ''), html: icon(kind === 'err' ? 'alert' : (kind === 'ok' ? 'check' : 'sparkle'), 15) + '<span></span>' });
    t.lastChild.textContent = msg;
    root.appendChild(t);
    setTimeout(function () {
      t.classList.add('hide');
      setTimeout(function () { t.remove(); }, 350);
    }, 2600);
  }

  /* ---------------- modal ---------------- */
  function openModal(titleText, bodyNode, opts) {
    opts = opts || {};
    var root = document.getElementById('modalRoot');
    var overlay = el('div', { class: 'modal-overlay' });
    var box = el('div', { class: 'modal', style: opts.width ? { maxWidth: opts.width } : null });
    var head = el('div', { class: 'modal-head' }, [
      el('div', { class: 'modal-title', html: (opts.icon ? icon(opts.icon, 19) : '') + '<span></span>' }),
      el('button', { class: 'btn-icon', html: icon('x', 15), onclick: close }),
    ]);
    head.querySelector('span').textContent = titleText;
    var body = el('div', { class: 'modal-body' }, [bodyNode]);
    box.appendChild(head);
    box.appendChild(body);
    overlay.appendChild(box);
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
    root.appendChild(overlay);

    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      overlay.remove();
      if (opts.onClose) opts.onClose();
    }
    return { close: close, box: box };
  }

  function confirmModal(opts) {
    return new Promise(function (resolve) {
      var body = el('div', { class: 'col', style: { gap: '16px' } }, [
        el('div', { class: 'muted', text: opts.message || '' }),
        opts.confirmInput ? el('div', {}, [
          el('input', { class: 'input', placeholder: opts.confirmInput, on: { input: function (e) {
            var btn = body.querySelector('.btn-danger');
            if (btn) btn.disabled = e.target.value.trim() !== opts.confirmInput;
          } } }),
        ]) : null,
        el('div', { class: 'row', style: { justifyContent: 'flex-end' } }, [
          el('button', { class: 'btn btn-ghost', text: opts.cancelLabel || i18n.t('common.cancel'), onclick: function () { m.close(); resolve(false); } }),
          el('button', { class: 'btn ' + (opts.danger ? 'btn-danger' : 'btn-primary'), text: opts.okLabel || i18n.t('common.ok'), disabled: !!opts.confirmInput, onclick: function () { m.close(); resolve(true); } }),
        ]),
      ]);
      var m = openModal(opts.title || i18n.t('common.confirm'), body, { icon: opts.danger ? 'alert' : 'info', width: '420px' });
      m.onClose = null;
    });
  }

  /* ---------------- messaging ---------------- */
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

  function debounce(fn, ms) {
    var t = null;
    return function () {
      var args = arguments;
      var self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  function uid(prefix) {
    return (prefix || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return Promise.resolve();
  }

  return {
    el: el, escapeHtml: escapeHtml, icon: icon, profileIcon: profileIcon, toast: toast,
    openModal: openModal, confirmModal: confirmModal,
    sendMsg: sendMsg, debounce: debounce, download: download, uid: uid, copyText: copyText,
  };
})();
