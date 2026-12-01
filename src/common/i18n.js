/* ProxyFaMega — bilingual i18n (fa default / en) — tuple format [fa, en] */
'use strict';

var i18n = (function () {
  var lang = 'fa';

  var MSG = {
    /* ---------- common ---------- */
    'common.confirm': ['تأیید', 'Confirm'],
    'common.cancel': ['انصراف', 'Cancel'],
    'common.ok': ['تأیید', 'OK'],
    'common.save': ['ذخیره', 'Save'],
    'common.copy': ['کپی', 'Copy'],
    'common.never': ['هرگز', 'Never'],

    /* ---------- app shell ---------- */
    'app.saving': ['در حال ذخیره…', 'Saving…'],
    'app.saved': ['ذخیره شد', 'Saved'],
    'toast.saved': ['تغییرات ذخیره شد', 'Changes saved'],
    'toast.deleted': ['حذف شد', 'Deleted'],
    'toast.switched': ['پروفایل فعال شد', 'Profile activated'],
    'toast.switchFail': ['خطا در اعمال پروفایل', 'Failed to apply profile'],

    /* ---------- nav ---------- */
    'nav.dashboard': ['داشبورد', 'Dashboard'],
    'nav.profiles': ['پروفایل‌ها', 'Profiles'],
    'nav.auto': ['قوانین و استثناها', 'Rules & exceptions'],
    'nav.settings': ['تنظیمات', 'Settings'],
    'nav.backup': ['پشتیبان‌گیری', 'Backup'],
    'nav.about': ['درباره', 'About'],

    /* ---------- menus / notifications (background) ---------- */
    'menu.direct': ['اتصال مستقیم', 'Direct connection'],
    'menu.system': ['پروکسی سیستم', 'System proxy'],
    'menu.auto': ['سوییچ خودکار', 'Auto switch'],
    'notify.switched': ['«{name}» فعال شد', '"{name}" activated'],
    'notify.down': ['⚠ پروکسی «{name}» پاسخ نمی‌دهد — ترافیک به‌صورت ناامن خارج نشده و سایت‌های پروکسی باز نمی‌شوند. کلید قطع اضطراری فعال است.', '⚠ Proxy "{name}" is not responding — traffic has NOT leaked out unprotected; proxied sites just fail. Kill switch is ON.'],
    'notify.update': ['نسخهٔ جدید {v} منتشر شده — برای دانلود کلیک کنید', 'Version {v} is out — click to download'],

    /* ---------- popup ---------- */
    'popup.current': ['وضعیت فعلی', 'Current status'],
    'popup.noProfiles': ['هنوز پروفایلی ندارید — از تنظیمات اضافه کنید', 'No profiles yet — add one in settings'],
    'popup.settings': ['تنظیمات', 'Settings'],
    'popup.test': ['تست اتصال', 'Test connection'],
    'popup.testFail': ['ناموفق', 'Failed'],
    'popup.search': ['جستجوی پروفایل…', 'Search profiles…'],
    'popup.thisSite': ['این سایت', 'This site'],
    'popup.excAdd': ['افزودن استثنا', 'Add exception'],
    'popup.excActive': ['✓ استثنا', '✓ exception'],
    'popup.excSaved': ['استثنا ذخیره شد', 'Exception saved'],
    'popup.excRemoved': ['استثنا حذف شد', 'Exception removed'],
    'popup.excHint': ['با استثنا، این سایت از مسیر خاص خودش باز می‌شود — حتی وقتی پروفایل دیگری فعال است', 'An exception gives this site its own route — even while another profile is active'],
    'popup.proxyDown': ['پروکسی قطع است — در حال حافظ‌گذاری', 'Proxy is DOWN — holding traffic'],
    'popup.iranDirect': ['سایت‌های ایرانی بدون پروکسی', 'Iranian sites without proxy'],
    'popup.iranHint': ['دامنه‌های .ir و سایت‌های ایرانی شناخته‌شده همیشه مستقیم باز می‌شوند', '.ir domains and known Iranian sites always load directly'],
    'popup.ip': ['IP من', 'My IP'],
    'popup.ipHint': ['نمایش IP خروجی و کشور آن — همان چیزی که سایت‌ها می‌بینند', 'Show your exit IP and country — what websites actually see'],
    'popup.ipFail': ['دریافت IP ناموفق بود', 'Could not fetch the IP'],
    'popup.madeBy': ['ساختهٔ 100ri.ir', 'by 100ri.ir'],
    'popup.donate': ['حمایت از ما', 'Support us'],
    'popup.donateHint': ['اگر ProxyFaMega برایتان مفید بود، با یک چای از ما پشتیبانی کنید', 'If ProxyFaMega helps you, buy us a tea'],

    /* ---------- power toggle ---------- */
    'popup.powerOn': ['پروکسی روشن', 'Proxy on'],
    'popup.powerOff': ['پروکسی خاموش', 'Proxy off'],
    'popup.on': ['فعال', 'Active'],
    'popup.off': ['غیرفعال', 'Inactive'],

    /* ---------- exit location / geo (v2.5) ---------- */
    'popup.geo': ['موقعیت خروجی', 'Exit location'],
    'popup.geoHint': ['کلیک: بررسی IP خروجی، کشور، شهر و ISP — همان چیزی که سایت‌ها می‌بینند', 'Click: check exit IP, country, city and ISP — what websites actually see'],
    'popup.geoChecking': ['در حال بررسی…', 'Checking…'],
    'popup.geoFail': ['دریافت موقعیت ناموفق بود', 'Could not fetch the location'],
    'popup.ipCopy': ['IP کپی شد', 'IP copied'],

    /* ---------- security center (v2.5) ---------- */
    'popup.secTitle': ['مرکز امنیت', 'Security center'],
    'popup.secScore': ['امنیت اتصال', 'Connection security'],
    'popup.secExcellent': ['عالی', 'Excellent'],
    'popup.secGood': ['خوب', 'Good'],
    'popup.secWeak': ['ضعیف', 'Weak'],
    'popup.secProxy': ['پروکسی فعال', 'Proxy active'],
    'popup.secProxyOn': ['ترافیک از پروکسی عبور می‌کند', 'Traffic goes through the proxy'],
    'popup.secProxyOff': ['اتصال مستقیم است', 'Direct connection'],
    'popup.secRoute': ['مسیریابی خروج', 'Exit routing'],
    'popup.secRouteOk': ['IP خروجی از کشور دیگری است', 'Exit IP is from another country'],
    'popup.secRouteBad': ['هشدار: ترافیک از پروکسی عبور نمی‌کند!', 'Warning: traffic is NOT going through the proxy!'],
    'popup.secRouteUnknown': ['بررسی کنید تا معلوم شود', 'Run a check to evaluate'],
    'popup.secWebrtc': ['سپر WebRTC', 'WebRTC shield'],
    'popup.secWebrtcOn': ['IP واقعی از WebRTC لو نمی‌رود', 'Real IP cannot leak via WebRTC'],
    'popup.secWebrtcOff': ['IP واقعی ممکن است لو برود', 'Real IP may leak'],
    'popup.secKill': ['کلید قطع اضطراری', 'Kill switch'],
    'popup.secKillOn': ['در قطعی، ترافیک بی‌پروکسی نشت نمی‌کند', 'No unprotected traffic leak on outage'],
    'popup.secKillOff': ['در قطعی پروکسی ممکن است ترافیک مستقیم شود', 'Traffic may fall back to direct if the proxy dies'],
    'popup.secTz': ['منطقه زمانی', 'Timezone'],
    'popup.secTzOk': ['با محل IP خروجی هم‌خوان است', 'Consistent with the exit IP location'],
    'popup.secTzMasked': ['نقاب‌گذاری شده — سایت‌ها منطقه خروجی را می‌بینند', 'Masked — sites see the exit timezone'],
    'popup.secTzBad': ['با محل IP خروجی نمی‌خواند — قابل تشخیص است', 'Mismatched with the exit IP — detectable'],
    'popup.secChipRoute': ['مسیر', 'Route'],
    'popup.secChipWebrtc': ['WebRTC', 'WebRTC'],
    'popup.secChipKill': ['قطعی', 'Outage'],
    'popup.secChipTz': ['ساعت', 'Clock'],
    'popup.secHint': ['برای جزئیات هر بررسی کلیک کنید', 'Click for the details of each check'],
    'mode.direct': ['مستقیم', 'Direct'],
    'mode.system': ['سیستم', 'System'],
    'mode.auto': ['خودکار', 'Auto'],

    /* ---------- Iran direct ---------- */
    'iran.on': ['سایت‌های ایرانی مستقیم باز می‌شوند', 'Iranian sites now load directly'],
    'iran.off': ['سایت‌های ایرانی هم از پروکسی می‌روند', 'Iranian sites now go through the proxy'],
    'iran.chip': ['ایران', 'Iran'],

    /* ---------- update checker ---------- */
    'upd.available': ['آمادهٔ نصب است', 'is available'],
    'upd.get': ['دریافت', 'Get'],
    'upd.upToDate': ['شما آخرین نسخه را دارید', 'You are on the latest version'],
    'upd.checkedAt': ['آخرین بررسی', 'Last checked'],
    'upd.err': ['بررسی به‌روزرسانی ناموفق بود', 'Update check failed'],

    /* ---------- dashboard ---------- */
    'dash.currentMode': ['حالت فعلی', 'Current mode'],
    'dash.proxyOn': ['پروکسی', 'Proxy'],
    'dash.statsTitle': ['نمای کلی', 'Overview'],
    'dash.profilesCount': ['پروفایل', 'profiles'],
    'dash.rulesCount': ['قانون فعال', 'active rules'],
    'dash.exceptionsCount': ['استثنا', 'exceptions'],
    'dash.lastBackup': ['آخرین پشتیبان', 'last backup'],
    'dash.quickTitle': ['دسترسی سریع', 'Quick access'],
    'dash.quickDesc': ['با یک کلیک بین پروفایل‌ها جابه‌جا شوید — میان‌بر صفحه‌کلید: Alt+Shift+P', 'Switch between profiles with one click — keyboard shortcut: Alt+Shift+P'],
    'dash.testTitle': ['تست سرعت اتصال', 'Connection test'],
    'dash.testDesc': ['پاسخ‌گویی مسیر فعلی را می‌سنجد؛ اگر پروکسی خاموش باشد، تست مستقیم انجام می‌شود.', 'Measures the responsiveness of the current route.'],
    'dash.testNow': ['تست کن', 'Test now'],
    'dash.testNote': ['زیر ۳۰۰ میلی‌ثانیه عالی است', 'Under 300 ms is excellent'],
    'dash.tipsTitle': ['نکته‌های طلایی', 'Pro tips'],
    'dash.tip1': ['حالت «سوییچ خودکار» را فعال کنید تا سایت‌های ایرانی مستقیم و بقیه با پروکسی باز شوند.', 'Enable "Auto switch" to keep Iranian sites direct and route everything else through the proxy.'],
    'dash.tip2': ['با راست‌کلیک روی آیکون افزونه هم می‌توانید سریع پروفایل عوض کنید.', 'Right-click the extension icon to switch profiles quickly.'],
    'dash.tip3': ['قبل از هر تغییر بزرگ، نسخه پشتیبان خودکار گرفته می‌شود — خیالتان راحت باشد.', 'A snapshot is saved automatically before every major change.'],

    /* ---------- profiles ---------- */
    'profiles.hint': ['برای جابه‌جایی، کارت‌ها را بکشید و رها کنید', 'Drag cards to reorder'],
    'profiles.restoreDefaults': ['بازگردانی پیش‌فرض‌ها', 'Restore defaults'],
    'profiles.builtIn': ['پیش‌فرض', 'built-in'],
    'profiles.active': ['فعال', 'active'],
    'profiles.edit': ['ویرایش', 'Edit'],
    'profiles.duplicate': ['کپی', 'Duplicate'],
    'profiles.delete': ['حذف', 'Delete'],
    'profiles.dragHint': ['بکشید', 'drag'],
    'profiles.addNew': ['افزودن پروفایل جدید', 'Add new profile'],
    'profiles.activate': ['فعال‌سازی', 'Activate'],
    'profiles.current': ['فعال است', 'Current'],
    'profiles.newTitle': ['پروفایل جدید', 'New profile'],
    'profiles.editTitle': ['ویرایش پروفایل', 'Edit profile'],
    'profiles.fName': ['نام پروفایل', 'Profile name'],
    'profiles.phName': ['مثلاً: سرور شخصی', 'e.g. My server'],
    'profiles.fProtocol': ['پروتکل', 'Protocol'],
    'profiles.hProto': ['<b>SOCKS5</b> برای v2rayN و Hiddify — <b>HTTP</b> برای کلَش و برنامه‌های قدیمی‌تر', '<b>SOCKS5</b> for v2rayN & Hiddify — <b>HTTP</b> for Clash and older apps'],
    'profiles.fHost': ['آدرس سرور', 'Host'],
    'profiles.hHost': ['<b>مثال:</b> 127.0.0.1 (لوکال) یا 192.168.1.5', '<b>Example:</b> 127.0.0.1 (local) or 192.168.1.5'],
    'profiles.fPort': ['پورت', 'Port'],
    'profiles.hPort': ['<b>مثال:</b> 12334 برای هیدی‌فای، 10808 برای v2rayN', '<b>Example:</b> 12334 for Hiddify, 10808 for v2rayN'],
    'profiles.fColor': ['رنگ کارت', 'Card color'],
    'profiles.fIcon': ['آیکون', 'Icon'],
    'profiles.fNote': ['یادداشت (اختیاری)', 'Note (optional)'],
    'profiles.phNote': ['توضیح کوتاه برای خودتان…', 'A short note for yourself…'],
    'profiles.fBypass': ['استثناها — این آدرس‌ها مستقیم باز شوند (هر خط یک آدرس)', 'Bypass list — these hosts go direct (one per line)'],
    'profiles.hBypass': ['<b>مثال:</b> *.company.ir یا 10.0.0.*', '<b>Example:</b> *.company.ir or 10.0.0.*'],
    'profiles.create': ['ایجاد پروفایل', 'Create profile'],
    'profiles.resetThis': ['بازگردانی این پروفایل', 'Reset this profile'],
    'profiles.resetDone': ['به تنظیمات پیش‌فرض برگشت', 'Reset to defaults'],
    'profiles.deleteTitle': ['حذف پروفایل', 'Delete profile'],
    'profiles.deleteConfirm': ['پروفایل «{name}» حذف شود؟ این کار قابل بازگشت با پشتیبان است.', 'Delete profile "{name}"? You can restore it from a snapshot.'],
    'profiles.restoreConfirm': ['همه پروفایل‌های پیش‌فرض (Hiddify، v2rayN، NekoBox، Happ و…) بازگردانی شوند؟ پروفایل‌های سفارشی شما حذف نمی‌شوند.', 'Restore all default profiles (Hiddify, v2rayN, NekoBox, Happ…)? Your custom profiles are kept.'],
    'profiles.dupDone': ['کپی ساخته شد', 'Duplicated'],
    'err.name': ['نام پروفایل را وارد کنید', 'Enter a profile name'],
    'err.host': ['آدرس سرور را وارد کنید', 'Enter a host'],
    'err.port': ['پورت باید بین ۱ تا ۶۵۵۳۵ باشد', 'Port must be 1–65535'],
    'err.duplicate': ['پروفایلی با این نام وجود دارد', 'A profile with this name exists'],
    'err.pattern': ['الگو را وارد کنید', 'Enter a pattern'],

    /* ---------- auto switch ---------- */
    'auto.testerTitle': ['تست‌کننده قانون', 'Rule tester'],
    'auto.testerDesc': ['آدرس هر سایتی را بنویسید تا ببینید کدام استثنا یا قانون رویش اعمال می‌شود و با کدام پروفایل باز می‌شود.', 'Type any URL to see which exception or rule matches and which profile serves it.'],
    'auto.direct': ['مستقیم (بدون پروکسی)', 'Direct (no proxy)'],
    'auto.matchedRule': ['قانون مطابقت‌یافته', 'matched rule'],
    'auto.matchedException': ['استثنای مطابقت‌یافته', 'matched exception'],
    'auto.noMatch': ['هیچ قانونی مطابقت نداشت — پیش‌فرض اعمال شد', 'No rule matched — default applied'],
    'auto.rulesTitle': ['قوانین مسیریابی', 'Routing rules'],
    'auto.rulesDesc': ['قوانین از بالا به پایین بررسی می‌شوند؛ اولین قانون مطابقت‌یافته برنده است.', 'Rules are evaluated top to bottom; the first match wins.'],
    'auto.defaultAction': ['اگر هیچ قانونی مطابقت نداشت', 'When no rule matches'],
    'auto.defaultDesc': ['عمل پیش‌فرض برای سایت‌هایی که هیچ قانونی ندارند.', 'The default action for sites that match no rule.'],
    'auto.defaultExample': ['مثال: همه سایت‌ها با Hiddify باز شوند مگر سایت‌های ایرانی', 'e.g. Everything via Hiddify except Iranian sites'],
    'auto.typeDomain': ['دامنه (Wildcard)', 'Domain (wildcard)'],
    'auto.typeUrl': ['آدرس کامل (Wildcard)', 'Full URL (wildcard)'],
    'auto.typeRegex': ['عبارت باقاعده (Regex)', 'Regex'],
    'auto.addRule': ['افزودن قانون', 'Add rule'],
    'auto.ruleAdded': ['قانون اضافه شد', 'Rule added'],
    'auto.fType': ['نوع', 'Type'],
    'auto.fPattern': ['الگو', 'Pattern'],
    'auto.fAction': ['مسیر', 'Action'],
    'auto.noRules': ['هنوز قانونی نیست — از پیش‌تنظیم‌های آماده پایین صفحه شروع کنید', 'No rules yet — start from the presets below'],
    'auto.moveUp': ['انتقال به بالا', 'Move up'],
    'auto.presetsTitle': ['پیش‌تنظیم‌های آماده', 'Ready-made presets'],
    'auto.presetsDesc': ['با یک کلیک، مجموعه‌قوانین‌های رایج ایرانی اعمال شود.', 'Apply common Iranian routing setups with one click.'],
    'auto.applyPreset': ['اعمال', 'Apply'],
    'auto.presetConfirm': ['قوانین تکراری اضافه نمی‌شوند و قبل از تغییر، نسخه پشتیبان گرفته می‌شود.', 'Duplicate rules are skipped and a snapshot is taken first.'],
    'auto.presetDone': ['پیش‌تنظیم اعمال شد', 'Preset applied'],

    /* ---------- exceptions (global per-site overrides) ---------- */
    'exc.title': ['استثناها — برای هر سایت خاص', 'Exceptions — per site'],
    'exc.desc': ['وقتی پروکسی روشن است (پروفایل ثابت یا سوییچ خودکار)، این استثناها قبل از همه‌چیز بررسی می‌شوند: هر سایت را مستقیم باز کنید یا از یک پروفایل دیگر.', 'Whenever the proxy is on (fixed profile or auto switch), these are checked FIRST: open any site direct or through a different profile.'],
    'exc.example': ['مثال: همه‌چیز با Hiddify، فقط youtube.com با Tor و سایت‌های ایرانی مستقیم', 'e.g. Everything via Hiddify, only youtube.com via Tor and Iranian sites direct'],
    'exc.master': ['فعال‌سازی استثناها', 'Enable exceptions'],
    'exc.masterDesc': ['اگر خاموش باشد، همیشه از پروفایل فعال (یا قوانین سوییچ خودکار) استفاده می‌شود.', 'When off, the active profile (or auto-switch rules) always applies.'],
    'exc.addRule': ['افزودن استثنا', 'Add exception'],
    'exc.ruleAdded': ['استثنا اضافه شد', 'Exception added'],
    'exc.noRules': ['هنوز استثنایی نیست — مثلاً *.ir را مستقیم کنید یا youtube.com را با پروفایل دیگری', 'No exceptions yet — e.g. route *.ir direct, or youtube.com through another profile'],

    /* ---------- settings ---------- */
    'set.appearanceTitle': ['ظاهر و زبان', 'Appearance & language'],
    'set.appearanceDesc': ['زبان، تم روشن/تاریک، اندازه فونت و تم رنگی را از این‌جا تنظیم کنید.', 'Set language, light/dark mode, font size and color theme here.'],
    'set.lang': ['زبان برنامه', 'App language'],
    'set.langDesc': ['زبان رابط کاربری؛ فارسی راست‌به‌چپ و کامل است.', 'Interface language; Persian is fully RTL.'],
    'set.langExample': ['مثال: فارسی (پیش‌فرض) یا English', 'e.g. Persian (default) or English'],
    'set.langDone': ['زبان تغییر کرد', 'Language changed'],
    'set.appearance': ['حالت نمایش', 'Appearance'],
    'set.appearanceDesc2': ['خودکار با تم مرورگر/سیستم‌عامل هماهنگ می‌شود (پیش‌فرض فابریک)؛ یا ثابت روی روشن/تاریک بگذارید.', '"Auto" follows the browser/OS theme (the factory default); or pin light/dark.'],
    'set.appearanceExample': ['مثال: شب‌ها تاریک، روزها روشن', 'e.g. dark at night, light by day'],
    'set.app.auto': ['خودکار', 'Auto'],
    'set.app.light': ['روشن', 'Light'],
    'set.app.dark': ['تاریک', 'Dark'],
    'set.fontSize': ['اندازه فونت', 'Font size'],
    'set.fontSizeDesc': ['اندازه متن‌های برنامه را بزرگ‌تر یا کوچک‌تر کنید.', 'Make app text larger or smaller.'],
    'set.fontSizeExample': ['مثال: بزرگ — مناسب نمایشگرهای 4K', 'e.g. Large — great for 4K displays'],
    'set.fs.sm': ['کوچک', 'Small'],
    'set.fs.md': ['متوسط', 'Medium'],
    'set.fs.lg': ['بزرگ', 'Large'],
    'set.themeTitle': ['تم رنگی', 'Color theme'],
    'set.themeDesc': ['۸ تم حرفه‌ای و خوش‌خوان — هر تم حالت روشن و تاریک دارد.', '8 professional, easy-on-the-eyes themes — each has light & dark variants.'],
    'set.themeDone': ['تم اعمال شد', 'Theme applied'],
    'set.behaviorTitle': ['رفتار و عملکرد', 'Behavior'],
    'set.behaviorDesc': ['رفتار افزونه را دقیق تنظیم کنید؛ هر گزینه توضیح و مثال دارد.', 'Fine-tune how the extension behaves; every option is documented.'],
    'set.notif': ['اعلان هنگام تعویض', 'Switch notification'],
    'set.notifDesc': ['بعد از هر تعویض پروفایل، یک اعلان کوچک نشان می‌دهد.', 'Shows a small notification after each profile switch.'],
    'set.notifExample': ['مثال: «Hiddify فعال شد»', 'e.g. "Hiddify activated"'],
    'set.saveToast': ['پیام «ذخیره شد»', 'Saved toast'],
    'set.saveToastDesc': ['پس از هر تغییر، پیام تأیید ذخیره‌سازی نمایش داده شود.', 'Show a confirmation toast after each change.'],
    'set.saveToastExample': ['مثال: تغییر تم → «تغییرات ذخیره شد»', 'e.g. theme change → "Changes saved"'],
    'set.bypassLocal': ['عبور از شبکه داخلی', 'Bypass LAN'],
    'set.bypassLocalDesc': ['آدرس‌های داخلی (localhost و 127.0.0.1 و رنج 10.x و 192.168.x و…) هرگز از پروکسی نمی‌روند.', 'Local addresses (localhost, 127.0.0.1, 10.x, 192.168.x…) never go through the proxy.'],
    'set.bypassLocalExample': ['مثال: 192.168.1.1 (مودم خانه) مستقیم باز می‌شود', 'e.g. 192.168.1.1 (home router) loads directly'],
    'set.remoteDns': ['DNS از راه دور (SOCKS5)', 'Remote DNS (SOCKS5)'],
    'set.remoteDnsDesc': ['در فایرفاکس، ترجمه دامنه‌ها هم از پروکسی انجام می‌شود تا DNS Leak رخ ندهد.', 'On Firefox, domain resolution goes through the proxy too (prevents DNS leaks).'],
    'set.remoteDnsExample': ['مثال: باز کردن سایت فیلترشده بدون DNS مستقیم', 'e.g. filtered sites without direct DNS exposure'],
    'set.fallback': ['در صورت قطع پروکسی، مستقیم', 'Fall back to direct'],
    'set.fallbackDesc': ['اگر سرور پروکسی پاسخ نداد، مرورگر خودکار بدون پروکسی ادامه دهد. برای حریم خصوصی بهتر، خاموش بگذارید.', 'If the proxy is down, the browser continues without it. Keep OFF for better privacy.'],
    'set.fallbackExample': ['مثال: خاموش = اگر پروکسی قطع باشد، سایت باز نمی‌شود (امن‌تر)', 'e.g. OFF = sites fail loudly when proxy is down (safer)'],
    'set.sync': ['همگام‌سازی بین دستگاه‌ها', 'Sync across devices'],
    'set.syncDesc': ['پروفایل‌ها و تنظیمات در حساب مرورگر شما (Google/Firefox) همگام می‌شوند. حجم زیاد ممکن است با محدودیت مواجه شود.', 'Profiles & settings sync through your browser account (Google/Firefox). Large data may hit quota.'],
    'set.syncExample': ['مثال: یک بار بسازید، همه دستگاه‌ها داشته باشند', 'e.g. set it once, have it everywhere'],
    'set.syncOn': ['همگام‌سازی فعال شد', 'Sync enabled'],
    'set.syncOff': ['همگام‌سازی خاموش شد', 'Sync disabled'],
    'set.syncQuota': ['حجم همگام‌سازی پر شد؛ همگام‌سازی خاموش شد', 'Sync quota exceeded; sync disabled'],
    'set.kbdTitle': ['میان‌برهای صفحه‌کلید', 'Keyboard shortcuts'],
    'set.kbdDesc': ['بدون باز کردن پاپ‌آپ، پروفایل بعدی/قبلی را فعال کنید.', 'Cycle profiles without opening the popup.'],
    'set.kbdNext': ['پروفایل بعدی', 'Next profile'],
    'set.kbdPrev': ['پروفایل قبلی', 'Previous profile'],
    'set.kbdWhere': ['نشانی تغییر میان‌برها — در نوار آدرس مرورگر باز کنید', 'Paste this in the address bar to change shortcuts'],
    'set.copied': ['کپی شد', 'Copied'],
    'set.dangerTitle': ['بازنشانی کامل', 'Full reset'],
    'set.dangerDesc': ['همه‌چیز به حالت اولیه برمی‌گردد (یک نسخه پشتیبان خودکار گرفته می‌شود).', 'Everything returns to factory defaults (a snapshot is saved first).'],
    'set.resetAll': ['بازنشانی همه‌چیز', 'Reset everything'],
    'set.resetConfirm': ['همه پروفایل‌ها، قوانین و تنظیمات پاک و به حالت اول برمی‌گردند. برای تأیید کلمه بازنشانی را تایپ کنید.', 'All profiles, rules and settings return to factory state. Type the confirmation word.'],
    'set.resetDone': ['بازنشانی انجام شد', 'Reset complete'],

    /* ---------- security (v2.4) ---------- */
    'set.securityTitle': ['امنیت و ضد نشت', 'Security & anti-leak'],
    'set.securityDesc': ['جلوی لو رفتن IP واقعی و نشت ترافیک را می‌گیرد. هر دو گزینه به‌صورت پیش‌فرض روشن هستند.', 'Stops your real IP from leaking and traffic from escaping the proxy. Both are ON by default.'],
    'set.webRtc': ['سپر WebRTC', 'WebRTC shield'],
    'set.webRtcDesc': ['WebRTC می‌تواند IP واقعی شما را حتی زیر پروکسی لو بدهد؛ با سپر، اتصالات UDP خارج از پروکسی مسدود می‌شود (فایرفاکس: خود WebRTC موقتاً خاموش می‌شود).', 'WebRTC can expose your real IP even under a proxy; the shield blocks UDP outside the proxy (Firefox: WebRTC itself is temporarily disabled).'],
    'set.webRtcExample': ['مثال: تست سایت‌های «WebRTC leak» — IP واقعی نشان داده نمی‌شود', 'e.g. WebRTC-leak test sites no longer see your real IP'],
    'set.killSwitch': ['کلید قطع اضطراری (Kill Switch)', 'Kill switch'],
    'set.killSwitchDesc': ['اگر سرور پروکسی قطع شود، مرورگر به‌جای رفتن مستقیم (و لو دادن IP شما)، قطع می‌ماند و هشدار می‌گیرید؛ هر ۲ دقیقه سلامت مسیر بررسی و در پاپ‌آپ هشدار قطعی نشان داده می‌شود.', 'If the proxy dies, the browser fails loudly instead of falling back to direct (which would expose your IP); the route is probed every 2 minutes and the popup shows a DOWN warning.'],
    'set.killSwitchExample': ['مثال: قطع شدن Hiddify → سایت‌ها باز نمی‌شوند اما IP شما لو نمی‌رود', 'e.g. Hiddify goes down → sites fail but your IP never leaks'],
    'set.tzMask': ['نقاب منطقه زمانی', 'Timezone mask'],
    'set.tzMaskDesc': ['برای سایت‌هایی که سعی می‌کنند پروکسی بودن شما را تشخیص دهند: منطقه زمانی صفحه‌ها به‌جای منطقه واقعی شما، منطقهٔ کشور IP خروجی نشان داده می‌شود تا اثر انگشت ناهم‌خوان نسازد. فقط وقتی پروکسی فعال است کار می‌کند.', 'For sites that try to detect proxies: pages are shown the exit IP country\u2019s timezone instead of your real one, so the fingerprint stays consistent. Only active while a proxy is on.'],
    'set.tzMaskExample': ['مثال: IP خروجی آلمان → سایت‌ها Europe/Berlin می‌بینند نه Asia/Tehran', 'e.g. German exit IP → sites see Europe/Berlin, not Asia/Tehran'],

    /* ---------- Iran direct settings (v2.4) ---------- */
    'set.iranTitle': ['سایت‌های ایرانی', 'Iranian sites'],
    'set.iranDesc': ['با روشن بودن این حالت، دامنه‌های .ir و سایت‌های ایرانی شناخته‌شده (دیجی‌کالا، آپارات، فيليمو و…) در همه حالت‌ها مستقیم باز می‌شوند؛ هم سرعت بهتر هم مصرف کمتر پروکسی.', 'When on, .ir domains and well-known Iranian services (Digikala, Aparat, Filimo…) load directly in every mode — faster and saves proxy bandwidth.'],
    'set.iran': ['ایران مستقیم', 'Iran direct'],
    'set.iranOn': ['حالت «ایران مستقیم» فعال شد', 'Iran direct enabled'],
    'set.iranOff': ['حالت «ایران مستقیم» خاموش شد', 'Iran direct disabled'],
    'set.iranExtra': ['دامنه‌های ایرانی بیشتر (هر خط یک دامنه)', 'Extra Iranian domains (one per line)'],
    'set.iranExtraDesc': ['دامنه‌هایی که در فهرست خودکار نیستند؛ مثلاً شرکت یا سرویس خاص خودتان. بدون www و با فرمت example.com بنویسید.', 'Domains missing from the built-in list; e.g. your own service. Write as example.com, no www.'],
    'set.iranExtraExample': ['مثال: mycompany.com یا portal.example.org', 'e.g. mycompany.com or portal.example.org'],
    'set.iranSaved': ['فهرست دامنه‌های ایرانی ذخیره شد', 'Iranian domain list saved'],

    /* ---------- update settings (v2.4) ---------- */
    'set.updateTitle': ['به‌روزرسانی خودکار از گیت‌هاب', 'Auto-update from GitHub'],
    'set.updateDesc': ['در هر بار باز شدن مرورگر و بعد از آن هر ۶ ساعت، آخرین نسخهٔ گیت‌هاب بررسی می‌شود؛ اگر نسخهٔ جدیدی باشد، در پاپ‌آپ و با اعلان به شما خبر می‌دهد. هیچ داده‌ای از شما به هیچ سروری ارسال نمی‌شود — فقط یک درخواست عمومی خواندنِ انتشارهاست.', 'On every browser start and then every 6 hours, GitHub is checked for a newer release; a banner in the popup plus a notification lets you know. Nothing about you is sent anywhere — it is a plain public releases request.'],
    'set.autoUpdate': ['بررسی خودکار به‌روزرسانی', 'Automatic update check'],
    'set.autoUpdateDesc': ['اگر روشن باشد، خودکار بررسی می‌کند؛ در غیر این صورت فقط با دکمهٔ «بررسی کن».', 'When on it checks automatically; otherwise only via the Check button.'],
    'set.autoUpdateExample': ['مثال: انتشار نسخهٔ ۲.۵ → اعلان «نسخهٔ جدید 2.5.0 منتشر شده»', 'e.g. v2.5 ships → "Version 2.5.0 is out" notification'],
    'set.checkNow': ['بررسی کن', 'Check now'],
    'set.currentVersion': ['نسخهٔ نصب‌شده', 'Installed version'],
    'set.latestVersion': ['آخرین نسخهٔ گیت‌هاب', 'Latest on GitHub'],
    'set.releasesPage': ['صفحهٔ نسخه‌ها', 'Releases page'],

    /* ---------- backup ---------- */
    'bk.exportTitle': ['خروجی گرفتن', 'Export'],
    'bk.exportDesc': ['از همه‌چیز یا فقط پروفایل‌ها/تنظیمات فایل پشتیبان بسازید. با رمز، خروجی AES-256 رمزدار می‌شود.', 'Create a backup of everything or just profiles/settings. With a password it is AES-256 encrypted.'],
    'bk.scope': ['محدوده', 'Scope'],
    'bk.scopeFull': ['همه‌چیز (پروفایل‌ها + تنظیمات + قوانین)', 'Everything (profiles + settings + rules)'],
    'bk.scopeProfiles': ['فقط پروفایل‌ها', 'Profiles only'],
    'bk.scopeSettings': ['فقط تنظیمات', 'Settings only'],
    'bk.passPh': ['رمز اختیاری برای رمزداری…', 'Optional password to encrypt…'],
    'bk.passHint': ['اگر خالی بگذارید خروجی ساده JSON است؛ با رمز، با AES-GCM رمزگذاری می‌شود و فقط داخل ProxyFaMega باز می‌شود.', 'Leave empty for plain JSON; with a password it is AES-GCM encrypted and only openable in ProxyFaMega.'],
    'bk.download': ['دانلود فایل پشتیبان', 'Download backup'],
    'bk.copyJson': ['کپی JSON', 'Copy JSON'],
    'bk.exported': ['پشتیبان ساخته شد', 'Backup created'],
    'bk.copied': ['در کلیپ‌بورد کپی شد', 'Copied to clipboard'],
    'bk.cryptErr': ['خطا در رمزگذاری — رمز کوتاه است؟', 'Encryption failed — password too short?'],
    'bk.importTitle': ['بازیابی و ورودی', 'Import & restore'],
    'bk.importDesc': ['فایل پشتیبان ProxyFaMega یا خروجی ZeroOmega/SwitchyOmega را بکشید، انتخاب یا متنش کنید.', 'Drop, pick or paste a ProxyFaMega backup or a ZeroOmega/SwitchyOmega export.'],
    'bk.dropHere': ['فایل را این‌جا رها کنید یا کلیک کنید', 'Drop a file here or click to browse'],
    'bk.dropHint': ['پشتیبان ProxyFaMega (JSON / رمزدار) یا ZeroOmega', 'ProxyFaMega backup (JSON / encrypted) or ZeroOmega'],
    'bk.paste': ['یا متن JSON را این‌جا بچسبانید', 'Or paste JSON text here'],
    'bk.importBtn': ['بررسی و بازیابی', 'Analyze & import'],
    'bk.soNote': ['خروجی ZeroOmega/SwitchyOmega هم پشتیبانی می‌شود — پروفایل‌ها و قوانین سوییچ خودکار منتقل می‌شوند.', 'ZeroOmega/SwitchyOmega exports are supported — profiles and switch rules are migrated.'],
    'bk.emptyImport': ['چیزی برای بررسی نیست', 'Nothing to analyze'],
    'bk.badJson': ['فایل JSON معتبر نیست', 'Invalid JSON file'],
    'bk.unknownFormat': ['قالب شناسایی نشد', 'Unrecognized format'],
    'bk.encryptedNote': ['این فایل رمزدار است؛ رمزش را وارد کنید.', 'This backup is encrypted; enter its password.'],
    'bk.enterPass': ['رمز پشتیبان', 'Backup password'],
    'bk.decrypt': ['بازگشایی', 'Decrypt'],
    'bk.wrongPass': ['رمز درست نیست', 'Wrong password'],
    'bk.nProfiles': ['{n} پروفایل', '{n} profiles'],
    'bk.fullBackup': ['پشتیبان کامل', 'Full backup'],
    'bk.conflict': ['هم‌نام — جایگزین می‌شود', 'name clash — will replace'],
    'bk.soRulesNote': ['قوانین «سوییچ خودکار» از فایل ZeroOmega هم منتقل می‌شوند (فقط قانون‌هایی که پروفایل موجود دارند).', 'Auto-switch rules from the ZeroOmega file are also migrated (only ones targeting existing profiles).'],
    'bk.previewTitle': ['پیش‌نمایش بازیابی', 'Import preview'],
    'bk.importMode': ['حالت بازیابی', 'Import mode'],
    'bk.merge': ['ادغام', 'Merge'],
    'bk.replace': ['جایگزینی کامل', 'Full replace'],
    'bk.modeDesc': ['ادغام: پروفایل‌های هم‌نام جایگزین و بقیه اضافه می‌شوند. جایگزینی: همه‌چیز با فایل جدید عوض می‌شود.', 'Merge: same-name profiles replace, others append. Replace: everything is swapped with the file.'],
    'bk.imported': ['بازیابی انجام شد', 'Import complete'],
    'bk.importedFrom': ['درون‌ریزی از', 'Imported from'],
    'bk.snapTitle': ['نسخه‌های پشتیبان خودکار', 'Automatic snapshots'],
    'bk.snapDesc': ['قبل از هر تغییر مهم (ورودی، حذف، بازنشانی و…) به‌صورت خودکار تا ۱۰ نسخه محلی نگه داشته می‌شود.', 'Up to 10 local snapshots are kept automatically before every major change (import, delete, reset…).'],
    'bk.autoSnap': ['خودکار', 'automatic'],
    'bk.restore': ['بازیابی', 'Restore'],
    'bk.restoreConfirm': ['وضعیت فعلی با این نسخه جایگزین شود؟', 'Replace current state with this snapshot?'],
    'bk.restored': ['نسخه بازیابی شد', 'Snapshot restored'],
    'bk.dlSnap': ['دانلود این نسخه', 'Download this snapshot'],
    'bk.noSnap': ['هنوز نسخه‌ای ذخیره نشده', 'No snapshots yet'],

    /* ---------- about ---------- */
    'about.madeBy': ['ساخته شده با ❤ توسط', 'Made with ❤ by'],
    'about.madeByName': ['100ri.ir', '100ri.ir'],
    'about.donate': ['حمایت از پروژه', 'Support the project'],
    'about.donateDesc': ['اگر ProxyFaMega برایتان مفید بود، می‌توانید با یک حمایت کوچک از ادامهٔ کار آن انرژی بدهید — از طریق درگاه دونیت 100ri.ir:', 'If ProxyFaMega is useful to you, a small donation keeps it going — via the 100ri.ir tip jar:'],
    'about.donateBtn': ['حمایت می‌کنم', 'Donate'],
    'about.features': ['چه چیزهایی دارد؟', 'What is inside?'],
    'about.f1': ['۱۰ پروفایل آماده برای Hiddify، v2rayN، NekoBox، Happ، Clash، Firefox، Tor، Psiphon و…', '10 ready profiles for Hiddify, v2rayN, NekoBox, Happ, Clash, Firefox, Tor, Psiphon…'],
    'about.f2': ['استثنای سراسری برای هر سایت (مستقیم یا پروفایل دیگر، حتی در حالت پروفایل ثابت) + سوییچ خودکار با قوانین دامنه/آدرس/Regex و پیش‌تنظیم «ایران مستقیم»', 'Per-site exceptions (direct or another profile — even in fixed-profile mode) + auto-switch with domain/URL/regex rules and the "Iran direct" preset'],
    'about.f3': ['۸ تم رنگی حرفه‌ای + حالت شب خودکار (تبعیت از تم مرورگر) + فونت وزیرمتن', '8 professional themes + auto dark mode (follows the browser theme) + Vazirmatn font'],
    'about.f4': ['بکاپ حرفه‌ای: رمزداری AES-256، اسنپ‌شات خودکار و درون‌ریزی ZeroOmega/SwitchyOmega', 'Pro backup: AES-256 encryption, auto snapshots, ZeroOmega/SwitchyOmega import'],
    'about.f5': ['ذخیره خودکار همه تغییرات + همگام‌سازی اختیاری بین دستگاه‌ها', 'Autosave for every change + optional cross-device sync'],
    'about.f6': ['میان‌بر صفحه‌کلید، منوی راست‌کلیک و تست سرعت اتصال', 'Keyboard shortcuts, right-click menu, connection test'],
    'about.f7': ['بدون هیچ جمع‌آوری داده — همه‌چیز فقط روی دستگاه شما', 'Zero data collection — everything stays on your device'],
    'about.f8': ['امنیت و ضدنشت: سپر WebRTC، کلید قطع اضطراری، DNS از راه دور و حالت «ایران مستقیم»', 'Security & anti-leak: WebRTC shield, kill switch, remote DNS and the Iran-direct mode'],
    'about.f9': ['به‌روزرسانی خودکار از گیت‌هاب (در هر اجرای مرورگر) و نمایش IP خروجی و موقعیت آن با یک کلیک', 'Auto-update checks from GitHub (on every browser start) plus one-click exit-IP and location display'],
    'about.f10': ['مرکز امنیت: نمرهٔ امنیت اتصال + تشخیص نشت (WebRTC، هم‌خوانی منطقه زمانی، مسیریابی خروج)', 'Security center: connection-security score + leak detection (WebRTC, timezone consistency, exit routing)'],
    'about.f11': ['نقاب منطقه زمانی: سایت‌ها منطقهٔ کشور IP خروجی را می‌بینند، نه منطقه واقعی شما', 'Timezone mask: sites see the exit IP country\u2019s timezone, not your real one'],
    'about.icons': ['آیکون‌ها', 'Icons'],
    'about.iconsDesc': ['آیکون‌های Font Awesome Free 6 (مجوز CC BY 4.0) به‌صورت آفلاین داخل افزونه قرار گرفته‌اند — © Fonticons, Inc. فونت فارسی وزیرمتن توسط راستی‌کردار.', 'Font Awesome Free 6 icons (CC BY 4.0) are bundled offline — © Fonticons, Inc. Persian font Vazirmatn by rastikerdar.'],
    'about.credits': ['سپاس و اعتبارها', 'Credits'],
    'about.creditsDesc': ['این پروژه با الهام از افزونه‌های بزرگ مدیریت پروکسی ساخته شده و قدردان زحمات جامعه متن‌باز فارسی است.', 'Inspired by the great proxy-manager extensions; grateful to the Persian open-source community.'],
    'about.privacy': ['حریم خصوصی', 'Privacy'],
    'about.privacyDesc': ['هیچ داده‌ای به هیچ سروری ارسال نمی‌شود. پروفایل‌ها و تنظیمات فقط در حافظه داخلی مرورگر (و در صورت فعال‌سازی، در حساب همگام‌ساز خودتان) ذخیره می‌شوند.', 'No data is ever sent to any server. Profiles and settings live only in your browser storage (and your own sync account if enabled).'],
    'about.license': ['مجوز', 'License'],
    'about.licenseDesc': ['منتشرشده با مجوز MIT — آزاد برای استفاده، تغییر و انتشار. کد منبع برای انتشار در گیت‌هاب آماده است.', 'Released under the MIT license — free to use, change and publish. Source is ready for GitHub.'],

    /* ---------- settings ---------- */
    'set.secGeneral': ['تنظیمات کلی (پروکسی‌فامگا)', 'General (ProxyFaMega)'],

  };

  function t(key, vars) {
    var e = MSG[key];
    var s = e ? (lang === 'fa' ? e[0] : e[1]) : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(String(vars[k]));
      });
    }
    return s;
  }

  return {
    t: t,
    setLang: function (l) {
      lang = (l === 'en') ? 'en' : 'fa';
      try { localStorage.setItem('pfm:lang', lang); } catch (e) { /* SW / file */ }
    },
    lang: function () { return lang; },
    /* inline bilingual helper: L('فارسی', 'English') */
    tLang: function (fa, en) { return lang === 'fa' ? fa : en; },
    fmtNum: function (n) {
      try { return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(n); }
      catch (e) { return String(n); }
    },
    fmtDate: function (ts) {
      try {
        return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
      } catch (e) { return new Date(ts).toLocaleString(); }
    },
    fmtBytes: function (b) {
      var kb = b / 1024;
      if (kb >= 1024) return i18n.fmtNum(Math.round(kb / 10.24) / 100) + ' MB';
      return i18n.fmtNum(Math.max(1, Math.round(kb))) + ' KB';
    },
    /* v2.0.0 backups may carry 100riVPN accounts — the module was removed in
       v2.1.0, so the data is acknowledged and skipped, never applied. */
    'bk.vpnIgnored': ['این فایل حاوی حساب‌های 100riVPN نسخهٔ قدیمی است — این نسخه ماژول VPN ندارد و آن داده‌ها نادیده گرفته می‌شود', 'This file carries 100riVPN accounts from an older version — this build has no VPN module, so that data is skipped'],
    'bk.vpnOnlyNote': ['این فایل فقط حساب‌های VPN را شامل می‌شود؛ چیز دیگری برای بازیابی ندارد.', 'This file contains VPN accounts only; there is nothing else to restore.'],

  };
})();

/* boot-time cached language (set by theme.js applyLangGlobal / boot.js) */
try {
  var cachedLang = localStorage.getItem('pfm:lang');
  if (cachedLang) i18n.setLang(cachedLang);
} catch (e) { /* service worker */ }
