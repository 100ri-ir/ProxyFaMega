<p align="center"><img src="screenshots/banner.png" alt="ProxyFaMega" width="100%"></p>

<div align="center">

**ProxyFaMega** — مدیریت پروفایل‌های پروکسی مرورگر | Persian-first bilingual proxy profile manager

![version](https://img.shields.io/badge/version-2.4.0-2563EB) ![license](https://img.shields.io/badge/license-MIT-22C55E) ![browsers](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Firefox-supported-3B82F6) ![CI](https://github.com/100ri-ir/ProxyFaMega/actions/workflows/ci.yml/badge.svg) ![telemetry](https://img.shields.io/badge/telemetry-none-0F766E)

**فارسی** · [English ↓](#english)

</div>

---

<div dir="rtl">

## فارسی

**ProxyFaMega** یک مدیر پروفایل پروکسی برای مرورگر است: فارسی‌محور و راست‌به‌چپ، دوزبانه (فارسی/انگلیسی)، با رابط کاربری جمع‌وجور و حرفه‌ای — و بدون هیچ جمع‌آوری داده. جایگزینی ساده‌تر و سریع‌تر برای SwitchyOmega / ZeroOmega که با پروفایل‌های آمادهٔ Hiddify، v2rayN، NekoBox، Happ، Clash، Tor، Psiphon و… کار می‌کند و ترافیک را به کلاینت محلی شما می‌فرستد.

> **v2.4.0 — امنیت، ایران مستقیم، آیکون‌ها و آپدیت خودکار:** ضدنشت کامل (سپر WebRTC + کلید قطع اضطراری Kill Switch + جلوگیری از دستکاری تنظیمات)، حالت «سایت‌های ایرانی بدون پروکسی» با یک کلیک از پاپ‌آپ (همهٔ `*.ir` و ۲۴+ سرویس ایرانی شناخته‌شده، با فهرست شخصی)، همهٔ آیکون‌ها به Font Awesome 6 تبدیل شد (شکیل‌تر و آفلاین)، آیکون جدید برنامه، آپدیت خودکار از گیت‌هاب (بررسی ۱۲ ساعته + بنر دانلود در پاپ‌آپ)، نمایش IP خروجی با یک کلیک، سازنده 100ri.ir در همه‌جا لحاظ شد و باگ عدد عجیب تست اتصال رفع شد.
>
> **v2.3.0 — استثنای هر سایت:** مهم‌ترین قابلیت خواسته‌شده اضافه شد! حالا وقتی یک پروفایل ثابت (مثلاً Hiddify) فعال است، می‌توانید برای هر سایت خاص استثنا بگذارید: مستقیم باز شود یا از پروفایل دیگری (مثلاً youtube.com با Tor و سایت‌های ایرانی مستقیم). استثناها در هر دو حالت «پروفایل» و «سوییچ خودکار» و با اولویت بالاتر از قوانین اعمال می‌شوند — و از پاپ‌آپ هم با یک کلیک برای سایت فعلی قابل افزودن‌اند. ظاهر برنامه هم کامل بازطراحی شد: تخت، جمع‌وجور و حرفه‌ای؛ برای هر مرورگر هم زیپ جدا در Releases هست.
>
> **v2.2.0 — پروفایل Firefox برگشت:** پروفایل همیشگی «Firefox» (SOCKS5 `127.0.0.1:10810`) دوباره در فهرست آماده است — یک پروفایل معمولی بدون هیچ ماژول VPN؛ هر کلاینت محلی که روی پورت 10810 گوش بدهد، مرورگر را از آن عبور می‌دهد.
>
> **v2.1.0 — نسخهٔ نهایی بدون VPN:** ماژول 100riVPN که در 2.0.x وجود داشت به‌طور کامل حذف شد؛ ProxyFaMega حالا یک ابزار تک‌منظورهٔ مدیریت پروکسی است. توکن‌های قدیمی در اولین اجرا خودکار پاک می‌شوند و بکاپ‌های قدیمی بدون خطا باز می‌شوند (بخش VPN نادیده گرفته می‌شود). جزئیات: [CHANGELOG](CHANGELOG.md)

### گالری

<p align="center"><img src="screenshots/01-dashboard-fa-light.png" width="49%" alt="داشبورد"><img src="screenshots/02-dashboard-fa-dark.png" width="49%" alt="داشبورد — حالت تاریک"></p>
<p align="center"><img src="screenshots/09-popup-fa-light.png" width="24%" alt="پاپ‌آپ"><img src="screenshots/11-popup-switched.png" width="24%" alt="پاپ‌آپ — تعویض پروفایل"><img src="screenshots/10-popup-fa-dark.png" width="24%" alt="پاپ‌آپ — تاریک"></p>
<p align="center"><img src="screenshots/03-profiles-fa-light.png" width="49%" alt="پروفایل‌ها"><img src="screenshots/04-profile-editor-fa.png" width="49%" alt="ویرایش پروفایل"></p>
<p align="center"><img src="screenshots/05-auto-switch-fa-light.png" width="49%" alt="سوییچ خودکار"><img src="screenshots/06-backup-fa-light.png" width="49%" alt="بکاپ"></p>
<p align="center"><img src="screenshots/07-settings-fa-light.png" width="49%" alt="تنظیمات — فارسی"><img src="screenshots/08-settings-en-light.png" width="49%" alt="تنظیمات — انگلیسی"></p>

### امکانات

- **استثنای هر سایت** ⭐ — وقتی پروفایل ثابتی فعال است، برای هر سایت مشخص کنید مستقیم باز شود یا از پروفایل دیگری؛ با اولویت از قوانین سوییچ خودکار، و افزودن سریع از خود پاپ‌آپ برای سایت فعلی
- **ایران مستقیم** 🇮🇷 — با یک کلیک از پاپ‌آپ: همهٔ سایت‌های ایرانی (دامنه‌های `.ir` + ۲۴+ سرویس شناخته‌شده مثل دیجی‌کالا، آپارات، فيليمو و…) در هر حالتی مستقیم باز می‌شوند — سریع‌تر و بدون مصرف پروکسی؛ دامنه‌های دلخواه خودتان را هم اضافه کنید
- **امنیت و ضدنشت** 🛡 — سپر WebRTC (جلوگیری از لو رفتن IP واقعی)، کلید قطع اضطراری (اگر پروکسی قطع شود ترافیک مستقیم نشت نمی‌کند؛ نشان DOWN روی آیکون)، DNS از راه دور در SOCKS5 فایرفاکس، و بازگردانی خودکار تنظیمات اگر چیزی آنها را عوض کند
- **آپدیت خودکار از گیت‌هاب** — هر ۱۲ ساعت بررسی می‌کند؛ اگر نسخهٔ جدید باشد در پاپ‌آپ بنر دانلود (زیپ همان مرورگر شما) و اعلان می‌بینید
- **IP من** — با یک کلیک IP خروجی و کشورش را ببینید — همان چیزی که سایت‌ها می‌بینند
- **آیکون‌های Font Awesome 6** — همهٔ آیکون‌های رابط و پروفایل‌ها از Font Awesome Free (CC BY 4.0) به‌صورت کاملاً آفلاین؛ ظاهری یکدست، شکیل و حرفه‌ای
- **پروفایل‌ها** — ۱۰ پروفایل آماده + هر تعداد پروفایل دلخواه (SOCKS5 / SOCKS4 / HTTP / HTTPS)، تست اتصال، منوی راست‌کلیک، نشان رنگی وضعیت روی آیکون
- **سوییچ خودکار** — قوانین دامنه / URL / Regex با تست‌کنندهٔ زنده و ۴ پیش‌تنظیم یک‌کلیکی، از جمله «ایران مستقیم، بقیه با پروکسی»
- **بکاپ حرفه‌ای** — رمزداری AES-256-GCM، اسنپ‌شات خودکار تا ۱۰ نسخه، درون‌ریزی مستقیم از ZeroOmega / SwitchyOmega، همگام‌سازی اختیاری بین دستگاه‌ها از طریق حساب مرورگر
- **ظاهر** — ۸ تم حرفه‌ای و تخت، حالت روشن/تاریک/خودکار (پیش‌فرض کارخانه: تبعیت از تم مرورگر)، فونت وزیرمتن در ۴ وزن، سه اندازهٔ فونت
- **زبان** — فارسی پیش‌فرض + انگلیسی؛ تعویض آنی بدون راه‌اندازی مجدد
- **میان‌برها** — <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> پروفایل بعدی، <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> پروفایل قبلی
- **حریم خصوصی** — صفر تلمتری؛ همه‌چیز روی دستگاه شما می‌ماند ([PRIVACY.md](PRIVACY.md))

### پروفایل‌های آماده

| برنامه | پورت | پروتکل |
|---|---|---|
| Hiddify | `12334` | SOCKS5 |
| v2rayN / V2Ray | `10808` | SOCKS5 |
| v2rayN (HTTP) | `10809` | HTTP |
| NekoBox / Nekoray | `2080` | SOCKS5 |
| Happ | `10808` | SOCKS5 |
| Clash Verge / CFW | `7890` | HTTP |
| Firefox | `10810` | SOCKS5 |
| Shadowsocks | `1080` | SOCKS5 |
| Tor | `9050` | SOCKS5 |
| Psiphon | `8080` | HTTP |

### نصب

در [Releases](https://github.com/100ri-ir/ProxyFaMega/releases) برای هر مرورگر زیپ جداگانه هست — فقط همان را دانلود کنید:

| مرورگر | فایل |
|---|---|
| Chrome / Brave | `ProxyFaMega-v2.4.0-chrome.zip` |
| Edge | `ProxyFaMega-v2.4.0-edge.zip` |
| Firefox | `ProxyFaMega-v2.4.0-firefox.zip` (یا `ProxyFaMega-v2.4.0-firefox.xpi`) |
| همه + سورس | `ProxyFaMega-v2.4.0-all.zip` |

**Chrome / Brave / Edge**

1. زیپ را باز کنید (یک پوشهٔ `ProxyFaMega-chrome` یا `ProxyFaMega-edge` می‌دهد)
2. `chrome://extensions` را باز کنید و **Developer mode** را روشن کنید
3. **Load unpacked** ← همان پوشه را انتخاب کنید

**Firefox**

1. به `about:debugging#/runtime/this-firefox` بروید
2. **Load Temporary Add-on…** ← داخل پوشهٔ بازشده فایل `manifest.json` را انتخاب کنید (یا مستقیم فایل `.xpi` را)

### ساخت از سورس

```bash
git clone https://github.com/100ri-ir/ProxyFaMega.git
cd ProxyFaMega
node test/logic_test.js && node test/background_smoke_test.js   # تست‌ها
python3 scripts/build.py                                        # بیلد
```

خروجی: `dist/ProxyFaMega-v2.4.0-{chrome,edge,firefox}.zip` + `firefox.xpi` + بستهٔ کامل `-all.zip`.
نیازمندی: Python 3.6+ و Node — بدون هیچ وابستگی خارجی.

### پیش‌نمایش بدون نصب (حالت دمو)

فایل‌های `src/options/options.html` و `src/popup/popup.html` را مستقیم در مرورگر باز کنید؛ افزونه با دادهٔ نمونه اجرا می‌شود:

```
options.html?view=auto&mode=dark&lang=en
popup.html?mode=dark&lang=en
```

### میان‌برها

| عمل | کلید |
|---|---|
| پروفایل بعدی | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> |
| پروفایل قبلی | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> |

### استثناها و سوییچ خودکار

- **استثناها (جدید)** — قوانین سراسری که وقتی پروکسی روشن است (حالت پروفایل ثابت یا سوییچ خودکار) قبل از همه‌چیز بررسی می‌شوند: هر سایت را مستقیم باز کنید یا از پروفایل دیگری؛ دامنه / URL / Regex
- از پاپ‌آپ: نام دامنهٔ سایت فعلی را می‌بینید و با یک کلیک برایش استثنا می‌گذارید (مستقیم یا پروفایل دیگر) و بلافاصله اعمال می‌شود
- قوانین **دامنه** (`*.example.com` — ریشهٔ دامنه هم پوشش داده می‌شود)، **URL** و **Regex** با اولویت از بالا به پایین؛ هر قاعده فعال/غیرفعال
- تست‌کنندهٔ زنده: هر URL را بدهید، می‌بینید کدام استثنا/قاعده و کدام خروجی اعمال می‌شود
- ۴ پیش‌تنظیم آماده: «ایران مستقیم، بقیه با پروکسی» (همهٔ `*.ir` و ۲۴+ سایت ایرانی معروف مستقیم)، «فقط گوگل و یوتیوب»، «پیام‌رسان‌ها و شبکه‌های اجتماعی»، «همه‌چیز با پروکسی»
- در کروم/اج از PAC تولیدشده و در فایرفاکس از `proxy.onRequest` استفاده می‌شود

### بکاپ و مهاجرت

- خروجی کامل/جزیی + رمزداری AES-256-GCM + اسنپ‌شات خودکار (تا ۱۰ نسخه) پیش از تغییرات مهم
- **مهاجرت از ZeroOmega / SwitchyOmega**: صفحهٔ بکاپ → بازیابی ← فایل JSON را رها کنید؛ پروفایل‌ها و قوانین سوییچ خودکار منتقل می‌شوند (حالت ادغام یا جایگزینی)
- بکاپ‌های v2.0.x (با حساب‌های VPN) بدون خطا باز می‌شوند؛ دادهٔ VPN با یادداشت شفاف نادیده گرفته می‌شود

### سؤالات رایج

**پروفایل «Firefox» (10810) چیست؟**
یک پروفایل آمادهٔ معمولی به نشانی `127.0.0.1:10810` — همان پروفایلی که از نسخه‌های اول داشتنید و در v2.2.0 برگشت. ProxyFaMega ترافیک مرورگر را فقط به این پورت محلی می‌فرستد؛ هر برنامهٔ خارجی که SOCKS5 روی 10810 بدهد (مثلاً کلاینت دسکتاپ خودتان) تونل واقعی را برقرار می‌کند. اگر پورت برنامهٔ شما فرق دارد، در صفحهٔ پروفایل‌ها ویرایشش کنید.

**ماژول VPN چی شد؟**
نسخه‌های 2.0.x ماژول اختیاری 100riVPN (VPN داخلی فایرفاکس) داشتند. یک افزونهٔ مرورگر نمی‌تواند خودش تونل را باز کند (CONNECT با توکن Bearer در جاوااسکریپت ممنوع است)، بنابراین ماژول در v2.1.0 کامل حذف شد تا ابزار ساده و تک‌منظوره باشد. توکن‌های باقی‌مانده در اولین اجرا پاک می‌شوند؛ بکاپ‌های قدیمی سالم باز می‌شوند.

**کدام مرورگرها؟**
Chrome 111+، Edge (هر دو MV3) و Firefox 115+ (MV2) — با سه بیلد جدا در همان بسته.

**داده‌ای جمع می‌شود؟**
خیر. بدون تحلیل، بدون حساب کاربری، بدون سرور. درخواست‌های شبکه‌ای فقط این‌ها هستند: تست اتصال به `gstatic.com` / `cp.cloudflare.com` (با دست خودتان)، بررسی نسخه از API عمومی گیت‌هاب (بدون هیچ اطلاعات ارسالی)، و نمایش IP با `cloudflare.com/cdn-cgi/trace` (فقط با کلیک شما). جزئیات: [PRIVACY.md](PRIVACY.md)

### ساختار پروژه

```
├─ src/
│  ├─ background/    chromium.js (MV3 service worker) · firefox.js (MV2)
│  ├─ popup/         پاپ‌آپ ۳۴۰px
│  ├─ options/       داشبورد · پروفایل‌ها · سوییچ خودکار · بکاپ · تنظیمات · درباره
│  ├─ common/        storage · matcher/PAC · themes · i18n · defaults · constants · fa-icons
│  ├─ manifests/     chrome.json · firefox.json
│  ├─ assets/        فونت وزیرمتن · آیکون‌ها
│  └─ _locales/      fa · en
├─ test/            logic_test.js · background_smoke_test.js  (node)
├─ scripts/         build.py · gen_icons.py · fetch_fa_icons.py · gen_screenshots.py · check_i18n.py
├─ screenshots/     گالری این README
└─ .github/         CI · Release
```

### مشارکت

[CONTRIBUTING.md](CONTRIBUTING.md) را ببینید — Pull request خوش‌آمد است؛ تست‌ها را سبز نگه دارید و متن‌ها را جفت دو زبان اضافه کنید.

### سازنده

ساختهٔ **[100ri.ir](https://100ri.ir)** — با علاقه برای جامعهٔ فارسی‌زبان.

### سپاس‌گزاری

- [ZeroOmega](https://github.com/zero-peak/ZeroOmega) و [SwitchyOmega](https://github.com/FelisCatus/SwitchyOmega) — الهام‌بخش این پروژه
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — فونت فارسی ([راستی‌کردار](https://github.com/rastikerdar))
- [Font Awesome Free 6](https://fontawesome.com) — آیکون‌ها (CC BY 4.0, © Fonticons, Inc.)

### مجوز

[MIT](LICENSE) — آزاد برای استفاده، تغییر و انتشار.

</div>

---

## English

[فارسی ↑](#فارسی) · **English**

**ProxyFaMega** is a browser proxy-profile manager: Persian-first, fully RTL, bilingual (Persian/English), with a compact, professional UI — and zero telemetry. A simpler, faster alternative to SwitchyOmega / ZeroOmega that ships ready-made profiles for Hiddify, v2rayN, NekoBox, Happ, Clash, Tor, Psiphon… and routes your browser traffic to your own local proxy client.

> **v2.4.0 — security, Iran-direct, icons & auto-update:** full anti-leak hardening (WebRTC shield + kill switch + anti-tamper), the one-click "Iranian sites without proxy" mode (all `*.ir` + 24+ known Iranian services, with your own custom list), every icon replaced with Font Awesome 6 (bundled offline), a brand-new app icon, auto-update checks from GitHub (12-hourly + download banner in the popup), one-click exit-IP display, 100ri.ir credited as the creator everywhere, and the scary connection-test number bug fixed.
>
> **v2.3.0 — per-site exceptions:** the most requested feature is here! While a fixed profile (say Hiddify) is active, you can now make an exception for any site: load it direct or through a different profile (e.g. youtube.com via Tor, Iranian sites direct). Exceptions apply in both fixed-profile and auto-switch modes with priority over the rules — and can be added for the current site with one click right from the popup. The whole UI was also redesigned flat, compact and professional; Releases now carry a separate zip per browser.
>
> **v2.2.0 — the Firefox profile is back:** the classic "Firefox" profile (SOCKS5 `127.0.0.1:10810`) returns to the ready-made list — a plain profile with no VPN module; any local client listening on port 10810 carries the browser traffic through it.
>
> **v2.1.0 — final VPN-free:** the optional 100riVPN module from 2.0.x was removed entirely; ProxyFaMega is now a single-purpose proxy manager. Legacy tokens are wiped on first run and old backups open cleanly (the VPN part is skipped). Details: [CHANGELOG](CHANGELOG.md)

### Gallery

<p align="center"><img src="screenshots/13-dashboard-en-light.png" width="49%" alt="Dashboard"><img src="screenshots/16-profile-editor-en.png" width="49%" alt="Profile editor"></p>
<p align="center"><img src="screenshots/17-popup-en-light.png" width="24%" alt="Popup"><img src="screenshots/18-popup-switched-en.png" width="24%" alt="Popup — switched"><img src="screenshots/19-popup-en-dark.png" width="24%" alt="Popup — dark"></p>
<p align="center"><img src="screenshots/12-profiles-en-light.png" width="49%" alt="Profiles"><img src="screenshots/14-auto-switch-en-light.png" width="49%" alt="Auto switch"></p>
<p align="center"><img src="screenshots/15-backup-en-light.png" width="49%" alt="Backup"><img src="screenshots/08-settings-en-light.png" width="49%" alt="Settings"></p>

### Features

- **Per-site exceptions** ⭐ — while a fixed profile is active, pick any site to load direct or through a different profile; priority over auto-switch rules, plus one-click add for the current site from the popup
- **Iran direct** 🇮🇷 — one click in the popup: every Iranian site (`.ir` domains + 24+ known services like Digikala, Aparat, Filimo…) loads directly in every mode — faster and saves proxy bandwidth; add your own domains too
- **Security & anti-leak** 🛡 — WebRTC shield (stops your real IP from leaking), kill switch (a dead proxy fails loudly instead of leaking traffic direct; DOWN badge on the icon), remote DNS for Firefox SOCKS5, and settings that re-assert themselves if something tampers with them
- **Auto-update from GitHub** — checked every 12 hours; a newer release shows a download banner in the popup (the zip for YOUR browser) plus a notification
- **My IP** — one click shows your exit IP and country — exactly what websites see
- **Font Awesome 6 icons** — every UI and profile icon now comes from Font Awesome Free (CC BY 4.0), fully offline; a cohesive, elegant, professional look
- **Profiles** — 10 ready-made profiles + unlimited custom ones (SOCKS5 / SOCKS4 / HTTP / HTTPS), connection test, right-click menu, colored status badge
- **Auto switch** — domain / URL / regex rules with a live tester and 4 one-click presets, including "Iran direct, rest proxied"
- **Pro backup** — AES-256-GCM encryption, automatic snapshots (up to 10), direct ZeroOmega / SwitchyOmega import, optional cross-device sync through your browser account
- **Look & feel** — 8 professional flat themes, light/dark/auto appearance (factory default: follow the browser theme), Vazirmatn font in 4 weights, three font sizes
- **Language** — Persian by default + English, switchable instantly
- **Shortcuts** — <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> next profile, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> previous
- **Privacy** — zero telemetry; everything stays on your device ([PRIVACY.md](PRIVACY.md))

### Ready-made profiles

| App | Port | Protocol |
|---|---|---|
| Hiddify | `12334` | SOCKS5 |
| v2rayN / V2Ray | `10808` | SOCKS5 |
| v2rayN (HTTP) | `10809` | HTTP |
| NekoBox / Nekoray | `2080` | SOCKS5 |
| Happ | `10808` | SOCKS5 |
| Clash Verge / CFW | `7890` | HTTP |
| Firefox | `10810` | SOCKS5 |
| Shadowsocks | `1080` | SOCKS5 |
| Tor | `9050` | SOCKS5 |
| Psiphon | `8080` | HTTP |

### Install

Each browser has its own zip in [Releases](https://github.com/100ri-ir/ProxyFaMega/releases) — just grab the one you need:

| Browser | File |
|---|---|
| Chrome / Brave | `ProxyFaMega-v2.4.0-chrome.zip` |
| Edge | `ProxyFaMega-v2.4.0-edge.zip` |
| Firefox | `ProxyFaMega-v2.4.0-firefox.zip` (or `ProxyFaMega-v2.4.0-firefox.xpi`) |
| Everything + source | `ProxyFaMega-v2.4.0-all.zip` |

**Chrome / Brave / Edge**

1. Unzip (you get a `ProxyFaMega-chrome` or `ProxyFaMega-edge` folder)
2. Go to `chrome://extensions`, enable **Developer mode**
3. **Load unpacked** ← select that folder

**Firefox**

1. Go to `about:debugging#/runtime/this-firefox`
2. **Load Temporary Add-on…** ← pick `manifest.json` inside the unzipped folder (or select the `.xpi` file directly)

### Build from source

```bash
git clone https://github.com/100ri-ir/ProxyFaMega.git
cd ProxyFaMega
node test/logic_test.js && node test/background_smoke_test.js   # tests
python3 scripts/build.py                                        # build
```

Output: `dist/ProxyFaMega-v2.4.0-{chrome,edge,firefox}.zip` + `firefox.xpi` + the full `-all.zip` bundle.
Requirements: Python 3.6+ and Node — no external dependencies.

### Preview without installing (demo mode)

Open `src/options/options.html` and `src/popup/popup.html` directly in a browser; the extension runs with sample data:

```
options.html?view=auto&mode=dark&lang=en
popup.html?mode=dark&lang=en
```

### Shortcuts

| Action | Keys |
|---|---|
| Next profile | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> |
| Previous profile | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> |

### Exceptions & auto switch

- **Exceptions (new)** — global rules checked FIRST whenever the proxy is on (fixed-profile or auto-switch mode): open any site direct or through a different profile; domain / URL / regex
- From the popup: you see the current tab's domain and can set its exception (direct or another profile) with one click — applied immediately
- **Domain** (`*.example.com` — the apex domain is covered too), **URL** and **regex** rules, priority top-down, each toggleable
- Live tester: give it any URL and see which exception/rule matches and which route applies
- 4 presets: "Iran direct, rest proxied" (all `*.ir` + 24+ well-known Iranian sites direct), "Google & YouTube only", "Messengers & social", "Route everything"
- Chromium/Edge use a generated PAC script; Firefox uses `proxy.onRequest`

### Backup & migration

- Full/partial export + AES-256-GCM encryption + automatic snapshots (up to 10) before major changes
- **Migrating from ZeroOmega / SwitchyOmega**: Backup → Restore, drop the JSON file; profiles and auto-switch rules transfer automatically (merge or replace mode)
- v2.0.x backups (carrying VPN accounts) open without errors; the VPN data is skipped with a clear note

### FAQ

**What is the "Firefox" profile (10810)?**
A plain ready-made profile pointing at `127.0.0.1:10810` — the same profile you had in the early releases, restored in v2.2.0. ProxyFaMega only forwards the browser's traffic to that local port; whatever external app serves SOCKS5 there (e.g. your own desktop client) does the actual tunneling. If your app uses a different port, just edit the profile.

**What happened to the VPN module?**
The 2.0.x releases shipped an optional 100riVPN module (Firefox's built-in VPN). A browser extension cannot open the tunnel by itself (JavaScript is not allowed to issue authenticated CONNECT requests), so the module was removed entirely in v2.1.0. Leftover tokens are wiped on first run; old backups still import cleanly.

**Which browsers?**
Chrome 111+, Edge (both MV3) and Firefox 115+ (MV2) — three separate builds in one package.

**Does it collect data?**
No. No analytics, no accounts, no servers. Network requests are limited to: the connection test (`gstatic.com` / `cp.cloudflare.com`, user-triggered), the public GitHub releases API for update checks (nothing is sent), and `cloudflare.com/cdn-cgi/trace` for the IP display (only when you click). Details: [PRIVACY.md](PRIVACY.md)

### Project structure

```
├─ src/
│  ├─ background/    chromium.js (MV3 service worker) · firefox.js (MV2)
│  ├─ popup/          340px popup
│  ├─ options/        dashboard · profiles · auto-switch · backup · settings · about
│  ├─ common/         storage · matcher/PAC · themes · i18n · defaults · constants · fa-icons
│  ├─ manifests/      chrome.json · firefox.json
│  ├─ assets/         Vazirmatn fonts · icons
│  └─ _locales/       fa · en
├─ test/            logic_test.js · background_smoke_test.js  (node)
├─ scripts/         build.py · gen_icons.py · fetch_fa_icons.py · gen_screenshots.py · check_i18n.py
├─ screenshots/     this README's gallery
└─ .github/         CI · Release
```

### Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) — pull requests are welcome; keep the tests green and add UI strings in both languages.

### Creator

Made by **[100ri.ir](https://100ri.ir)** — with love for the Persian-speaking community.

### Acknowledgments

- [ZeroOmega](https://github.com/zero-peak/ZeroOmega) and [SwitchyOmega](https://github.com/FelisCatus/SwitchyOmega) — the inspiration for this project
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — the Persian font by [rastikerdar](https://github.com/rastikerdar)
- [Font Awesome Free 6](https://fontawesome.com) — the icons (CC BY 4.0, © Fonticons, Inc.)

### License

[MIT](LICENSE) — free to use, modify and redistribute.
