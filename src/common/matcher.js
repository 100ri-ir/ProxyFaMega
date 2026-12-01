/* ProxyFaMega — rule matcher + PAC generator (shared by backgrounds, options tester, demo) */
'use strict';

function wildcardToRegex(pattern) {
  var esc = String(pattern)
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  try { return new RegExp('^' + esc + '$', 'i'); } catch (e) { return null; }
}

function matchWildcard(str, pattern) {
  if (!pattern) return false;
  var re = wildcardToRegex(pattern);
  return re ? re.test(str) : false;
}

/* Domain match: "*.example.com" also matches the apex "example.com" */
function matchDomain(host, pattern) {
  if (!pattern) return false;
  var p = String(pattern).toLowerCase();
  var h = String(host || '').toLowerCase();
  if (matchWildcard(h, p)) return true;
  return p.indexOf('*.') === 0 && h === p.slice(2);
}

function matchRegex(str, pattern) {
  if (!pattern) return false;
  try { return new RegExp(pattern, 'i').test(str); } catch (e) { return false; }
}

function matchRule(rule, url, host) {
  if (!rule || !rule.enabled || !rule.pattern) return false;
  if (rule.type === 'domain') return matchDomain(host, rule.pattern);
  if (rule.type === 'url') return matchWildcard(url, rule.pattern);
  if (rule.type === 'regex') return matchRegex(url, rule.pattern);
  return false;
}

function isLocalHost(host) {
  if (!host) return true;
  var h = String(host).replace(/^\[|\]$/g, '');
  if (h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.localhost') || h.endsWith('.local')) return true;
  if (h.indexOf(':') !== -1) return /^f[cd][0-9a-f:]*$/i.test(h); /* IPv6 unique-local roughly */
  var m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    var a = +m[1], b = +m[2];
    return a === 127 || a === 10 || a === 0 ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 169 && b === 254);
  }
  return h.indexOf('.') === -1; /* plain hostname = LAN */
}

function bypassedByList(list, host) {
  if (!list) return false;
  for (var i = 0; i < list.length; i++) if (matchWildcard(host, list[i])) return true;
  return false;
}

function profileBypassList(state, profile) {
  var out = [];
  if (state.settings && state.settings.bypassLocal) out = out.concat(DEFAULT_BYPASS);
  if (profile && profile.bypass) out = out.concat(profile.bypass);
  return out;
}

/* ---------------- Iran direct (v2.4) ----------------
   When enabled, Iranian sites never go through a proxy — in EVERY proxied
   mode (fixed profile or auto switch). Non-.ir Iranian services are listed
   in IRAN_DIRECT_DOMAINS + the user's own iranExtra list. */
function iranDomainList(state) {
  var extra = (state.settings && Array.isArray(state.settings.iranExtra)) ? state.settings.iranExtra : [];
  return IRAN_DIRECT_DOMAINS.concat(extra.filter(function (d) { return d && typeof d === 'string'; }));
}

function isIranianHost(state, host) {
  if (!host) return false;
  var h = String(host).toLowerCase().replace(/^www\./, '');
  if (h === 'ir' || /(^|\.)ir$/.test(h)) return true;
  var list = iranDomainList(state);
  for (var i = 0; i < list.length; i++) {
    var d = String(list[i]).toLowerCase().replace(/^www\./, '').replace(/^\*\./, '');
    if (!d) continue;
    if (h === d || h.slice(-(d.length + 1)) === '.' + d) return true;
  }
  return false;
}

/* ---------------- exceptions (global per-site overrides) ----------------
   Checked FIRST whenever a proxy mode is active (fixed profile or auto
   switch): each rule routes a site DIRECT or through ANOTHER profile —
   on top of whatever profile happens to be active. */
function enabledExceptionRules(state) {
  var ex = state && state.exceptions;
  if (!ex || !ex.enabled || !Array.isArray(ex.rules)) return [];
  return ex.rules.filter(function (r) { return r && r.enabled && r.pattern; });
}

/* Decide which action handles a URL. Returns {action, rule?, reason}
   Priority: LAN -> exceptions -> Iran-direct -> profile bypass -> mode rules */
function decideForUrl(state, url, host) {
  if (state.settings && state.settings.bypassLocal && isLocalHost(host)) {
    return { action: 'direct', reason: 'local' };
  }
  /* global exceptions — top priority in every proxied mode */
  if (state.mode === 'profile' || state.mode === 'auto') {
    var exs = enabledExceptionRules(state);
    for (var e = 0; e < exs.length; e++) {
      var a = exs[e].action;
      if (a !== 'direct' && !findProfile(state, a)) continue; /* dangling rule -> skip */
      if (matchRule(exs[e], url, host)) return { action: a, rule: exs[e], reason: 'exception' };
    }
    /* Iran direct toggle (v2.4) — works in both proxied modes */
    if (state.settings && state.settings.iranDirect && isIranianHost(state, host)) {
      return { action: 'direct', reason: 'iran' };
    }
  }
  /* direct / system: nothing is proxied, no rules apply */
  if (state.mode === 'direct' || state.mode === 'system') {
    return { action: 'direct', reason: 'mode' };
  }
  if (state.mode === 'profile') {
    if (state.currentProfileId && bypassedByList((findProfile(state, state.currentProfileId) || {}).bypass, host)) {
      return { action: 'direct', reason: 'bypass' };
    }
    return { action: state.currentProfileId, reason: 'fixed' };
  }
  /* auto switch mode */
  var rules = (state.autoSwitch && state.autoSwitch.rules) || [];
  for (var i = 0; i < rules.length; i++) {
    if (matchRule(rules[i], url, host)) return { action: rules[i].action, rule: rules[i], reason: 'rule' };
  }
  return { action: (state.autoSwitch && state.autoSwitch.defaultAction) || 'direct', reason: 'default' };
}

function findProfile(state, id) {
  if (!state || !state.profiles) return null;
  for (var i = 0; i < state.profiles.length; i++) if (state.profiles[i].id === id) return state.profiles[i];
  return null;
}

/* PAC "PROXY h:p" string for an action id.
   Kill switch (v2.4): when ON, the "; DIRECT" fallback is suppressed —
   a dead proxy must fail loudly instead of leaking traffic direct. */
function pacFallbackSuffix(state) {
  var s = state.settings || {};
  return (s.fallbackDirect && !s.killSwitch) ? '; DIRECT' : '';
}

function pacResultFor(state, actionId, fallbackSuffix) {
  if (!actionId || actionId === 'direct') return '"DIRECT"';
  var p = findProfile(state, actionId);
  if (!p) return null;
  var proto = protoById(p.protocol);
  return JSON.stringify(proto.pac + ' ' + p.host + ':' + p.port + (fallbackSuffix || ''));
}

/* Emit PAC if-lines for one rule. Returns array of lines; empty when the rule
   cannot be represented (dangling profile etc). */
function pacRuleLines(state, r, res) {
  var out = [];
  if (res == null) return out;
  var pat = String(r.pattern);
  if (r.type === 'domain') {
    var low = pat.toLowerCase();
    var apex = low.indexOf('*.') === 0 ? low.slice(2) : null;
    var cond = 'shExpMatch(h, ' + JSON.stringify(low) + ')';
    if (apex) cond += ' || h === ' + JSON.stringify(apex);
    out.push('  if (' + cond + ') return ' + res + ';');
  } else if (r.type === 'url') {
    out.push('  if (shExpMatch(u, ' + JSON.stringify(String(r.pattern).toLowerCase()) + ')) return ' + res + ';');
  } else if (r.type === 'regex') {
    out.push('  try { if (new RegExp(' + JSON.stringify(r.pattern) + ', "i").test(url)) return ' + res + '; } catch (e) {}');
  }
  return out;
}

function pacLocalBypassLines(state) {
  var out = [];
  if (state.settings && state.settings.bypassLocal) {
    out.push('  if (isPlainHostName(h) || h === "localhost" || h === "::1" || /[.]local$/.test(h)) return "DIRECT";');
    out.push('  if (/^(127|10|0)[.]/.test(h) || /^192[.]168[.]/.test(h) || /^169[.]254[.]/.test(h) || /^172[.](1[6-9]|2[0-9]|3[01])[.]/.test(h)) return "DIRECT";');
  }
  return out;
}

/* PAC lines for the Iran-direct toggle (v2.4): .ir TLD + known Iranian
   domains -> DIRECT, before any other routing decision. */
function pacIranLines(state) {
  var out = [];
  if (!(state.settings && state.settings.iranDirect)) return out;
  out.push('  if (/(^|\.)ir$/.test(h)) return "DIRECT";');
  var list = iranDomainList(state);
  var conds = [];
  list.forEach(function (d) {
    var dom = String(d).toLowerCase().replace(/^www\./, '').replace(/^\*\./, '');
    if (!dom || dom === 'ir') return;
    conds.push('h === ' + JSON.stringify(dom) + ' || shExpMatch(h, "*.' + dom + '")');
  });
  for (var i = 0; i < conds.length; i += 8) {
    out.push('  if (' + conds.slice(i, i + 8).join(' || ') + ') return "DIRECT";');
  }
  return out;
}

/* Build a PAC script implementing auto-switch mode (Chromium).
   Global exceptions are checked BEFORE the auto-switch rules. */
function buildPac(state) {
  var rules = ((state.autoSwitch && state.autoSwitch.rules) || []).filter(function (r) { return r.enabled; });
  var fb = pacFallbackSuffix(state);
  var out = [];
  out.push('function FindProxyForURL(url, host) {');
  out.push('  var h = String(host || "").toLowerCase();');
  out.push('  var u = String(url || "").toLowerCase();');
  out.push.apply(out, pacLocalBypassLines(state));
  enabledExceptionRules(state).forEach(function (r) {
    out.push.apply(out, pacRuleLines(state, r, pacResultFor(state, r.action, fb)));
  });
  out.push.apply(out, pacIranLines(state));
  for (var i = 0; i < rules.length; i++) {
    out.push.apply(out, pacRuleLines(state, rules[i], pacResultFor(state, rules[i].action, fb)));
  }
  var def = pacResultFor(state, state.autoSwitch && state.autoSwitch.defaultAction, fb);
  out.push('  return ' + (def == null ? '"DIRECT"' : def) + ';');
  out.push('}');
  return out.join('\n');
}

/* Build a PAC script implementing FIXED-PROFILE mode with exceptions
   (Chromium): LAN -> exceptions -> Iran-direct -> the profile's own bypass
   list -> profile. Used when a fixed profile is active AND global exceptions
   or Iran-direct exist — fixed_servers alone cannot route one site through
   another proxy. */
function profileNeedsPac(state) {
  return enabledExceptionRules(state).length > 0 || !!(state.settings && state.settings.iranDirect);
}

function buildPacForProfile(state) {
  var p = findProfile(state, state.currentProfileId);
  var fb = pacFallbackSuffix(state);
  var out = [];
  out.push('function FindProxyForURL(url, host) {');
  out.push('  var h = String(host || "").toLowerCase();');
  out.push('  var u = String(url || "").toLowerCase();');
  out.push.apply(out, pacLocalBypassLines(state));
  enabledExceptionRules(state).forEach(function (r) {
    out.push.apply(out, pacRuleLines(state, r, pacResultFor(state, r.action, fb)));
  });
  out.push.apply(out, pacIranLines(state));
  if (p && Array.isArray(p.bypass)) {
    p.bypass.forEach(function (pattern) {
      var pat = String(pattern || '').trim();
      if (!pat || pat.indexOf('<') !== -1 || pat.indexOf('>') !== -1) return; /* Chromium keywords like <local> — covered by the LAN lines */
      out.push.apply(out, pacRuleLines(state, { type: 'domain', pattern: pat }, '"DIRECT"'));
    });
  }
  var res = p ? pacResultFor(state, p.id, fb) : null;
  out.push('  return ' + (res == null ? '"DIRECT"' : res) + ';');
  out.push('}');
  return out.join('\n');
}

/* Friendly description of the effective connection (for UIs) */
function effectiveInfo(state, L) {
  if (!state.applied || state.mode === 'system') {
    return { icon: 'desktop', svg: 'monitor', label: L('پروکسی سیستم', 'System proxy'), sub: L('مرورگر از تنظیمات خود سیستم پیروی می‌کند', 'Browser follows OS settings'), grad: 'g12' };
  }
  if (state.mode === 'direct') {
    return { icon: 'ban', svg: 'ban', label: L('اتصال مستقیم', 'Direct connection'), sub: L('بدون هیچ پروکسی', 'No proxy at all'), grad: 'g12' };
  }
  if (state.mode === 'auto') {
    var d = state.autoSwitch.defaultAction;
    var dp = findProfile(state, d);
    return {
      icon: 'shuffle', svg: 'shuffle', label: L('سوییچ خودکار', 'Auto switch'),
      sub: L('بر اساس قوانین — پیش‌فرض: ', 'Rule-based — default: ') + (dp ? dp.name : L('مستقیم', 'Direct')),
      grad: 'g4',
    };
  }
  var p = findProfile(state, state.currentProfileId);
  if (p) {
    return { icon: p.icon, svg: null, label: p.name, sub: p.protocol + '://' + p.host + ':' + p.port, grad: p.color, profile: p };
  }
  return { icon: 'triangle-exclamation', svg: 'alert', label: L('پروفایل حذف‌شده', 'Missing profile'), sub: '', grad: 'g12' };
}
