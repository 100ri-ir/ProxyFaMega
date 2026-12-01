#!/usr/bin/env python3
"""Regenerate all README screenshots from the demo pages (v2.5 look):
popup is now 380px; the banner is a dedicated branded page (scripts/banner.html)."""
import asyncio
import os
import pathlib
import sys

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
SHOTS = ROOT / "screenshots"
SHOTS.mkdir(exist_ok=True)

LIGHT = {"theme": "aurora", "mode": "light"}
DARK = {"theme": "aurora", "mode": "dark"}


def opt_url(view, lang, mode):
    q = f"?lang={lang}&theme=aurora&mode={mode}&view={view}"
    return (SRC / "options" / "options.html").as_uri() + q


def pop_url(lang, mode):
    q = f"?lang={lang}&theme=aurora&mode={mode}"
    return (SRC / "popup" / "popup.html").as_uri() + q


async def shoot(page, url, path, width, height, clip_h=None, actions=None):
    await page.goto(url)
    await page.wait_for_timeout(650)
    if actions:
        await actions(page)
    await page.set_viewport_size({"width": width, "height": height})
    await page.wait_for_timeout(250)
    if clip_h:
        await page.screenshot(path=str(path), clip={"x": 0, "y": 0, "width": width, "height": min(clip_h, height)})
    else:
        await page.screenshot(path=str(path), full_page=True)
    print("wrote", path.name)


async def open_editor(page):
    await page.click(".add-card")
    await page.wait_for_timeout(450)


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1180, "height": 860}, device_scale_factor=2)
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        # --- options: FA views ---
        await shoot(page, opt_url("dashboard", "fa", "light"), SHOTS / "01-dashboard-fa-light.png", 1180, 860)
        await shoot(page, opt_url("dashboard", "fa", "dark"), SHOTS / "02-dashboard-fa-dark.png", 1180, 860)
        await shoot(page, opt_url("profiles", "fa", "light"), SHOTS / "03-profiles-fa-light.png", 1180, 900)
        await shoot(page, opt_url("profiles", "fa", "light"), SHOTS / "04-profile-editor-fa.png", 1180, 900, actions=open_editor)
        await shoot(page, opt_url("auto", "fa", "light"), SHOTS / "05-auto-switch-fa-light.png", 1180, 980)
        await shoot(page, opt_url("backup", "fa", "light"), SHOTS / "06-backup-fa-light.png", 1180, 980)
        await shoot(page, opt_url("settings", "fa", "light"), SHOTS / "07-settings-fa-light.png", 1180, 1400)
        await shoot(page, opt_url("settings", "en", "light"), SHOTS / "08-settings-en-light.png", 1180, 1400)
        await shoot(page, opt_url("profiles", "en", "light"), SHOTS / "12-profiles-en-light.png", 1180, 900)
        await shoot(page, opt_url("dashboard", "en", "light"), SHOTS / "13-dashboard-en-light.png", 1180, 860)
        await shoot(page, opt_url("auto", "en", "light"), SHOTS / "14-auto-switch-en-light.png", 1180, 980)
        await shoot(page, opt_url("backup", "en", "light"), SHOTS / "15-backup-en-light.png", 1180, 980)
        await shoot(page, opt_url("profiles", "en", "light"), SHOTS / "16-profile-editor-en.png", 1180, 900, actions=open_editor)

        # --- popup (380px, v2.5 redesign) ---
        await shoot(page, pop_url("fa", "light"), SHOTS / "09-popup-fa-light.png", 380, 640, clip_h=600)
        await shoot(page, pop_url("fa", "dark"), SHOTS / "10-popup-fa-dark.png", 380, 640, clip_h=600)

        async def switch_profile(page):
            await page.click(".pitem:nth-child(2)")
            await page.wait_for_timeout(500)

        await shoot(page, pop_url("fa", "light"), SHOTS / "11-popup-switched.png", 380, 640, clip_h=600, actions=switch_profile)
        await shoot(page, pop_url("en", "light"), SHOTS / "17-popup-en-light.png", 380, 640, clip_h=600)
        await shoot(page, pop_url("en", "light"), SHOTS / "18-popup-switched-en.png", 380, 640, clip_h=600, actions=switch_profile)
        await shoot(page, pop_url("en", "dark"), SHOTS / "19-popup-en-dark.png", 380, 640, clip_h=600)

        # --- banner: dedicated branded hero page ---
        await page.goto((ROOT / "scripts" / "banner.html").as_uri())
        await page.wait_for_timeout(700)
        await page.set_viewport_size({"width": 1280, "height": 640})
        await page.wait_for_timeout(250)
        await page.screenshot(path=str(SHOTS / "banner.png"),
                              clip={"x": 0, "y": 0, "width": 1280, "height": 640})
        print("wrote banner.png")

        if errors:
            print("\nPAGE ERRORS:")
            for e in errors[:12]:
                print("  ", e[:220])
        await browser.close()
        print("\ndone —", len(list(SHOTS.glob('*.png'))), "images in", SHOTS)


asyncio.run(main())
