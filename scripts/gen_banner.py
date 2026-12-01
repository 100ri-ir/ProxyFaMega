#!/usr/bin/env python3
"""Render only the README hero banner (scripts/banner.html -> screenshots/banner.png).

Kept separate from gen_screenshots.py so the banner can be iterated on quickly."""
import asyncio
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "screenshots" / "banner.png"


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1280, "height": 640},
                                        device_scale_factor=2)
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        await page.goto((ROOT / "scripts" / "banner.html").as_uri())
        await page.wait_for_timeout(900)
        await page.set_viewport_size({"width": 1280, "height": 640})
        await page.wait_for_timeout(300)
        await page.screenshot(path=str(OUT), clip={"x": 0, "y": 0, "width": 1280, "height": 640})
        await browser.close()
        if errors:
            print("PAGE ERRORS:")
            for e in errors[:12]:
                print("  ", e[:220])
            raise SystemExit(1)
        print("wrote", OUT)


asyncio.run(main())
