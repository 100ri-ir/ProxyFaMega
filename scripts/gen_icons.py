#!/usr/bin/env python3
"""Generate ProxyFaMega app icons (v2.5): navy-blue gradient squircle + the
Font Awesome 'arrows-split-up-and-left' glyph in white — the universal
split-tunneling symbol (traffic splitting: direct + proxied).

Glyph: Font Awesome Free 6.7.2 'arrows-split-up-and-left' (CC BY 4.0),
path parsed from scripts/fa-arrows-split.svg and drawn with PIL.
"""
from PIL import Image, ImageDraw, ImageFilter
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "src", "assets", "icons")
os.makedirs(OUT, exist_ok=True)

HI = 4096          # supersampled master
S = 1024           # final master size

# Font Awesome Free 6 'arrows-split-up-and-left' path (viewBox 0 0 512 512)
FA_D = ("M246.6 150.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l96-96c12.5-12.5 32.8-12.5 45.3 0"
        "l96 96c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L352 109.3 352 384c0 35.3 28.7 64 64 64l64 0"
        "c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c-70.7 0-128-57.3-128-128c0-35.3-28.7-64-64-64l-114.7 0 "
        "41.4 41.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0l-96-96c-12.5-12.5-12.5-32.8 0-45.3l96-96"
        "c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3L109.3 256 224 256c23.3 0 45.2 6.2 64 17.1l0-163.9-41.4 41.4z")


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient_bg(w, h):
    """Vertical steel gradient: deep navy -> royal blue -> sky, with a soft
    diagonal light sweep (professional, no candy colors)."""
    top, mid, bot = (13, 27, 62), (37, 99, 235), (56, 152, 235)
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        t = y / max(h - 1, 1)
        c = lerp(top, mid, t * 2) if t < 0.5 else lerp(mid, bot, (t - 0.5) * 2)
        for x in range(w):
            px[x, y] = c
    sweep = Image.new("L", (w, h), 0)
    sd = ImageDraw.Draw(sweep)
    sd.polygon([(-w * 0.2, -h * 0.2), (w * 0.7, -h * 0.2), (-w * 0.2, h * 0.85)], fill=42)
    sweep = sweep.filter(ImageFilter.GaussianBlur(w * 0.10))
    white = Image.new("RGB", (w, h), (255, 255, 255))
    img = Image.composite(white, img, sweep.point(lambda v: min(v, 26)))
    return img.convert("RGBA")


# ------------------------- tiny SVG path parser -------------------------
TOKEN = re.compile(r"([MmLlHhVvCcSsQqTtAaZz])|(-?\d*\.?\d+(?:e[-+]?\d+)?)", re.IGNORECASE)


def parse_path(d):
    """Return a list of subpaths, each a list of (x, y) points (flattened)."""
    tokens = [t for t in TOKEN.findall(d) for t in t if t]
    cmds = []
    for t in tokens:
        if re.match(r"[A-Za-z]", t):
            cmds.append((t, []))
        else:
            if not cmds:
                raise ValueError("path must start with a command")
            cmds[-1][1].append(float(t))

    subs = []
    cur = []
    x = y = 0.0
    sx = sy = 0.0
    prev_c2 = None  # previous cubic second control (for S/s reflection)

    def num_iter(vals):
        i = 0
        while i < len(vals):
            yield vals[i:i + 2]
            i += 2

    for cmd, vals in cmds:
        c = cmd.upper()
        rel = cmd.islower()
        it = iter(vals)
        if c == "M":
            first = True
            for nx, ny in num_iter(vals):
                if first:
                    x, y = (x + nx, y + ny) if rel else (nx, ny)
                    if cur:
                        subs.append(cur)
                    cur = [(x, y)]
                    sx, sy = x, y
                    first = False
                    prev_c2 = None
                else:
                    x, y = (x + nx, y + ny) if rel else (nx, ny)
                    cur.append((x, y))
        elif c == "L":
            for nx, ny in num_iter(vals):
                x, y = (x + nx, y + ny) if rel else (nx, ny)
                cur.append((x, y))
            prev_c2 = None
        elif c == "H":
            for v in vals:
                x = x + v if rel else v
                cur.append((x, y))
            prev_c2 = None
        elif c == "V":
            for v in vals:
                y = y + v if rel else v
                cur.append((x, y))
            prev_c2 = None
        elif c == "C":
            for c1x, c1y, c2x, c2y, ex, ey in (vals[i:i + 6] for i in range(0, len(vals), 6)):
                if rel:
                    c1x, c1y, c2x, c2y, ex, ey = c1x + x, c1y + y, c2x + x, c2y + y, ex + x, ey + y
                cur.extend(cubic((x, y), (c1x, c1y), (c2x, c2y), (ex, ey), 24))
                x, y = ex, ey
                prev_c2 = (c2x, c2y)
        elif c == "S":
            for c2x, c2y, ex, ey in (vals[i:i + 4] for i in range(0, len(vals), 4)):
                if rel:
                    c2x, c2y, ex, ey = c2x + x, c2y + y, ex + x, ey + y
                c1 = (2 * x - prev_c2[0], 2 * y - prev_c2[1]) if prev_c2 else (x, y)
                cur.extend(cubic((x, y), c1, (c2x, c2y), (ex, ey), 24))
                x, y = ex, ey
                prev_c2 = (c2x, c2y)
        elif c == "Q":
            for cx, cy, ex, ey in (vals[i:i + 4] for i in range(0, len(vals), 4)):
                if rel:
                    cx, cy, ex, ey = cx + x, cy + y, ex + x, ey + y
                cur.extend(quadratic((x, y), (cx, cy), (ex, ey), 24))
                x, y = ex, ey
                prev_c2 = None
        elif c == "T":
            for ex, ey in num_iter(vals):
                if rel:
                    ex, ey = ex + x, ey + y
                # control reflection for T is quad; approximate with line-spline
                cur.append((ex, ey))
                x, y = ex, ey
                prev_c2 = None
        elif c == "Z":
            if cur:
                subs.append(cur)
            cur = [(sx, sy)] if subs and subs[-1] else []
            x, y = sx, sy
            prev_c2 = None
    if cur:
        subs.append(cur)
    return subs


def cubic(p0, p1, p2, p3, n):
    pts = []
    for i in range(1, n + 1):
        t = i / n
        mt = 1 - t
        x = mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def quadratic(p0, p1, p2, n):
    pts = []
    for i in range(1, n + 1):
        t = i / n
        mt = 1 - t
        x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0]
        y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]
        pts.append((x, y))
    return pts


def fa_glyph_subpaths():
    """FA glyph subpaths centered in a 512-box, scaled onto the HI canvas."""
    subs = parse_path(FA_D)
    # bbox of the glyph in its 512 space
    xs = [p[0] for s in subs for p in s]
    ys = [p[1] for s in subs for p in s]
    minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
    gw, gh = maxx - minx, maxy - miny

    # glyph target size on the canvas: 62% of the squircle
    target = HI * 0.62
    k = min(target / gw, target / gh)
    cx, cy = HI / 2, HI / 2
    gx, gy = minx + gw / 2, miny + gh / 2

    out = []
    for s in subs:
        out.append([((px - gx) * k + cx, (py - gy) * k + cy) for px, py in s])
    return out


def make_master():
    bg = gradient_bg(HI, HI).convert("RGBA")

    glyph = fa_glyph_subpaths()

    # soft drop shadow under the glyph (offset down)
    gimg = Image.new("L", (HI, HI), 0)
    gd = ImageDraw.Draw(gimg)
    for s in glyph:
        if len(s) >= 3:
            gd.polygon(s, fill=255)
    shadow_alpha = gimg.filter(ImageFilter.GaussianBlur(HI * 0.008)).point(lambda v: int(v * 0.30))
    dark = Image.new("RGBA", (HI, HI), (6, 10, 28, 255))
    shadow = Image.composite(dark, Image.new("RGBA", (HI, HI), (0, 0, 0, 0)), shadow_alpha)
    shifted = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    shifted.paste(shadow, (0, int(HI * 0.012)))
    bg = Image.alpha_composite(bg, shifted)

    # crisp white glyph on top
    d = ImageDraw.Draw(bg)
    for s in glyph:
        if len(s) >= 3:
            d.polygon(s, fill=(255, 255, 255, 255))

    # squircle mask (iOS ~22.5% radius)
    mask = Image.new("L", (HI, HI), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, HI - 1, HI - 1], radius=int(HI * 0.225), fill=255)
    final = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    final.paste(bg, (0, 0), mask)
    return final.resize((S, S), Image.LANCZOS)


def coverage(img, size):
    """fraction of non-transparent pixels (sanity check that the glyph drew)"""
    small = img.resize((size, size))
    px = small.load()
    n = 0
    for y in range(size):
        for x in range(size):
            if px[x, y][3] > 40:
                n += 1
    return n / (size * size)


def main():
    master = make_master()
    for size in (16, 32, 48, 64, 128, 256, 512):
        img = master.resize((size, size), Image.LANCZOS)
        path = os.path.join(OUT, f"icon{size}.png")
        img.save(path, "PNG")
        print(f"wrote {path} ({size}x{size}, coverage {coverage(master, size) * 100:.1f}%)")
    # small-size preview sheet for visual check
    sheet = Image.new("RGBA", (200, 90), (0, 0, 0, 0))
    x = 4
    for size in (16, 32, 48, 64):
        cell = Image.new("RGBA", (64, 64), (240, 240, 245, 255))
        cell.paste(master.resize((size, size), Image.LANCZOS), ((64 - size) // 2, (64 - size) // 2), master.resize((size, size), Image.LANCZOS))
        sheet.paste(cell, (x, 8))
        x += 70
    sheet.save("/tmp/icon_sheet.png")
    print("preview sheet: /tmp/icon_sheet.png")
    print("done")


if __name__ == "__main__":
    main()
