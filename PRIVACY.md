# Privacy Policy | بیانیهٔ حریم خصوصی

**EN** — ProxyFaMega collects nothing. There are no analytics, no accounts, no external servers and no logs. All data (profiles, rules, settings, snapshots) lives in your browser's local storage. If you explicitly enable "Sync across devices", your settings travel only through your own browser sync account (`browser.storage.sync`). The extension makes exactly four kinds of network request, none of which sends any data about you:

1. **Connection test** (user-triggered) — `gstatic.com` / `cp.cloudflare.com`
2. **Update check** (on every browser start and then every 6 hours, read-only) — the public GitHub releases API / releases feed of this repository; nothing is sent, no identifier of any kind
3. **Exit location** (when the popup opens or while the timezone mask is active; read-only) — `ipwho.is` (IP, country, city, ISP, timezone), with `cloudflare.com/cdn-cgi/trace` as fallback; the result is cached 5 minutes
4. **Connection test by the watchdog** (every 2 minutes, only while a fixed profile + kill switch are active)

The timezone-mask content script reads one local storage key (`pfm:tzmask`) and injects a small script into pages that reports the exit IP's timezone instead of your real one. Nothing is read from pages and nothing is sent anywhere.

Proxied traffic flows through your own local proxy client, never through us — there is no "us".

**FA** — پروکسی‌فامگا هیچ داده‌ای جمع نمی‌کند. بدون تحلیل رفتار، بدون حساب کاربری، بدون سرور خارجی و بدون لاگ. همهٔ داده‌ها (پروفایل‌ها، قوانین، تنظیمات، اسنپ‌شات‌ها) فقط در حافظهٔ محلی مرورگر شما هستند. اگر «همگام‌سازی بین دستگاه‌ها» را خودتان روشن کنید، تنظیمات فقط از طریق حساب همگام‌سازی خودِ مرورگر (`browser.storage.sync`) جابه‌جا می‌شوند. افزونه فقط چهار نوع درخواست شبکه‌ای دارد و هیچ‌کدام هیچ داده‌ای دربارهٔ شما ارسال نمی‌کند:

1. **تست اتصال** (با کلیک شما) — `gstatic.com` / `cp.cloudflare.com`
2. **بررسی به‌روزرسانی** (در هر بار اجرای مرورگر و سپس هر ۶ ساعت، فقط خواندن) — API عمومی انتشارهای همین ریپو در گیت‌هاب؛ هیچ چیزی ارسال نمی‌شود، حتی یک شناسه
3. **موقعیت خروجی** (هنگام باز شدن پاپ‌آپ یا فعال بودن نقاب منطقه زمانی؛ فقط خواندن) — `ipwho.is` (IP، کشور، شهر، ISP، منطقهٔ زمانی) با جایگزین `cloudflare.com/cdn-cgi/trace`؛ نتیجه ۵ دقیقه کش می‌شود
4. **تست اتصال نگهبان** (هر ۲ دقیقه، فقط وقتی پروفایل ثابت + کلید قطع فعال باشند)

اسکریپت محتوای نقاب منطقه زمانی فقط یک کلید حافظهٔ محلی (`pfm:tzmask`) را می‌خواند و یک اسکریپت کوچک به صفحه‌ها تزریق می‌کند که به‌جای منطقهٔ واقعی شما منطقهٔ IP خروجی را گزارش می‌دهد. از صفحه‌ها چیزی خوانده نمی‌شود و هیچ‌جا چیزی ارسال نمی‌شود.

ترافیک پروکسی‌شده از کلاینت محلیِ خودِ شما عبور می‌کند، نه از ما — چون اصلاً «ما» وجود نداریم.

## Permissions | مجوزها

| Permission | چرا؟ / Why? |
|---|---|
| `storage`, `unlimitedStorage` | ذخیرهٔ پروفایل‌ها/قوانین/اسنپ‌شات‌ها locally · store profiles, rules and snapshots locally |
| `proxy` | اعمال پروکسی روی مرورگر · apply the proxy to the browser |
| `privacy` | سپر WebRTC: جلوگیری از لو رفتن IP واقعی · WebRTC shield: stop the real IP from leaking |
| `alarms` | بررسی دوره‌ای به‌روزرسانی، سلامت پروکسی و تازگی موقعیت خروجی · periodic update, proxy-health & geo refresh checks |
| `contextMenus` | تعویض سریع از راست‌کلیک · quick switching from the right-click menu |
| `notifications` | اعلان تعویض پروفایل، هشدار قطع پروکسی و نسخهٔ جدید · switch confirmation, proxy-down & update alerts |
| `activeTab` | خواندن دامنهٔ تب فعلی برای کارت «این سایت» · read the current tab's domain for the this-site card |
| `clipboardWrite` / `clipboardRead` | کپی/چسباندن اطلاعات پروکسی و IP خروجی · copy/paste proxy info and the exit IP |
| `https://www.gstatic.com/*`, `https://cp.cloudflare.com/*` | فقط تست اتصال (اختیاری) · connection test only (optional) |
| `https://www.cloudflare.com/*` | جایگزین نمایش IP خروجی · exit-IP fallback |
| `https://ipwho.is/*` | فقط نمایش موقعیت خروجی (کشور/شهر/ISP/منطقهٔ زمانی)؛ فقط خواندن، بدون ارسال داده · exit-location lookup only (read-only) |
| `https://api.github.com/*`, `https://github.com/*` | فقط بررسی عمومی نسخهٔ جدید · public update check only |
| `content_scripts` (http/https) | نقاب منطقه زمانی: فقط تزریق منطقهٔ IP خروجی به صفحه؛ هیچ خواندن/ارسالی از صفحه · timezone mask: injects the exit timezone only; nothing read from or sent to pages |
| `<all_urls>` (Firefox) | رهگیر `proxy.onRequest` برای مسیریابی درخواست‌ها · the `proxy.onRequest` router |

> v2.1.0: tokens left over from the removed 2.0.x VPN module are deleted automatically on the first run after updating. | توکن‌های به‌جامانده از ماژول VPN نسخه‌های 2.0.x در اولین اجرا بعد از به‌روزرسانی خودکار حذف می‌شوند.
