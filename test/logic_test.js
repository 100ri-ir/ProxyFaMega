/* ProxyFaMega — logic tests (node) */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.join(__dirname, '..', 'src');
const ctx = { console, Date, Math, JSON, RegExp, Promise, setTimeout };
vm.createContext(ctx);

for (const f of ['common/fa-icons.js', 'common/constants.js', 'common/i18n.js', 'common/defaults.js', 'common/matcher.js']) {
  vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx, { filename: f });
}

let failures = 0;
function ok(cond, name) {
  if (cond) { console.log('  ✓', name); }
  else { console.error('  ✗ FAIL:', name); failures++; }
}

const G = ctx;

console.log('— defaults —');
const defs = G.defaultState();
ok(defs.settings.lang === 'fa', 'default language is fa');
ok(defs.settings.iranDirect === true, 'Iran direct defaults ON');
ok(defs.settings.webRtcShield === true, 'WebRTC shield defaults ON');
ok(defs.settings.killSwitch === true, 'kill switch defaults ON');
ok(defs.settings.autoUpdate === true, 'auto-update defaults ON');
ok(Array.isArray(defs.settings.iranExtra) && defs.settings.iranExtra.length === 0, 'iranExtra starts empty');
ok(defs.profiles.length === 10, '10 default app profiles');
ok(!defs.profiles.some(p => p.id === 'arman-vpn'), 'the 100riVPN profile is gone with the module');
const fxp = defs.profiles.find(p => p.id === 'firefox');
ok(fxp && fxp.port === 10810 && fxp.protocol === 'socks5' && fxp.host === '127.0.0.1', 'Firefox Proxy profile is back on SOCKS5 127.0.0.1:10810');
const hiddify = defs.profiles.find(p => p.id === 'hiddify');
ok(hiddify && hiddify.port === 12334, 'Hiddify port 12334');
const v2 = defs.profiles.find(p => p.id === 'v2rayn');
ok(v2 && v2.port === 10808 && v2.protocol === 'socks5', 'v2rayN socks5 10808');
const nb = defs.profiles.find(p => p.id === 'nekobox');
ok(nb && nb.port === 2080, 'NekoBox port 2080');
const happ = defs.profiles.find(p => p.id === 'happ');
ok(happ && happ.port === 10808, 'Happ port 10808');
ok(defs.profiles.some(p => p.id === 'firefox'), 'the Firefox (10810) profile is back by user request');

console.log('— matching —');
ok(G.matchWildcard('www.youtube.com', '*.youtube.com') === true, 'wildcard *.youtube.com matches www');
ok(G.matchWildcard('youtube.com', '*.youtube.com') === false, 'plain wildcard does not match apex');
ok(G.matchDomain('youtube.com', '*.youtube.com') === true, 'domain match: *.youtube.com also covers the apex');
ok(G.matchDomain('www.youtube.com', '*.youtube.com') === true, 'domain match: wildcard covers subdomain');
ok(G.matchDomain('notyoutube.com', '*.youtube.com') === false, 'domain match: no false positives');
ok(G.matchWildcard('api.example.com', 'api.*.com') === true, 'middle wildcard');
ok(G.matchRegex('https://x.com/jack', 'x\\.com') === true, 'regex match');
ok(G.isLocalHost('localhost') && G.isLocalHost('192.168.1.4') && G.isLocalHost('172.20.3.9'), 'local detection');
ok(!G.isLocalHost('google.com') && !G.isLocalHost('8.8.8.8'), 'non-local detection');

console.log('— decideForUrl —');
const st = G.defaultState();
st.settings.iranDirect = false; /* classic routing — Iran-direct has its own section below */
st.settings.killSwitch = false; /* classic fallback behavior — kill switch has its own section */
st.mode = 'auto';
st.autoSwitch.rules.push({ id: 'r1', type: 'domain', pattern: '*.youtube.com', action: 'hiddify', enabled: true });
st.autoSwitch.rules.push({ id: 'r2', type: 'domain', pattern: '*.ir', action: 'direct', enabled: true });
let d = G.decideForUrl(st, 'https://www.youtube.com/x', 'www.youtube.com');
ok(d.action === 'hiddify' && d.reason === 'rule', 'youtube -> hiddify');
d = G.decideForUrl(st, 'https://www.gsm.ir/x', 'www.gsm.ir');
ok(d.action === 'direct' && d.reason === 'rule', '*.ir -> direct');
d = G.decideForUrl(st, 'https://random.org', 'random.org');
ok(d.action === 'direct' && d.reason === 'default', 'no match -> default');
d = G.decideForUrl(st, 'http://192.168.1.1/admin', '192.168.1.1');
ok(d.reason === 'local', 'LAN bypass');
st.mode = 'profile';
d = G.decideForUrl(st, 'https://example.com', 'example.com');
ok(d.action === 'hiddify' && d.reason === 'fixed', 'fixed profile mode');

console.log('— exceptions (per-site overrides) —');
st.exceptions.rules.push({ id: 'x1', type: 'domain', pattern: '*.aparat.com', action: 'direct', enabled: true });
st.exceptions.rules.push({ id: 'x2', type: 'domain', pattern: '*.youtube.com', action: 'tor', enabled: true });
st.exceptions.rules.push({ id: 'x3', type: 'domain', pattern: '*.dangling.com', action: 'no-such-profile', enabled: true });
d = G.decideForUrl(st, 'https://www.aparat.com/v', 'www.aparat.com');
ok(d.action === 'direct' && d.reason === 'exception', 'profile mode: exception routes a site direct');
d = G.decideForUrl(st, 'https://www.youtube.com/x', 'www.youtube.com');
ok(d.action === 'tor' && d.reason === 'exception', 'profile mode: exception routes a site through ANOTHER profile');
d = G.decideForUrl(st, 'https://aparat.com/', 'aparat.com');
ok(d.action === 'direct' && d.reason === 'exception', 'exception covers the apex domain too');
d = G.decideForUrl(st, 'https://www.dangling.com/', 'www.dangling.com');
ok(d.action === 'hiddify' && d.reason === 'fixed', 'exception pointing at a deleted profile is skipped');
d = G.decideForUrl(st, 'https://other.com/', 'other.com');
ok(d.action === 'hiddify' && d.reason === 'fixed', 'non-matching sites keep the fixed profile');
st.exceptions.rules.forEach(r => { if (r.id === 'x1') r.enabled = false; });
d = G.decideForUrl(st, 'https://www.aparat.com/v', 'www.aparat.com');
ok(d.action === 'hiddify' && d.reason === 'fixed', 'disabled exception is ignored');
st.exceptions.rules.forEach(r => { if (r.id === 'x1') r.enabled = true; });
st.exceptions.enabled = false;
d = G.decideForUrl(st, 'https://www.aparat.com/v', 'www.aparat.com');
ok(d.action === 'hiddify' && d.reason === 'fixed', 'exceptions master switch off -> fixed profile applies');
st.exceptions.enabled = true;
/* exceptions keep priority in auto mode too */
st.mode = 'auto';
d = G.decideForUrl(st, 'https://www.youtube.com/x', 'www.youtube.com');
ok(d.action === 'tor' && d.reason === 'exception', 'auto mode: exception wins over auto rules');
/* profile bypass list still honored when no exception matches */
st.mode = 'profile';
st.profiles.find(p => p.id === 'hiddify').bypass = ['*.corp.ir'];
d = G.decideForUrl(st, 'https://intranet.corp.ir/', 'intranet.corp.ir');
ok(d.action === 'direct' && d.reason === 'bypass', 'profile bypass list still direct');
st.mode = 'direct';
d = G.decideForUrl(st, 'https://www.youtube.com/x', 'www.youtube.com');
ok(d.action === 'direct', 'direct mode stays fully direct (no exception proxies)');

console.log('— PAC generation —');
st.mode = 'auto';
st.settings.fallbackDirect = false;
const pac = G.buildPac(st);
ok(pac.includes('function FindProxyForURL'), 'PAC has FindProxyForURL');
ok(pac.includes('shExpMatch(h, "*.youtube.com")'), 'PAC embeds youtube rule');
ok(pac.includes('SOCKS5 127.0.0.1:9050'), 'PAC maps the youtube exception to the Tor profile');
ok(pac.indexOf('9050') < pac.indexOf('12334'), 'PAC: exception line comes before the auto rule line');
ok(pac.includes('192[.]168'), 'PAC bypasses LAN');
// fallback variant
st.settings.fallbackDirect = true;
const pac2 = G.buildPac(st);
ok(pac2.includes('SOCKS5 127.0.0.1:12334; DIRECT'), 'fallbackDirect appends ; DIRECT');
st.settings.fallbackDirect = false;

console.log('— PAC generation (fixed profile + exceptions) —');
st.mode = 'profile';
const pacP = G.buildPacForProfile(st);
ok(pacP.includes('function FindProxyForURL'), 'profile PAC has FindProxyForURL');
ok(pacP.includes('SOCKS5 127.0.0.1:9050'), 'profile PAC routes the exception site through the other profile');
ok(pacP.includes('return "SOCKS5 127.0.0.1:12334";'), 'profile PAC falls back to the active profile (Hiddify 12334)');
ok(pacP.indexOf('9050') < pacP.indexOf('12334'), 'profile PAC: exceptions are checked before the profile fallback');
ok(pacP.includes('shExpMatch(h, "*.corp.ir")'), 'profile PAC honors the profile bypass list');
ok(!pacP.includes('no-such-profile'), 'profile PAC skips dangling exception actions');

console.log('— PAC script syntax check —');
try {
  /* stub PAC-engine built-ins that Chrome provides natively */
  vm.runInContext('function isPlainHostName(h){ return String(h).indexOf(".") === -1; } function shExpMatch(s,p){ var e=p.replace(/[.+^${}()|[\\]\\\\]/g,"\\\\$&").replace(/\\*/g,".*").replace(/\\?/g,"."); return new RegExp("^"+e+"$","i").test(s); }', ctx);
  vm.runInContext(pac, ctx, { filename: 'pac-auto.js' });
  const r = vm.runInContext('FindProxyForURL("https://www.youtube.com/watch", "www.youtube.com")', ctx);
  ok(r === 'SOCKS5 127.0.0.1:9050', 'PAC runtime (auto): youtube exception -> Tor 9050');
  const rApex = vm.runInContext('FindProxyForURL("https://youtube.com/", "youtube.com")', ctx);
  ok(rApex === 'SOCKS5 127.0.0.1:9050', 'PAC runtime (auto): apex youtube.com also matches *.youtube.com');
  const r2 = vm.runInContext('FindProxyForURL("http://www.gsm.ir/", "www.gsm.ir")', ctx);
  ok(r2 === 'DIRECT', 'PAC runtime: .ir site -> DIRECT');
  const r3 = vm.runInContext('FindProxyForURL("https://unknown.org/", "unknown.org")', ctx);
  ok(r3 === 'DIRECT', 'PAC runtime: default -> DIRECT');
  const r4 = vm.runInContext('FindProxyForURL("http://10.0.0.5/", "10.0.0.5")', ctx);
  ok(r4 === 'DIRECT', 'PAC runtime: LAN -> DIRECT');
  vm.runInContext(pacP, ctx, { filename: 'pac-profile.js' });
  const p1 = vm.runInContext('FindProxyForURL("https://www.youtube.com/watch", "www.youtube.com")', ctx);
  ok(p1 === 'SOCKS5 127.0.0.1:9050', 'PAC runtime (profile): exception site -> Tor');
  const p2 = vm.runInContext('FindProxyForURL("https://example.org/", "example.org")', ctx);
  ok(p2 === 'SOCKS5 127.0.0.1:12334', 'PAC runtime (profile): everything else -> active profile');
  const p3 = vm.runInContext('FindProxyForURL("https://intranet.corp.ir/", "intranet.corp.ir")', ctx);
  ok(p3 === 'DIRECT', 'PAC runtime (profile): profile bypass list -> DIRECT');
  const p4 = vm.runInContext('FindProxyForURL("https://www.aparat.com/v", "www.aparat.com")', ctx);
  ok(p4 === 'DIRECT', 'PAC runtime (profile): direct exception -> DIRECT');
} catch (e) {
  ok(false, 'PAC script threw: ' + e.message);
}

console.log('— i18n —');
ok(G.i18n.t('menu.direct') === 'اتصال مستقیم', 'fa default string');
G.i18n.setLang('en');
ok(G.i18n.t('menu.direct') === 'Direct connection', 'en string');
G.i18n.setLang('fa');
ok(G.i18n.t('notify.switched', { name: 'X' }).includes('X'), 'interpolation');

console.log('— v2.4: icon migration (emoji -> Font Awesome) —');
ok(G.FA_ICONS && Object.keys(G.FA_ICONS).length >= 100, '100+ FA glyphs are bundled offline');
ok(G.migrateProfileIcon('shield-halved') === 'shield-halved', 'FA id passes through');
ok(G.migrateProfileIcon('🚀') === 'rocket', 'rocket emoji -> FA rocket');
ok(G.migrateProfileIcon('🦊') === 'fire', 'fox emoji -> FA fire');
ok(G.migrateProfileIcon('🛡️') === 'shield-halved', 'shield emoji (with VS16) -> FA shield-halved');
ok(G.migrateProfileIcon('whatever-garbage') === 'globe', 'unknown icon falls back to globe');
ok(G.PROFILE_ICONS.every(id => G.FA_ICONS[id]), 'every profile icon id exists in FA_ICONS');
const defs2 = G.defaultState();
ok(defs2.profiles.every(p => G.FA_ICONS[p.icon]), 'all 10 default profiles use valid FA icons');
ok(defs2.profiles.find(p => p.id === 'firefox').icon === 'fire', 'Firefox profile keeps its fiery identity');

console.log('— v2.4: version compare —');
ok(G.compareVersions('2.4.0', '2.3.9') === 1, '2.4.0 > 2.3.9');
ok(G.compareVersions('v2.4.0', '2.4.0') === 0, 'v-prefix tolerated');
ok(G.compareVersions('2.4', '2.4.1') === -1, '2.4 < 2.4.1');
ok(G.compareVersions('10.0.0', '9.9.9') === 1, 'numeric (not lexicographic) compare');

console.log('— v2.4: Iran direct —');
const ir = G.defaultState();
ir.mode = 'profile';
ir.currentProfileId = 'hiddify';
ok(ir.settings.iranDirect === true, 'Iran direct is ON by default');
let di = G.decideForUrl(ir, 'https://www.digikala.com/d', 'www.digikala.com');
ok(di.action === 'direct' && di.reason === 'iran', 'digikala.com -> direct (iran) even in fixed-profile mode');
di = G.decideForUrl(ir, 'https://gsm.ir/x', 'gsm.ir');
ok(di.action === 'direct' && di.reason === 'iran', '.ir TLD -> direct (iran)');
di = G.decideForUrl(ir, 'https://www.filimo.com/m', 'www.filimo.com');
ok(di.action === 'direct' && di.reason === 'iran', 'filimo.com (non-.ir Iranian service) -> direct');
di = G.decideForUrl(ir, 'https://www.youtube.com/', 'www.youtube.com');
ok(di.action === 'hiddify' && di.reason === 'fixed', 'non-Iranian sites keep the profile');
/* an exception beats the Iran toggle */
ir.exceptions.rules.push({ id: 'ix1', type: 'domain', pattern: '*.aparat.com', action: 'tor', enabled: true });
di = G.decideForUrl(ir, 'https://www.aparat.com/v', 'www.aparat.com');
ok(di.action === 'tor' && di.reason === 'exception', 'an explicit exception beats the Iran-direct toggle');
ir.exceptions.rules = [];
/* user-added extra domains */
ir.settings.iranExtra = ['mycompany.com'];
di = G.decideForUrl(ir, 'https://portal.mycompany.com/', 'portal.mycompany.com');
ok(di.action === 'direct' && di.reason === 'iran', 'user-added iranExtra domain -> direct (subdomain too)');
/* toggle off */
ir.settings.iranDirect = false;
di = G.decideForUrl(ir, 'https://www.digikala.com/d', 'www.digikala.com');
ok(di.action === 'hiddify' && di.reason === 'fixed', 'Iran direct OFF -> Iranian sites go through the profile');
ok(G.isIranianHost(ir, 'sub.zoomit.ir') === true, 'isIranianHost: .ir subdomain');
ok(G.isIranianHost(ir, 'notiranian.com') === false, 'isIranianHost: foreign domain');

console.log('— v2.4: Iran-direct PAC —');
const irPacSt = G.defaultState();
irPacSt.mode = 'profile';
irPacSt.currentProfileId = 'hiddify';
ok(G.profileNeedsPac(irPacSt) === true, 'Iran direct ON (even with no exceptions) requires PAC routing');
const irPac = G.buildPacForProfile(irPacSt);
ok(irPac.includes('ir$'), 'profile PAC routes the .ir TLD direct');
ok(irPac.includes('digikala.com'), 'profile PAC embeds known Iranian domains');
ok(irPac.includes('return "SOCKS5 127.0.0.1:12334";'), 'profile PAC still falls back to the active profile');
irPacSt.settings.iranDirect = false;
ok(G.profileNeedsPac(irPacSt) === false, 'no exceptions + Iran OFF -> fixed_servers is enough');

console.log('— v2.4: kill switch suppresses the direct fallback —');
const ks = G.defaultState();
ks.mode = 'auto';
ks.settings.fallbackDirect = true;
ok(G.pacFallbackSuffix(ks) === '', 'kill switch ON (default) suppresses ; DIRECT even with fallbackDirect');
ks.settings.killSwitch = false;
ok(G.pacFallbackSuffix(ks) === '; DIRECT', 'kill switch OFF + fallbackDirect -> ; DIRECT returns');

console.log('');
if (failures) { console.error(failures + ' FAILURES'); process.exit(1); }
console.log('ALL LOGIC TESTS PASSED ✓');
