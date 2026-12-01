/* ProxyFaMega — default profiles, presets and initial state */
'use strict';

function defaultProfiles() {
  return [
    {
      id: 'hiddify', name: 'Hiddify', protocol: 'socks5', host: '127.0.0.1', port: 12334,
      color: 'g2', icon: 'shield-halved', builtIn: true,
      desc: { fa: 'پورت Mixed پیش‌فرض هیدی‌فای — روی یک پورت هم SOCKS5 و هم HTTP', en: 'Hiddify default mixed port — SOCKS5 & HTTP on one port' },
    },
    {
      id: 'v2rayn', name: 'v2rayN / V2Ray', protocol: 'socks5', host: '127.0.0.1', port: 10808,
      color: 'g1', icon: 'paper-plane', builtIn: true,
      desc: { fa: 'پورت SOCKS پیش‌فرض v2rayN و هسته Xray — پورت HTTP آن 10809', en: 'v2rayN / Xray core default SOCKS port (HTTP: 10809)' },
    },
    {
      id: 'v2rayn-http', name: 'v2rayN (HTTP)', protocol: 'http', host: '127.0.0.1', port: 10809,
      color: 'g5', icon: 'bolt', builtIn: true,
      desc: { fa: 'پورت HTTP پیش‌فرض v2rayN برای برنامه‌هایی که SOCKS ندارند', en: 'v2rayN default HTTP port' },
    },
    {
      id: 'nekobox', name: 'NekoBox / Nekoray', protocol: 'socks5', host: '127.0.0.1', port: 2080,
      color: 'g4', icon: 'cat', builtIn: true,
      desc: { fa: 'پورت Mixed پیش‌فرض نکوباکس و نکورِی — SOCKS5 و HTTP روی یک پورت', en: 'NekoBox / Nekoray default mixed port' },
    },
    {
      id: 'happ', name: 'Happ', protocol: 'socks5', host: '127.0.0.1', port: 10808,
      color: 'g6', icon: 'heart', builtIn: true,
      desc: { fa: 'پورت‌های پیش‌فرض Happ — SOCKS روی 10808 و HTTP روی 10809', en: 'Happ default ports (SOCKS: 10808 — HTTP: 10809)' },
    },
    {
      id: 'clash', name: 'Clash Verge / CFW', protocol: 'http', host: '127.0.0.1', port: 7890,
      color: 'g10', icon: 'water', builtIn: true,
      desc: { fa: 'پورت Mixed پیش‌فرض خانواده Clash — HTTP و SOCKS5', en: 'Clash family default mixed port' },
    },
    {
      id: 'firefox', name: 'Firefox Proxy', protocol: 'socks5', host: '127.0.0.1', port: 10810,
      color: 'g3', icon: 'fire', builtIn: true,
      desc: { fa: 'پورت 10810 — پروفایل همیشگی Firefox؛ هر برنامه‌ای که SOCKS5 محلی روی این پورت بدهد، مرورگر از آن عبور می‌کند', en: 'Port 10810 — the classic Firefox profile; any local SOCKS5 client listening here carries the browser traffic' },
    },
    {
      id: 'shadowsocks', name: 'Shadowsocks', protocol: 'socks5', host: '127.0.0.1', port: 1080,
      color: 'g12', icon: 'ghost', builtIn: true,
      desc: { fa: 'پورت SOCKS5 کلاسیک و قدیمی Shadowsocks', en: 'Classic Shadowsocks SOCKS5 port' },
    },
    {
      id: 'tor', name: 'Tor', protocol: 'socks5', host: '127.0.0.1', port: 9050,
      color: 'g11', icon: 'user-secret', builtIn: true,
      desc: { fa: 'پورت SOCKS5 پیش‌فرض سرویس Tor', en: 'Tor default SOCKS5 port' },
    },
    {
      id: 'psiphon', name: 'Psiphon', protocol: 'http', host: '127.0.0.1', port: 8080,
      color: 'g8', icon: 'dove', builtIn: true,
      desc: { fa: 'پورت HTTP محلی Psiphon — SOCKS روی 1080؛ در نسخه‌های جدید ممکن است تصادفی باشد', en: 'Psiphon local HTTP port (SOCKS: 1080)' },
    },
  ];
}

/* Iranian domains routed DIRECT by the "Iran first" preset and the
   iranDirect setting (non-.ir only; all .ir is covered by the TLD rule) */
var IRAN_DIRECT_DOMAINS = [
  'digikala.com', 'aparat.com', 'torob.com', 'basalam.com', 'sheypoor.com',
  'varzesh3.com', 'asriran.com', 'tasnimnews.com', 'mehrnews.com', 'farsnews.com',
  'p30download.com', 'downloadha.com', 'arvancloud.com', 'takhfifan.com',
  'filimo.com', 'namava.com', 'cafecinema.com', 'cafebazaar.org', 'myket.com',
  'snapp.com', 'snapptrip.com', 'digiato.com', 'khabarfoori.com', 'zoomit.ir',
];

var GOOGLE_DOMAINS = [
  'google.com', 'youtube.com', 'ytimg.com', 'googlevideo.com', 'gstatic.com',
  'ggpht.com', 'googleapis.com', 'googleusercontent.com', 'gmail.com', 'blogger.com',
];

var SOCIAL_DOMAINS = [
  'telegram.org', 't.me', 'telegram.me', 'whatsapp.com', 'whatsapp.net',
  'discord.com', 'discordapp.com', 'discordapp.net', 'x.com', 'twimg.com',
  'instagram.com', 'cdninstagram.com', 'fbcdn.net', 'facebook.com', 'signal.org',
];

function domainRules(domains, action) {
  return domains.map(function (d) {
    return { type: 'domain', pattern: '*.' + d, action: action, enabled: true };
  });
}

/* One-click rule presets */
var PRESETS = [
  {
    id: 'iran-first',
    fa: 'ایران مستقیم، بقیه با پروکسی', en: 'Iran direct, rest proxied',
    desc: {
      fa: 'همه سایت‌های ایرانی (پایان *.ir و سایت‌های معروف ایرانی) مستقیم و بقیه اینترنت از پروفایل انتخابی. مناسب حالت همیشه‌روشن!',
      en: 'All Iranian sites go direct, everything else goes through the selected profile. Great for always-on setups.',
    },
    needsProfile: true,
  },
  {
    id: 'google-only',
    fa: 'فقط گوگل و یوتیوب با پروکسی', en: 'Only Google & YouTube proxied',
    desc: {
      fa: 'سرویس‌های گوگل (جست‌وجو، یوتیوب، جیمیل و...) از پروفایل انتخابی و بقیه سایت‌ها مستقیم.',
      en: 'Google services (Search, YouTube, Gmail...) use the selected profile; everything else stays direct.',
    },
    needsProfile: true,
  },
  {
    id: 'social',
    fa: 'پیام‌رسان‌ها و شبکه‌های اجتماعی', en: 'Messengers & social media',
    desc: {
      fa: 'تلگرام، واتساپ، اینستاگرام، توییتر/X، دیسکورد و سیگنال از پروفایل انتخابی.',
      en: 'Telegram, WhatsApp, Instagram, X, Discord and Signal via the selected profile.',
    },
    needsProfile: true,
  },
  {
    id: 'all-proxy',
    fa: 'همه‌چیز با پروکسی', en: 'Route everything through proxy',
    desc: {
      fa: 'پیش‌فرض سوییچ خودکار را روی پروفایل انتخابی می‌گذارد؛ همه سایت‌ها (به‌جز شبکه داخلی) از پروکسی می‌روند.',
      en: 'Sets the auto-switch default to the selected profile; all sites (except LAN) use the proxy.',
    },
    needsProfile: true,
  },
];

function defaultSettings() {
  return {
    lang: 'fa',
    themeId: 'aurora',
    appearance: 'auto',          /* auto = follow the browser (factory default) | light | dark */
    fontSize: 'md',              /* sm | md | lg */
    notifications: true,
    saveToast: true,
    remoteDns: true,             /* SOCKS5 proxyDNS (Firefox) */
    fallbackDirect: false,       /* append "; DIRECT" in PAC */
    bypassLocal: true,           /* never proxy LAN/localhost */
    sync: false,
    /* v2.4 — security & anti-leak */
    webRtcShield: true,          /* harden WebRTC while proxying (no IP leak) */
    killSwitch: true,            /* block fallback + warn when the proxy is down */
    /* v2.5 — timezone mask (anti-fingerprint: pages see the exit country's
       timezone instead of the real local one, so proxy detection fails) */
    tzMask: true,
    /* v2.4 — Iran direct */
    iranDirect: true,            /* open Iranian sites without proxy in every proxied mode */
    iranExtra: [],               /* user-added Iranian domains (suffix match) */
    /* v2.4 — auto-update from GitHub */
    autoUpdate: true,            /* check on every browser start + every 6 hours */
  };
}

function defaultState() {
  return {
    rev: 1,
    schema: 1,
    applied: false,
    mode: 'system',              /* system | direct | profile | auto */
    currentProfileId: 'hiddify',
    profiles: defaultProfiles(),
    exceptions: {
      /* global per-site overrides — checked first in every proxied mode */
      enabled: true,
      rules: [],
    },
    autoSwitch: {
      defaultAction: 'direct',
      rules: [
        { id: 'example-rule', type: 'domain', pattern: '*.example.com', action: 'direct', enabled: false },
      ],
    },
    settings: defaultSettings(),
    lastBackupAt: null,
    installedAt: Date.now(),
    updatedAt: Date.now(),
  };
}
