<p align="center"><img src="screenshots/banner.png" alt="ProxyFaMega" width="100%"></p>

<div align="center">

**ProxyFaMega** — مدیریت پروفایل‌های پروکسی مرورگر | Persian-first bilingual proxy profile manager

![version](https://img.shields.io/badge/version-2.5.0-2563EB) ![license](https://img.shields.io/badge/license-MIT-22C55E) ![browsers](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Firefox-supported-3B82F6) ![CI](https://github.com/100ri-ir/ProxyFaMega/actions/workflows/ci.yml/badge.svg) ![telemetry](https://img.shields.io/badge/telemetry-none-0F766E)

**فارسی** · [English ↓](#english)

</div>

---

<div dir="rtl">

## فارسی

**ProxyFaMega** یک مدیر پروفایل پروکسی برای مرورگر است: فارسی‌محور و راست‌به‌چپ، دوزبانه (فارسی/انگلیسی)، با رابط کاربری جمع‌وجور و حرفه‌ای — و بدون هیچ جمع‌آوری داده. جایگزینی ساده‌تر و سریع‌تر برای SwitchyOmega / ZeroOmega که با پروفایل‌های آمادهٔ Hiddify، v2rayN، NekoBox، Happ، Clash، Tor، Psiphon و… کار می‌کند و ترافیک را به کلاینت محلی شما می‌فرستد.

> **v2.5.0 — مرکز امنیت، نقاب منطقه زمانی و پاپ‌آپ جدید:** پاپ‌آپ از نو ساخته شد — کلید روشن/خاموش بزرگ، نمایش موقعیت خروجی VPN (کشور، شهر، ISP و IP با دکمهٔ کپی)، مرکز امنیت با نمرهٔ امنیت اتصال و بررسی زندهٔ نشت‌ها (WebRTC، مسیریابی خروج، هم‌خوانی منطقه زمانی)؛ **نقاب منطقه زمانی** برای دور زدن سایت‌هایی که پروکسی بودن شما را تشخیص می‌دهند (صفحه‌ها منطقهٔ کشور IP خروجی را می‌بینند، نه منطقه واقعی شما)؛ بررسی به‌روزرسانی در هر بار باز شدن مرورگر؛ فونت وزیرمتن در کل رابط (تنها فونت برنامه)؛ آیکون جدید مینیمال از Font Awesome که در همهٔ حالت‌ها ثابت است و هیچ متنی روی آن نوشته نمی‌شود؛ و لینک حمایت (دونیت).
>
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

- **مرکز امنیت (جدید)** — نمرهٔ امنیت اتصال با حلقهٔ رنگی و بررسی زندهٔ نشت‌ها: سپر WebRTC، کلید قطع اضطراری، مسیریابی خروج (آیا واقعاً از پروکسی می‌روید؟) و هم‌خوانی منطقه زمانی — همه در یک نگاه در پاپ‌آپ
- **نقاب منطقه زمانی (جدید)** — سایت‌هایی که سعی می‌کنند پروکسی بودن شما را تشخیص دهند، منطقهٔ زمانی کشور IP خروجی را می‌بینند نه منطقه واقعی شما؛ اثر انگشت ناهم‌خوان نمی‌ماند و تشخیص پروکسی سخت می‌شود
- **موقعیت خروجی VPN (جدید)** — کشور، شهر، ISP و IP خروجی در پاپ‌آپ؛ با دکمهٔ کپی — همان چیزی که سایت‌ها می‌بینند
- **استثنای هر سایت** ⭐ — وقتی پروفایل ثابتی فعال است، برای هر سایت مشخص کنید مستقیم باز شود یا از پروفایل دیگری؛ با اولویت از قوانین سوییچ خودکار، و افزودن سریع از خود پاپ‌آپ برای سایت فعلی
- **ایران مستقیم** — با یک کلیک از پاپ‌آپ: همهٔ سایت‌های ایرانی (دامنه‌های `.ir` + ۲۴+ سرویس شناخته‌شده مثل دیجی‌کالا، آپارات، فيليمو و…) در هر حالتی مستقیم باز می‌شوند — سریع‌تر و بدون مصرف پروکسی؛ دامنه‌های دلخواه خودتان را هم اضافه کنید
- **امنیت و ضدنشت** — سپر WebRTC (جلوگیری از لو رفتن IP واقعی)، کلید قطع اضطراری (اگر پروکسی قطع شود ترافیک مستقیم نشت نمی‌کند؛ هشدار قطعی در پاپ‌آپ)، DNS از راه دور در SOCKS5 فایرفاکس، و بازگردانی خودکار تنظیمات اگر چیزی آنها را عوض کند
- **آپدیت خودکار از گیت‌هاب** — در هر بار باز شدن مرورگر و بعد هر ۶ ساعت بررسی می‌کند؛ اگر نسخهٔ جدید باشد در پاپ‌آپ بنر دانلود (زیپ همان مرورگر شما) و اعلان می‌بینید؛ در فایرفاکس مکانیزم بومی `update_url` هم تنظیم شده است
- **آیکون‌های Font Awesome 6** — همهٔ آیکون‌های رابط و پروفایل‌ها از Font Awesome Free (CC BY 4.0) به‌صورت کاملاً آفلاین؛ آیکون برنامه مینیمال و ثابت است و در هیچ حالتی متن روی آن نوشته نمی‌شود
- **پروفایل‌ها** — ۱۰ پروفایل آماده + هر تعداد پروفایل دلخواه (SOCKS5 / SOCKS4 / HTTP / HTTPS)، تست اتصال، منوی راست‌کلیک، جستجو در پاپ‌آپ
- **سوییچ خودکار** — قوانین دامنه / URL / Regex با تست‌کنندهٔ زنده و ۴ پیش‌تنظیم یک‌کلیکی، از جمله «ایران مستقیم، بقیه با پروکسی»
- **بکاپ حرفه‌ای** — رمزداری AES-256-GCM، اسنپ‌شات خودکار تا ۱۰ نسخه، درون‌ریزی مستقیم از ZeroOmega / SwitchyOmega، همگام‌سازی اختیاری بین دستگاه‌ها از طریق حساب مرورگر
- **ظاهر** — ۸ تم حرفه‌ای و تخت، حالت روشن/تاریک/خودکار (پیش‌فرض کارخانه: تبعیت از تم مرورگر)، فونت وزیرمتن (تنها فونت برنامه، در ۵ وزن)، سه اندازهٔ فونت
- **زبان** — فارسی پیش‌فرض + انگلیسی؛ تعویض آنی بدون راه‌اندازی مجدد
- **میان‌برها** — <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> پروفایل بعدی، <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> پروفایل قبلی
- **حریم خصوصی** — صفر تلمتری؛ همه‌چیز روی دستگاه شما می‌ماند ([PRIVACY.md](PRIVACY.md))
- **حمایت** — اگر این افزونه برایتان مفید بود، [از سازنده حمایت کنید](https://daramet.com/www.100ri.ir)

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

در [Releases](https://github.com/100ri-ir/ProxyFaMega/releases) برای هر مرورگر بستهٔ جداگانه هست — فقط همان را دانلود کنید:

| مرورگر | فایل |
|---|---|
| Chrome / Brave | `ProxyFaMega-v2.5.0-chrome.zip` |
| Edge | `ProxyFaMega-v2.5.0-edge.zip` |
| Firefox | `ProxyFaMega-v2.5.0-firefox.xpi` (یا `…-firefox.zip`) |
| همه + سورس | `ProxyFaMega-v2.5.0-all.zip` |

**Chrome / Brave / Edge**

1. زیپ را باز کنید (یک پوشهٔ `ProxyFaMega-chrome` یا `ProxyFaMega-edge` می‌دهد)
2. `chrome://extensions` را باز کنید و **Developer mode** را روشن کنید
3. **Load unpacked** ← همان پوشه را انتخاب کنید

**Firefox**

> چرا موقع نصب پیام «Firefox prevented this site from asking you to install software» می‌بینید؟ این پیام خطای برنامه نیست — فایرفاکس نصب افزونه از داخل صفحه‌های وب را به‌صورت پیش‌فرض مسدود می‌کند و افزونه‌های خارج از فروشگاه رسمی (AMO) را هم بدون امضا نمی‌پذیرد. راه درست نصب، از داخل تنظیمات خود فایرفاکس است، نه کشیدن فایل روی صفحه:

- **راه سریع (هر فایرفاکسی):**
  1. به `about:debugging#/runtime/this-firefox` بروید
  2. **Load Temporary Add-on…** ← فایل `ProxyFaMega-v2.5.0-firefox.xpi` را انتخاب کنید (یا `manifest.json` داخل پوشهٔ بازشده)
  3. افزونه تا باز شدن بعدی مرورگر فعال می‌ماند — بعد از ری‌استارت یک بار دیگر همان دو کلیک را انجام دهید
- **نصب دائمی (فایرفاکس ESR / Developer / Nightly):**
  1. در `about:config` مقدار `xpinstall.signatures.required` را `false` کنید
  2. `about:addons` ← آیکون چرخ‌دنده ← **Install Add-on From File…** ← فایل `.xpi` را انتخاب کنید
  3. با این روش افزونه دائمی نصب می‌شود و به‌روزرسانی خودکار بومی (`update_url`) هم فعال می‌شود
- **فایرفاکس معمولی (نسخهٔ Release):** فقط روش موقت (بالای صفحه) کار می‌کند — محدودیت خود فایرفاکس برای افزونه‌های امضانشده است، نه چیزی در کنترل این پروژه. برای نصب دائمی امضاشده باید افزونه در فروشگاه AMO منتشر شود.

### به‌روزرسانی خودکار

- در هر بار باز شدن مرورگر و سپس هر ۶ ساعت، آخرین انتشار گیت‌هاب بررسی می‌شود؛ اگر نسخهٔ جدیدی باشد، بنر دانلود در پاپ‌آپ و یک اعلان می‌بینید و با یک کلیک زیپ همان مرورگر خودتان را می‌گیرید.
- در فایرفاکس (ESR / Developer / Nightly و نسخهٔ امضاشده) مکانیزم بومی به‌روزرسانی افزونه هم از طریق `update_url` (فایل [updates.json](updates.json)) فعال است و مرورگر خودش نسخهٔ جدید را نصب می‌کند.
- در کروم/اج، افزونه‌های «Load unpacked» اجازهٔ نصب خودکار ندارند (محدودیت مرورگر است) — بنر و اعلان شما را به دانلود نسخهٔ جدید می‌رساند و بعد از جایگزینی پوشه با یک رفرش فعال می‌شود.

### ساخت از سورس

```bash
git clone https://github.com/100ri-ir/ProxyFaMega.git
cd ProxyFaMega
node test/logic_test.js && node test/background_smoke_test.js   # تست‌ها
python3 scripts/build.py                                        # بیلد
```

خروجی: `dist/ProxyFaMega-v2.5.0-{chrome,edge,firefox}.zip` + `firefox.xpi` + بستهٔ کامل `-all.zip`.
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
خیر. بدون تحلیل، بدون حساب کاربری، بدون سرور. درخواست‌های شبکه‌ای فقط این‌ها هستند: تست اتصال به `gstatic.com` / `cp.cloudflare.com` (با دست خودتان)، بررسی نسخه از API عمومی گیت‌هاب (بدون هیچ اطلاعات ارسالی؛ در هر بار اجرای مرورگر و هر ۶ ساعت)، و نمایش موقعیت خروجی از `ipwho.is` (هنگام باز کردن پاپ‌آپ یا فعال بودن نقاب منطقه زمانی؛ فقط خواندن، بدون ارسال هیچ چیز از شما). جزئیات: [PRIVACY.md](PRIVACY.md)

### ساختار پروژه

```
├─ src/
│  ├─ background/    chromium.js (MV3 service worker) · firefox.js (MV2)
│  ├─ content/        tzmask.js — نقاب منطقه زمانی (ضد تشخیص پروکسی)
│  ├─ popup/          پاپ‌آپ ۳۸۰px (مرکز امنیت + موقعیت خروجی)
│  ├─ options/        داشبورد · پروفایل‌ها · سوییچ خودکار · بکاپ · تنظیمات · درباره
│  ├─ common/        storage · matcher/PAC · themes · i18n · defaults · constants · fa-icons
│  ├─ manifests/     chrome.json · firefox.json
│  ├─ assets/        فونت وزیرمتن (تنها فونت) · آیکون‌ها
│  └─ _locales/      fa · en
├─ test/            logic_test.js · background_smoke_test.js  (node)
├─ scripts/         build.py · gen_icons.py · fetch_fa_icons.py · gen_screenshots.py · check_i18n.py
├─ screenshots/     گالری این README
├─ updates.json     به‌روزرسانی بومی فایرفاکس (update_url)
└─ .github/         CI · Release
```

### مشارکت

[CONTRIBUTING.md](CONTRIBUTING.md) را ببینید — Pull request خوش‌آمد است؛ تست‌ها را سبز نگه دارید و متن‌ها را جفت دو زبان اضافه کنید.

### سازنده

ساختهٔ **[100ri.ir](https://100ri.ir)** — با علاقه برای جامعهٔ فارسی‌زبان.

اگر این افزونه برایتان مفید بود، [از پروژه حمایت کنید](https://daramet.com/www.100ri.ir).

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

> **v2.5.0 — security center, timezone mask & the new popup:** the popup was rebuilt — a big on/off power switch, the VPN exit location (country, city, ISP and IP with a copy button), and a security center with a live connection-security score and leak checks (WebRTC, exit routing, timezone consistency); the **timezone mask** defeats sites that try to detect proxies (pages see the exit IP country's timezone, not your real one); update checks run on every browser start; the Vazirmatn font is now the ONLY font in the whole UI; a new minimal Font Awesome app icon that stays identical in every mode with no text on it; and a donate link.
>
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

- **Security center (new)** — a connection-security score ring plus live leak checks: WebRTC shield, kill switch, exit routing (is traffic really leaving through the proxy?) and timezone consistency — all at a glance in the popup
- **Timezone mask (new)** — sites that try to detect proxies see the exit IP country's timezone instead of your real one; no inconsistent fingerprint left behind
- **VPN exit location (new)** — exit country, city, ISP and IP right in the popup, with a copy button — exactly what websites see
- **Per-site exceptions** ⭐ — while a fixed profile is active, pick any site to load direct or through a different profile; priority over auto-switch rules, plus one-click add for the current site from the popup
- **Iran direct** — one click in the popup: every Iranian site (`.ir` domains + 24+ known services like Digikala, Aparat, Filimo…) loads directly in every mode — faster and saves proxy bandwidth; add your own domains too
- **Security & anti-leak** — WebRTC shield (stops your real IP from leaking), kill switch (a dead proxy fails loudly instead of leaking traffic direct; a DOWN warning shows in the popup), remote DNS for Firefox SOCKS5, and settings that re-assert themselves if something tampers with them
- **Auto-update from GitHub** — checked on every browser start and then every 6 hours; a newer release shows a download banner in the popup (the zip for YOUR browser) plus a notification; on Firefox the native `update_url` mechanism is wired up too
- **Font Awesome 6 icons** — every UI and profile icon comes from Font Awesome Free (CC BY 4.0), fully offline; the app icon is minimal and identical in every mode, never any text on it
- **Profiles** — 10 ready-made profiles + unlimited custom ones (SOCKS5 / SOCKS4 / HTTP / HTTPS), connection test, right-click menu, in-popup search
- **Auto switch** — domain / URL / regex rules with a live tester and 4 one-click presets, including "Iran direct, rest proxied"
- **Pro backup** — AES-256-GCM encryption, automatic snapshots (up to 10), direct ZeroOmega / SwitchyOmega import, optional cross-device sync through your browser account
- **Look & feel** — 8 professional flat themes, light/dark/auto appearance (factory default: follow the browser theme), the Vazirmatn font as the ONLY font (5 weights), three font sizes
- **Language** — Persian by default + English, switchable instantly
- **Shortcuts** — <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> next profile, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> previous
- **Privacy** — zero telemetry; everything stays on your device ([PRIVACY.md](PRIVACY.md))
- **Donate** — if this extension helps you, [support the creator](https://daramet.com/www.100ri.ir)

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

Each browser has its own package in [Releases](https://github.com/100ri-ir/ProxyFaMega/releases) — just grab the one you need:

| Browser | File |
|---|---|
| Chrome / Brave | `ProxyFaMega-v2.5.0-chrome.zip` |
| Edge | `ProxyFaMega-v2.5.0-edge.zip` |
| Firefox | `ProxyFaMega-v2.5.0-firefox.xpi` (or `…-firefox.zip`) |
| Everything + source | `ProxyFaMega-v2.5.0-all.zip` |

**Chrome / Brave / Edge**

1. Unzip (you get a `ProxyFaMega-chrome` or `ProxyFaMega-edge` folder)
2. Go to `chrome://extensions`, enable **Developer mode**
3. **Load unpacked** ← select that folder

**Firefox**

> Why does Firefox show "Firefox prevented this site from asking you to install software"? That is not a bug in the extension — Firefox blocks add-on installs triggered from web pages by default, and refuses unsigned add-ons that do not come from the official store (AMO). The right way to install is from inside Firefox itself, not by dragging the file onto a page:

- **Quick way (any Firefox):**
  1. Go to `about:debugging#/runtime/this-firefox`
  2. **Load Temporary Add-on…** ← pick the `ProxyFaMega-v2.5.0-firefox.xpi` file (or `manifest.json` inside the unzipped folder)
  3. The extension stays active until the next browser restart — after a restart, just do the same two clicks again
- **Permanent install (Firefox ESR / Developer / Nightly):**
  1. In `about:config`, set `xpinstall.signatures.required` to `false`
  2. `about:addons` ← gear icon ← **Install Add-on From File…** ← pick the `.xpi`
  3. With this route the install is permanent and the native auto-update mechanism (`update_url`) is active too
- **Regular Firefox (Release):** only the temporary route works — that is Firefox's own restriction for unsigned add-ons, not something this project controls. A permanently-signed install would require publishing on the AMO store.

### Auto-update

- On every browser start and then every 6 hours, the latest GitHub release is checked; a newer version shows a download banner in the popup plus a notification, one click away from the zip for YOUR browser.
- On Firefox (ESR / Developer / Nightly, and any signed build) the browser's native add-on updater is wired up via `update_url` (the [updates.json](updates.json) file) and installs new versions by itself.
- On Chrome/Edge, "Load unpacked" extensions are not allowed to self-install (a browser limitation) — the banner and notification take you to the new download, and after swapping the folder it activates with one refresh.

### Build from source

```bash
git clone https://github.com/100ri-ir/ProxyFaMega.git
cd ProxyFaMega
node test/logic_test.js && node test/background_smoke_test.js   # tests
python3 scripts/build.py                                        # build
```

Output: `dist/ProxyFaMega-v2.5.0-{chrome,edge,firefox}.zip` + `firefox.xpi` + the full `-all.zip` bundle.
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
No. No analytics, no accounts, no servers. Network requests are limited to: the connection test (`gstatic.com` / `cp.cloudflare.com`, user-triggered), the public GitHub releases API for update checks (nothing is sent; on every browser start and then every 6 hours), and the exit-location lookup at `ipwho.is` (when the popup opens or while the timezone mask is active; read-only, nothing about you is sent). Details: [PRIVACY.md](PRIVACY.md)

### Project structure

```
├─ src/
│  ├─ background/    chromium.js (MV3 service worker) · firefox.js (MV2)
│  ├─ content/       tzmask.js — the timezone mask (anti proxy-detection)
│  ├─ popup/          380px popup (security center + exit location)
│  ├─ options/        dashboard · profiles · auto-switch · backup · settings · about
│  ├─ common/         storage · matcher/PAC · themes · i18n · defaults · constants · fa-icons
│  ├─ manifests/      chrome.json · firefox.json
│  ├─ assets/         Vazirmatn fonts (the only font) · icons
│  └─ _locales/       fa · en
├─ test/            logic_test.js · background_smoke_test.js  (node)
├─ scripts/         build.py · gen_icons.py · fetch_fa_icons.py · gen_screenshots.py · check_i18n.py
├─ screenshots/     this README's gallery
├─ updates.json     Firefox native updater (update_url)
└─ .github/         CI · Release
```

### Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) — pull requests are welcome; keep the tests green and add UI strings in both languages.

### Creator

Made by **[100ri.ir](https://100ri.ir)** — with love for the Persian-speaking community.

If this extension helps you, [support the project](https://daramet.com/www.100ri.ir).

### Acknowledgments

- [ZeroOmega](https://github.com/zero-peak/ZeroOmega) and [SwitchyOmega](https://github.com/FelisCatus/SwitchyOmega) — the inspiration for this project
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — the Persian font by [rastikerdar](https://github.com/rastikerdar)
- [Font Awesome Free 6](https://fontawesome.com) — the icons (CC BY 4.0, © Fonticons, Inc.)

### License

[MIT](LICENSE) — free to use, modify and redistribute.
