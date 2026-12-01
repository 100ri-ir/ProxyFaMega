/* ProxyFaMega — rules & exceptions view (tester, exceptions, auto rules, presets) */
'use strict';

window.VIEWS = window.VIEWS || {};

VIEWS.auto = {
  icon: 'shuffle',

  render: function (root) {
    var st = App.state;
    var T = i18n.t;

    /* ---------------- URL tester ---------------- */
    var testInput = UI.el('input', { class: 'input mono', dir: 'ltr', placeholder: 'https://www.youtube.com/watch?v=...' });
    var resultBox = UI.el('div', { class: 'tester-result', style: { display: 'none' } });

    function runTest() {
      var raw = testInput.value.trim();
      if (!raw) { resultBox.style.display = 'none'; return; }
      var url = raw.indexOf('://') === -1 ? 'https://' + raw : raw;
      var host = '';
      try { host = new URL(url).hostname; } catch (e) { host = raw; }
      var d = decideForUrl(App.state, url, host);
      var prof = d.action !== 'direct' ? findProfile(App.state, d.action) : null;
      resultBox.style.display = 'flex';
      resultBox.innerHTML = '';
      var parts = [
        UI.el('span', { class: 'chip', text: host }),
        UI.el('span', { class: 'tr-arrow', text: '←' }),
        prof
          ? UI.el('span', { class: 'chip chip-accent', html: UI.profileIcon(prof.icon, 11) + '<span></span>' })
          : UI.el('span', { class: 'chip', text: T('auto.direct') }),
      ];
      parts.forEach(function (p) { resultBox.appendChild(p); });
      if (prof) parts[2].querySelector('span').textContent = prof.name;
      if (d.reason === 'iran') {
        resultBox.appendChild(UI.el('span', { class: 'chip chip-ok', text: T('iran.chip') + ' · ' + T('auto.direct') }));
      } else if (d.rule) {
        var isExc = d.reason === 'exception';
        resultBox.appendChild(UI.el('span', {
          class: 'chip ' + (isExc ? 'chip-ok' : 'chip-warn'),
          text: T(isExc ? 'auto.matchedException' : 'auto.matchedRule') + ': ' + d.rule.pattern,
        }));
      } else {
        resultBox.appendChild(UI.el('span', { class: 'muted', style: { fontSize: '0.72rem' }, text: T('auto.noMatch') }));
      }
    }
    testInput.addEventListener('input', UI.debounce(runTest, 200));

    var tester = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('search', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('auto.testerDesc') }),
      UI.el('div', { class: 'tester-row' }, [testInput]),
      resultBox,
    ]);
    tester.querySelector('.card-title span').textContent = T('auto.testerTitle');

    /* ---------------- exceptions (global per-site overrides) ---------------- */
    var excCard = UI.el('section', { class: 'card exc-card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('zap', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('exc.desc') }),
    ]);
    excCard.querySelector('.card-title span').textContent = T('exc.title');

    /* master toggle row */
    var excTog = UI.el('label', { class: 'toggle' }, [
      UI.el('input', { type: 'checkbox', checked: st.exceptions.enabled !== false }),
      UI.el('span', { class: 'track' }),
    ]);
    excTog.querySelector('input').onchange = function (e) {
      App.update(function (s) { s.exceptions.enabled = e.target.checked; }, { rerender: false });
      excCard.classList.toggle('exc-off', !e.target.checked);
    };
    excCard.appendChild(UI.el('div', { class: 'set-row exc-master' }, [
      UI.el('div', { class: 's-body' }, [
        UI.el('div', { class: 's-title', text: T('exc.master') }),
        UI.el('div', { class: 's-desc', text: T('exc.masterDesc') }),
        UI.el('span', { class: 's-example', text: T('exc.example') }),
      ]),
      UI.el('div', { class: 's-ctrl' }, [excTog]),
    ]));
    if (st.exceptions.enabled === false) excCard.classList.add('exc-off');

    /* exception rules list */
    var excList = UI.el('div', { class: 'col', style: { gap: '6px' } });
    excCard.appendChild(excList);

    /* add-exception row */
    excCard.appendChild(UI.el('hr', { class: 'divider' }));
    excCard.appendChild(buildAddRow('exc', T('exc.addRule'), function (rule) {
      App.update(function (s) { s.exceptions.rules.push(rule); });
      UI.toast(T('exc.ruleAdded'), 'ok');
    }));

    /* ---------------- auto-switch rules ---------------- */
    var rulesCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('shuffle', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('auto.rulesDesc') }),
    ]);
    rulesCard.querySelector('.card-title span').textContent = T('auto.rulesTitle');

    var defSelect = UI.el('select', { class: 'select', style: { width: '230px' } });
    defSelect.appendChild(UI.el('option', { value: 'direct', text: T('auto.direct') }));
    st.profiles.forEach(function (p) {
      defSelect.appendChild(UI.el('option', { value: p.id, text: p.name }));
    });
    defSelect.value = st.autoSwitch.defaultAction;
    defSelect.onchange = function () {
      App.update(function (s) { s.autoSwitch.defaultAction = defSelect.value; });
    };
    rulesCard.appendChild(UI.el('div', { class: 'set-row' }, [
      UI.el('div', { class: 's-body' }, [
        UI.el('div', { class: 's-title', text: T('auto.defaultAction') }),
        UI.el('div', { class: 's-desc', text: T('auto.defaultDesc') }),
        UI.el('span', { class: 's-example', text: T('auto.defaultExample') }),
      ]),
      UI.el('div', { class: 's-ctrl' }, [defSelect]),
    ]));

    var list = UI.el('div', { class: 'col', style: { gap: '6px' } });
    rulesCard.appendChild(UI.el('hr', { class: 'divider' }));
    rulesCard.appendChild(list);

    rulesCard.appendChild(UI.el('hr', { class: 'divider' }));
    rulesCard.appendChild(buildAddRow('rule', T('auto.addRule'), function (rule) {
      App.update(function (s) { s.autoSwitch.rules.push(rule); });
      UI.toast(T('auto.ruleAdded'), 'ok');
    }));

    /* ---------------- presets ---------------- */
    var presetsCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('sparkle', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('auto.presetsDesc') }),
      UI.el('div', { class: 'preset-grid' }),
    ]);
    presetsCard.querySelector('.card-title span').textContent = T('auto.presetsTitle');
    var pgrid = presetsCard.querySelector('.preset-grid');

    PRESETS.forEach(function (preset) {
      var sel = UI.el('select', { class: 'select' });
      st.profiles.forEach(function (p) {
        sel.appendChild(UI.el('option', { value: p.id, text: p.name }));
      });
      if (st.profiles.length) sel.value = st.profiles[0].id;

      var applyBtn = UI.el('button', { class: 'btn btn-primary btn-sm', text: T('auto.applyPreset') });
      applyBtn.onclick = function () {
        if (!st.profiles.length) return UI.toast(T('popup.noProfiles'), 'err');
        UI.confirmModal({
          title: preset.fa + ' / ' + preset.en,
          message: (i18n.lang() === 'fa' ? preset.desc.fa : preset.desc.en) + '\n\n' + T('auto.presetConfirm'),
          okLabel: T('auto.applyPreset'),
        }).then(function (yes) {
          if (!yes) return;
          App.update(function (s) { applyPreset(s, preset.id, sel.value); }, { snapshot: 'preset:' + preset.id });
          UI.toast(T('auto.presetDone'), 'ok');
        });
      };

      pgrid.appendChild(UI.el('div', { class: 'card preset-card', style: { boxShadow: 'none' } }, [
        UI.el('div', { class: 'pr-head' }, [
          UI.el('span', { class: 'pr-ico', html: UI.icon('sparkle', 14) }),
          UI.el('span', { text: i18n.lang() === 'fa' ? preset.fa : preset.en }),
        ]),
        UI.el('div', { class: 'pr-desc', text: i18n.lang() === 'fa' ? preset.desc.fa : preset.desc.en }),
        UI.el('div', { class: 'pr-apply' }, [sel, applyBtn]),
      ]));
    });

    root.appendChild(tester);
    root.appendChild(excCard);
    root.appendChild(rulesCard);
    root.appendChild(presetsCard);

    renderExcRows(excList);
    renderRuleRows(list);

    /* ---------------- helpers ---------------- */

    /* add-row builder shared by exceptions & auto rules */
    function buildAddRow(kind, addLabel, onAdd) {
      var addType = UI.el('select', { class: 'select' });
      [['domain', T('auto.typeDomain')], ['url', T('auto.typeUrl')], ['regex', T('auto.typeRegex')]].forEach(function (x) {
        addType.appendChild(UI.el('option', { value: x[0], text: x[1] }));
      });
      var addPattern = UI.el('input', { class: 'input mono', dir: 'ltr', placeholder: kind === 'exc' ? '*.youtube.com' : '*.example.com' });
      var addAction = UI.el('select', { class: 'select' });
      addAction.appendChild(UI.el('option', { value: 'direct', text: T('auto.direct') }));
      st.profiles.forEach(function (p) {
        addAction.appendChild(UI.el('option', { value: p.id, text: p.name }));
      });
      if (kind === 'exc') {
        addAction.value = 'direct';
      } else if (st.profiles.length) {
        addAction.value = st.profiles[0].id;
      }
      var addBtn = UI.el('button', { class: 'btn btn-primary', html: UI.icon('plus', 14) + '<span></span>' });
      addBtn.querySelector('span').textContent = addLabel;

      function doAdd() {
        var pattern = addPattern.value.trim();
        if (!pattern) return UI.toast(T('err.pattern'), 'err');
        onAdd({ id: UI.uid('r'), type: addType.value, pattern: pattern, action: addAction.value, enabled: true });
      }
      addBtn.onclick = doAdd;
      addPattern.addEventListener('keydown', function (e) { if (e.key === 'Enter') doAdd(); });

      return UI.el('div', { class: 'add-rule' }, [
        UI.el('div', { class: 'f', style: { flex: '0.8' } }, [UI.el('div', { class: 'label', text: T('auto.fType') }), addType]),
        UI.el('div', { class: 'f' }, [UI.el('div', { class: 'label', text: T('auto.fPattern') }), addPattern]),
        UI.el('div', { class: 'f', style: { flex: '0.9' } }, [UI.el('div', { class: 'label', text: T('auto.fAction') }), addAction]),
        addBtn,
      ]);
    }

    /* one rule row (shared renderer) */
    function buildRuleRow(rule, idx, rulesArr, rerenderRows) {
      var row = UI.el('div', { class: 'rule-row' + (rule.enabled ? '' : ' off') });

      var tog = UI.el('label', { class: 'toggle' }, [
        UI.el('input', { type: 'checkbox', checked: rule.enabled }),
        UI.el('span', { class: 'track' }),
      ]);
      tog.querySelector('input').onchange = function (e) {
        App.update(function (s) { rulesArr[idx].enabled = e.target.checked; }, { rerender: false });
        row.classList.toggle('off', !e.target.checked);
        if (testInput.value) runTest();
      };

      var typeSel = UI.el('select', { class: 'select' });
      [['domain', T('auto.typeDomain')], ['url', T('auto.typeUrl')], ['regex', T('auto.typeRegex')]].forEach(function (x) {
        typeSel.appendChild(UI.el('option', { value: x[0], text: x[1] }));
      });
      typeSel.value = rule.type;
      typeSel.onchange = function () {
        App.update(function (s) { rulesArr[idx].type = typeSel.value; }, { rerender: false });
        if (testInput.value) runTest();
      };

      var pat = UI.el('input', { class: 'input r-pattern', value: rule.pattern, dir: 'ltr' });
      pat.addEventListener('change', function () {
        var v = pat.value.trim();
        if (!v) return;
        App.update(function (s) { rulesArr[idx].pattern = v; }, { rerender: false });
        if (testInput.value) runTest();
      });

      var actSel = UI.el('select', { class: 'select' });
      actSel.appendChild(UI.el('option', { value: 'direct', text: T('auto.direct') }));
      st.profiles.forEach(function (p) {
        actSel.appendChild(UI.el('option', { value: p.id, text: p.name }));
      });
      actSel.value = rule.action;
      actSel.onchange = function () {
        App.update(function (s) { rulesArr[idx].action = actSel.value; }, { rerender: false });
        if (testInput.value) runTest();
      };

      var upBtn = UI.el('button', { class: 'btn-icon', html: UI.icon('arrowUp', 13), title: T('auto.moveUp') });
      upBtn.onclick = function () {
        if (idx === 0) return;
        App.update(function (s) {
          var tmp = rulesArr[idx - 1];
          rulesArr[idx - 1] = rulesArr[idx];
          rulesArr[idx] = tmp;
        });
      };
      var delBtn = UI.el('button', { class: 'btn-icon danger', html: UI.icon('trash', 13), title: T('profiles.delete') });
      delBtn.onclick = function () {
        App.update(function (s) { rulesArr.splice(idx, 1); });
      };

      row.appendChild(tog);
      row.appendChild(typeSel);
      row.appendChild(pat);
      row.appendChild(actSel);
      row.appendChild(upBtn);
      row.appendChild(delBtn);
      return row;
    }

    function renderExcRows(listEl) {
      listEl.innerHTML = '';
      if (!st.exceptions.rules.length) {
        listEl.appendChild(UI.el('div', { class: 'muted', style: { textAlign: 'center', padding: '12px', fontSize: '0.8rem' }, text: T('exc.noRules') }));
        return;
      }
      st.exceptions.rules.forEach(function (r, idx) {
        listEl.appendChild(buildRuleRow(r, idx, st.exceptions.rules, renderExcRows));
      });
    }

    function renderRuleRows(listEl) {
      listEl.innerHTML = '';
      if (!st.autoSwitch.rules.length) {
        listEl.appendChild(UI.el('div', { class: 'muted', style: { textAlign: 'center', padding: '12px', fontSize: '0.8rem' }, text: T('auto.noRules') }));
        return;
      }
      st.autoSwitch.rules.forEach(function (r, idx) {
        listEl.appendChild(buildRuleRow(r, idx, st.autoSwitch.rules, renderRuleRows));
      });
    }
  },
};

/* applies a preset to a state object (mutates) */
function applyPreset(st, presetId, profileId) {
  var rules = st.autoSwitch.rules;
  function hasPattern(p) {
    return rules.some(function (r) { return r.pattern === p; });
  }
  function addRules(list, action) {
    list.forEach(function (d) {
      var sub = '*.' + d;
      if (!hasPattern(d)) rules.push({ id: UI.uid('r'), type: 'domain', pattern: d, action: action, enabled: true });
      if (!hasPattern(sub)) rules.push({ id: UI.uid('r'), type: 'domain', pattern: sub, action: action, enabled: true });
    });
  }
  if (presetId === 'iran-first') {
    st.autoSwitch.defaultAction = profileId;
    if (!hasPattern('*.ir')) rules.push({ id: UI.uid('r'), type: 'domain', pattern: '*.ir', action: 'direct', enabled: true });
    addRules(IRAN_DIRECT_DOMAINS, 'direct');
  } else if (presetId === 'google-only') {
    st.autoSwitch.defaultAction = 'direct';
    addRules(GOOGLE_DOMAINS, profileId);
  } else if (presetId === 'social') {
    addRules(SOCIAL_DOMAINS, profileId);
  } else if (presetId === 'all-proxy') {
    st.autoSwitch.defaultAction = profileId;
  }
}
