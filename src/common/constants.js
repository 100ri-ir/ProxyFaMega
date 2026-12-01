/* ProxyFaMega — shared constants (loaded by pages AND service worker) */
'use strict';

var PFM = {
  NAME: 'ProxyFaMega',
  VERSION: '2.5.0',
  KEY_STATE: 'pfm:state',
  KEY_SNAPSHOTS: 'pfm:snapshots',
  KEY_UPDATE: 'pfm:update',
  KEY_DOWN: 'pfm:down',
  KEY_GEO: 'pfm:geo',
  KEY_TZ: 'pfm:tzmask',
  SITE: 'https://github.com/100ri-ir/ProxyFaMega',
  AUTHOR: '100ri.ir',
  AUTHOR_URL: 'https://100ri.ir',
  DONATE_URL: 'https://daramet.com/www.100ri.ir',
  MAX_SNAPSHOTS: 10,
};

/* Update checker (GitHub releases — no account, no tracking) */
var UPDATE_API = 'https://api.github.com/repos/100ri-ir/ProxyFaMega/releases/latest';
var UPDATE_FEED = 'https://github.com/100ri-ir/ProxyFaMega/releases.atom';

/* Exit-IP / geo check (ipwho.is — only when the user opens the popup or the
   timezone mask needs a refresh; never in the background without a reason) */
var GEO_API = 'https://ipwho.is/';

/* Exit-IP fallback (Cloudflare trace — country + colo only) */
var IP_CHECK_URL = 'https://www.cloudflare.com/cdn-cgi/trace';

/* Supported proxy protocols */
var PROTOCOLS = [
  { id: 'socks5', pac: 'SOCKS5', chrome: 'socks5', ff: 'socks' },
  { id: 'http',   pac: 'PROXY',  chrome: 'http',   ff: 'http' },
  { id: 'https',  pac: 'HTTPS',  chrome: 'https', ff: 'https' },
  { id: 'socks4', pac: 'SOCKS4', chrome: 'socks4', ff: 'socks4' },
];

function protoById(id) {
  for (var i = 0; i < PROTOCOLS.length; i++) if (PROTOCOLS[i].id === id) return PROTOCOLS[i];
  return PROTOCOLS[0];
}

/* Profile identity colors — flat professional tones (main + dark shade) */
var GRADIENTS = [
  { id: 'g1',  colors: ['#4F46E5', '#3730A3'] },
  { id: 'g2',  colors: ['#0D9488', '#0F766E'] },
  { id: 'g3',  colors: ['#EA580C', '#C2410C'] },
  { id: 'g4',  colors: ['#7C3AED', '#5B21B6'] },
  { id: 'g5',  colors: ['#2563EB', '#1D4ED8'] },
  { id: 'g6',  colors: ['#BE123C', '#9F1239'] },
  { id: 'g7',  colors: ['#16A34A', '#15803D'] },
  { id: 'g8',  colors: ['#D97706', '#B45309'] },
  { id: 'g9',  colors: ['#DB2777', '#BE185D'] },
  { id: 'g10', colors: ['#0891B2', '#0E7490'] },
  { id: 'g11', colors: ['#5B21B6', '#4C1D95'] },
  { id: 'g12', colors: ['#475569', '#334155'] },
];

function gradById(id) {
  for (var i = 0; i < GRADIENTS.length; i++) if (GRADIENTS[i].id === id) return GRADIENTS[i];
  return GRADIENTS[0];
}

/* flat identity color (professional, no candy gradients) */
function gradCss(id) {
  return gradById(id).colors[0];
}
/* darker shade of the same hue — for pressed/hover states */
function gradDark(id) {
  return gradById(id).colors[1];
}

/* Font Awesome profile identity icons (replaces the old emoji set — crisp, offline, professional) */
var PROFILE_ICONS = [
  'shield-halved', 'rocket', 'bolt', 'cat', 'heart', 'water', 'fire',
  'ghost', 'user-secret', 'dove', 'user-ninja', 'satellite', 'snowflake',
  'rainbow', 'star', 'bullseye', 'dragon', 'pizza-slice', 'headphones',
  'magnet', 'gem', 'skull', 'masks-theater', 'tower-broadcast',
  'bolt-lightning', 'crown', 'dice', 'box-open', 'moon', 'sun',
  'cloud-bolt', 'flag', 'anchor', 'key', 'paper-plane', 'robot',
  'code-branch', 'seedling', 'leaf', 'music', 'eye', 'parachute-box',
];

function isProfileIcon(id) {
  return typeof id === 'string' && PROFILE_ICONS.indexOf(id) !== -1;
}

/* Old emoji icons -> Font Awesome ids (v2.3 -> v2.4 migration) */
var EMOJI_TO_FA = {
  '\u{1F6E1}\uFE0F': 'shield-halved', '\u{1F680}': 'rocket', '\u26A1': 'bolt',
  '\u{1F431}': 'cat', '\u{1F98A}': 'fire', '\u{1F30A}': 'water',
  '\u{1F47B}': 'ghost', '\u{1F385}': 'user-secret', '\u{1F426}': 'dove',
  '\u{1F63B}': 'heart', '\u{1F977}': 'user-ninja', '\u{1F6F0}\uFE0F': 'satellite',
  '\u{1F525}': 'fire', '\u2744\uFE0F': 'snowflake', '\u{1F308}': 'rainbow',
  '\u{1F49C}': 'heart', '\u{1F3AF}': 'bullseye', '\u{1F409}': 'dragon',
  '\u{1F355}': 'pizza-slice', '\u{1F3A7}': 'headphones', '\u{1F9F2}': 'magnet',
  '\u{1F48E}': 'gem', '\u{1F985}': 'dove', '\u{1F3AD}': 'masks-theater',
  '\u{1F422}': 'anchor', '\u{1F338}': 'seedling', '\u{1F31E}': 'sun',
  '\u{1F319}': 'moon', '\u2B50': 'star', '\u{1F340}': 'leaf',
  '\u{1F9FF}': 'eye', '\u{1F3B2}': 'dice', '\u{1F3BA}': 'music',
  '\u{1FA90}': 'moon', '\u{1F388}': 'parachute-box', '\u{1F310}': 'globe',
};

/* default FA id for a legacy/unknown profile icon */
function migrateProfileIcon(icon) {
  if (isProfileIcon(icon)) return icon;
  if (icon) {
    if (EMOJI_TO_FA[icon]) return EMOJI_TO_FA[icon];
    if (FA_ICONS[icon]) return icon; /* any known FA glyph */
    /* variation-selector-insensitive emoji lookup */
    var bare = String(icon).replace(/\uFE0F/g, '');
    for (var k in EMOJI_TO_FA) {
      if (k.replace(/\uFE0F/g, '') === bare) return EMOJI_TO_FA[k];
    }
  }
  return 'globe';
}

/* Professional themes — each with light & dark palettes (same slots as before,
   retuned: muted, flat, work-friendly; no candy gradients) */
var THEMES = [
  {
    id: 'aurora', fa: 'فولادی', en: 'Steel', colors: ['#2563EB', '#3B82F6', '#1D4ED8'],
    light: { bg: '#F6F7F9', surface: '#FFFFFF', surface2: '#F1F3F6', text: '#1A2230', muted: '#626C7E', border: '#E2E6EC' },
    dark: { bg: '#0E1116', surface: '#161B22', surface2: '#1D232D', text: '#E9EDF3', muted: '#98A2B3', border: '#262D38' },
  },
  {
    id: 'ocean', fa: 'اقیانوس', en: 'Ocean', colors: ['#0891B2', '#06B6D4', '#0E7490'],
    light: { bg: '#F4F8F9', surface: '#FFFFFF', surface2: '#EAF1F3', text: '#13252B', muted: '#5D7A82', border: '#DCE8EA' },
    dark: { bg: '#0B1214', surface: '#122023', surface2: '#18262B', text: '#E8F2F4', muted: '#8FADB4', border: '#22343A' },
  },
  {
    id: 'mint', fa: 'زمرّدی', en: 'Emerald', colors: ['#0D9488', '#14B8A6', '#0F766E'],
    light: { bg: '#F4F8F6', surface: '#FFFFFF', surface2: '#EBF2EF', text: '#12211C', muted: '#5F7A72', border: '#DDEAE4' },
    dark: { bg: '#0A1310', surface: '#10201B', surface2: '#162923', text: '#EAF5F1', muted: '#8BADA2', border: '#1E362E' },
  },
  {
    id: 'sunset', fa: 'مسگری', en: 'Copper', colors: ['#EA580C', '#F97316', '#C2410C'],
    light: { bg: '#FAF7F4', surface: '#FFFFFF', surface2: '#F5EEE7', text: '#26190F', muted: '#7D6A5B', border: '#EDE2D8' },
    dark: { bg: '#131009', surface: '#201912', surface2: '#2A2118', text: '#F5EFE8', muted: '#B09C89', border: '#382D21' },
  },
  {
    id: 'gold', fa: 'برنزی', en: 'Bronze', colors: ['#B45309', '#D97706', '#92400E'],
    light: { bg: '#FAF8F4', surface: '#FFFFFF', surface2: '#F4EFE4', text: '#241E0E', muted: '#7A7160', border: '#EAE2D2' },
    dark: { bg: '#12100A', surface: '#1E1B12', surface2: '#282417', text: '#F4F1E6', muted: '#ABA286', border: '#363020' },
  },
  {
    id: 'midnight', fa: 'نیلی', en: 'Indigo', colors: ['#4F46E5', '#6366F1', '#3730A3'],
    light: { bg: '#F5F6FA', surface: '#FFFFFF', surface2: '#EFEFF7', text: '#171A2B', muted: '#636B85', border: '#E1E3EE' },
    dark: { bg: '#0C0E18', surface: '#141826', surface2: '#1B2033', text: '#EBEDF6', muted: '#969DB4', border: '#242B40' },
  },
  {
    id: 'candy', fa: 'یاقوتی', en: 'Ruby', colors: ['#BE123C', '#E11D48', '#9F1239'],
    light: { bg: '#FBF6F7', surface: '#FFFFFF', surface2: '#F5ECEE', text: '#251317', muted: '#7F6570', border: '#EEDFE2' },
    dark: { bg: '#130C0E', surface: '#201418', surface2: '#2A1B20', text: '#F6ECEF', muted: '#B0949C', border: '#38252B' },
  },
  {
    id: 'graphite', fa: 'گرافیتی', en: 'Graphite', colors: ['#475569', '#64748B', '#334155'],
    light: { bg: '#F6F7F8', surface: '#FFFFFF', surface2: '#F0F2F4', text: '#1B222B', muted: '#5F6B7A', border: '#E3E7EB' },
    dark: { bg: '#0F1214', surface: '#171C20', surface2: '#1F252A', text: '#EAEDEF', muted: '#95A1AB', border: '#283039' },
  },
];

function themeById(id) {
  for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
  return THEMES[0];
}

/* Default local/private bypass list (wildcards, Chromium style) */
var DEFAULT_BYPASS = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0', '10.*', '192.168.*', '169.254.*']
  .concat(Array.from({ length: 16 }, function (_, i) { return '172.' + (i + 16) + '.*'; }))
  .concat(['<local>']);

/* Endpoints used by the connection test (host_permissions cover these) */
var TEST_ENDPOINTS = [
  'https://www.gstatic.com/generate_204',
  'https://cp.cloudflare.com/generate_204',
];

/* Compare dotted versions: -1 | 0 | 1 */
function compareVersions(a, b) {
  var pa = String(a || '').replace(/^v/i, '').split('.');
  var pb = String(b || '').replace(/^v/i, '').split('.');
  for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
    var na = parseInt(pa[i], 10) || 0;
    var nb = parseInt(pb[i], 10) || 0;
    if (na !== nb) return na < nb ? -1 : 1;
  }
  return 0;
}
