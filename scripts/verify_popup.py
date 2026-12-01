#!/usr/bin/env python3
"""Verify the popup demo DOM renders all v2.5 pieces correctly."""
import asyncio
import pathlib
from playwright.async_api import async_playwright

SRC = pathlib.Path(__file__).resolve().parent.parent / "src"

async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        page = await browser.new_page(viewport={"width": 380, "height": 620})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        await page.goto((SRC / "popup" / "popup.html").as_uri())
        await page.wait_for_timeout(1500)

        async def txt(sel):
            try:
                return (await page.locator(sel).inner_text(timeout=1000)).strip()
            except Exception:
                return "<MISSING>"

        checks = {
            "hero name": await txt(".hero-name"),
            "power toggle": await page.locator("#powerTog").count() and ("checked" if await page.locator("#powerTog").is_checked() else "unchecked"),
            "status pill": await txt(".m-pill"),
            "geo pill": await txt("#geoPill .g-txt"),
            "geo copy btn": await page.locator("#geoCopy").count(),
            "sec score": await txt("#scRing .num"),
            "sec grade": await txt("#scGrade"),
            "sec checks": await page.locator(".sc-row").count(),
            "mode seg buttons": await page.locator("#modeSeg button").count(),
            "iran toggle": await page.locator("#iranRow .toggle input").count(),
            "site card host": await txt(".site-host"),
            "profile items": await page.locator(".pitem").count(),
            "donate href": await page.locator("#btnDonate").get_attribute("href"),
            "ver": await txt("#popVer"),
            "footer credit": await txt("#creditLink"),
        }
        for k, v in checks.items():
            print(f"{k:22s}: {v}")

        # fonts actually applied?
        font = await page.evaluate("getComputedStyle(document.body).fontFamily")
        print("body font           :", font)
        mono = await page.evaluate("getComputedStyle(document.querySelector('.hero-sub')).fontFamily")
        print("hero-sub font        :", mono)
        # Vazirmatn actually loaded?
        loaded = await page.evaluate("document.fonts.check('700 16px Vazirmatn')")
        print("Vazirmatn 700 loaded :", loaded)
        loaded4 = await page.evaluate("document.fonts.check('400 16px Vazirmatn')")
        print("Vazirmatn 400 loaded :", loaded4)

        # overflow check: does the last profile item exist and is plist scrollable?
        plist_info = await page.evaluate("""() => {
            const p = document.getElementById('plist');
            return { scrollHeight: p.scrollHeight, clientHeight: p.clientHeight, scrollable: p.scrollHeight > p.clientHeight };
        }""")
        print("plist               :", plist_info)

        # power OFF then ON round-trip (interactive test) — the toggle input
        # is visually hidden (custom switch), so drive it via JS click
        await page.locator("#powerTog").evaluate("el => el.click()")
        await page.wait_for_timeout(700)
        hero_cls = await page.locator("#heroCard").get_attribute("class")
        status = await txt(".m-pill")
        print("after power off     :", hero_cls, "|", status, flush=True)
        await page.locator("#powerTog").evaluate("el => el.click()")
        await page.wait_for_timeout(700)
        hero_cls = await page.locator("#heroCard").get_attribute("class")
        status = await txt(".m-pill")
        print("after power on      :", hero_cls, "|", status, flush=True)

        # geo pill click -> refresh (demo returns DE geo after 700ms)
        await page.locator("#geoPill").click()
        await page.wait_for_timeout(1200)
        print("geo after refresh   :", await txt("#geoPill .g-txt"))

        if errors:
            print("\nPAGE ERRORS:")
            for e in errors[:10]:
                print("  ", e[:200])
        else:
            print("\nno page errors")
        await browser.close()

asyncio.run(main())
