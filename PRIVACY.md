# Privacy Policy | بیانیهٔ حریم خصوصی

**EN** — ProxyFaMega collects nothing. There are no analytics, no accounts, no external servers and no logs. All data (profiles, rules, settings, snapshots) lives in your browser's local storage. If you explicitly enable "Sync across devices", your settings travel only through your own browser sync account (`browser.storage.sync`). The extension makes exactly three kinds of network request, none of which sends any data about you:

1. **Connection test** (user-triggered) — `gstatic.com` / `cp.cloudflare.com`
2. **Update check** (automatic, 12-hourly, read-only) — the public GitHub releases API / releases feed of this repository; nothing is sent, no identifier of any kind
3. **Exit-IP display** (only when you click "My IP") — `cloudflare.com/cdn-cgi/trace`

Proxied traffic flows through your own local proxy client, never through us — there is no "us".

**FA** — پروکسی‌فامگا هیچ داده‌ای جمع نمی‌کند. بدون تحلیل رفتار، بدون حساب کاربری، بدون سرور خارجی و بدون لاگ. همهٔ داده‌ها (پروفایل‌ها، قوانین، تنظیمات، اسنپ‌شات‌ها) فقط در حافظهٔ محلی مرورگر شما هستند. اگر «همگام‌سازی بین دستگاه‌ها» را خودتان روشن کنید، تنظیمات فقط از طریق حساب همگام‌سازی خودِ مرورگر (`browser.storage.sync`) جابه‌جا می‌شوند. افزونه فقط سه نوع درخواست شبکه‌ای دارد و هیچ‌کدام هیچ داده‌ای دربارهٔ شما ارسال نمی‌کند:

1. **تست اتصال** (با کلیک شما) — `gstatic.com` / `cp.cloudflare.com`
2. **بررسی به‌روزرسانی** (خودکار، هر ۱۲ ساعت، فقط خواندن) — API عمومی انتشارهای همین ریپو در گیت‌هاب؛ هیچ چیزی ارسال نمی‌شود، حتی یک شناسه
3. **نمایش IP خروجی** (فقط وقتی روی «IP من» کلیک کنید) — `cloudflare.com/cdn-cgi/trace`

ترافیک پروکسی‌شده از کلاینت محلیِ خودِ شما عبور می‌کند، نه از ما — چون اصلاً «ما» وجود نداریم.

## Permissions | مجوزها

| Permission | چرا؟ / Why? |
|---|---|
| `storage`, `unlimitedStorage` | ذخیرهٔ پروفایل‌ها/قوانین/اسنپ‌شات‌ها locally · store profiles, rules and snapshots locally |
| `proxy` | اعمال پروکسی روی مرورگر · apply the proxy to the browser |
| `privacy` | سپر WebRTC: جلوگیری از لو رفتن IP واقعی · WebRTC shield: stop the real IP from leaking |
| `alarms` | بررسی دوره‌ای به‌روزرسانی و سلامت پروکسی · periodic update & proxy-health checks |
| `contextMenus` | تعویض سریع از راست‌کلیک · quick switching from the right-click menu |
| `notifications` | اعلان تعویض پروفایل، هشدار قطع پروکسی و نسخهٔ جدید · switch confirmation, proxy-down & update alerts |
| `activeTab` | خواندن دامنهٔ تب فعلی برای کارت «این سایت» · read the current tab's domain for the this-site card |
| `clipboardWrite` / `clipboardRead` | کپی/چسباندن اطلاعات پروکسی · copy/paste proxy info |
| `https://www.gstatic.com/*`, `https://cp.cloudflare.com/*` | فقط تست اتصال (اختیاری) · connection test only (optional) |
| `https://www.cloudflare.com/*` | فقط نمایش IP خروجی (با کلیک شما) · exit-IP display only (on click) |
| `https://api.github.com/*`, `https://github.com/*` | فقط بررسی عمومی نسخهٔ جدید · public update check only |
| `<all_urls>` (Firefox) | رهگیر `proxy.onRequest` برای مسیریابی درخواست‌ها · the `proxy.onRequest` router |

> v2.1.0: tokens left over from the removed 2.0.x VPN module are deleted automatically on the first run after updating. | توکن‌های به‌جامانده از ماژول VPN نسخه‌های 2.0.x در اولین اجرا بعد از به‌روزرسانی خودکار حذف می‌شوند.
