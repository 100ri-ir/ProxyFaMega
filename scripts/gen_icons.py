#!/usr/bin/env python3
"""Generate ProxyFaMega app icons (v2.4): navy-blue squircle + white shield
with a bold route arrow cut through it — proxy = safe routing."""
from PIL import Image, ImageDraw, ImageFilter
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "assets", "icons")
os.makedirs(OUT, exist_ok=True)

HI = 4096          # supersampled master
S = 1024           # final master size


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
    # diagonal light sweep from top-left
    sweep = Image.new("L", (w, h), 0)
    sd = ImageDraw.Draw(sweep)
    sd.polygon([(-w * 0.2, -h * 0.2), (w * 0.7, -h * 0.2), (-w * 0.2, h * 0.85)], fill=42)
    sweep = sweep.filter(ImageFilter.GaussianBlur(w * 0.10))
    white = Image.new("RGB", (w, h), (255, 255, 255))
    img = Image.composite(white, img, sweep.point(lambda v: min(v, 26)))
    return img.convert("RGBA")


def bez(p0, p1, p2, p3, n):
    """Sample a cubic bezier."""
    pts = []
    for i in range(n + 1):
        t = i / n
        mt = 1 - t
        x = mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def shield_points(scale=1.0):
    """Heater-shield outline (smooth, rounded top corners), centered.
    All base coords live in a 1024-space; k scales them onto the canvas."""
    k = scale
    def P(x, y):
        return (x * k, y * k)
    pts = []
    r = 34  # top corner radius
    # top edge (slightly rounded corners)
    pts.append(P(240 + r, 202))
    pts.append(P(784 - r, 202))
    pts += bez(P(784 - r, 202), P(784, 202), P(784, 202 + r), P(784, 202 + r), 6)
    # right side down
    pts.append(P(784, 470))
    # right lower curve to the bottom tip
    pts += bez(P(784, 470), P(784, 694), P(598, 798), P(512, 842), 22)
    # mirrored left lower curve
    pts += bez(P(512, 842), P(426, 798), P(240, 694), P(240, 470), 22)
    # left side up + rounded corner
    pts += bez(P(240, 202 + r), P(240, 202 + r), P(240, 202), P(240 + r, 202), 6)
    return pts


def arrow_points(scale=1.0):
    """Bold forward-route arrow, fully inside the shield."""
    k = scale
    def P(x, y):
        return (x * k, y * k)
    bar_top, bar_bot = 348, 512
    pts = [
        P(258, bar_top), P(596, bar_top),          # bar top
        P(596, 272), P(736, 430), P(596, 588),     # arrow head
        P(596, bar_bot), P(258, bar_bot),          # bar bottom
    ]
    return pts


def make_master():
    bg = gradient_bg(HI, HI).convert("RGBA")

    sh = shield_points(HI / 1024.0)
    ar = arrow_points(HI / 1024.0)

    # soft drop shadow under the shield (offset down-right)
    shimg = Image.new("L", (HI, HI), 0)
    ImageDraw.Draw(shimg).polygon(sh, fill=255)
    shimg = shimg.filter(ImageFilter.GaussianBlur(HI * 0.012))
    alpha = shimg.point(lambda v: int(v * 0.30))
    dark = Image.new("RGBA", (HI, HI), (6, 10, 28, 255))
    shadow = Image.composite(dark, Image.new("RGBA", (HI, HI), (0, 0, 0, 0)), alpha)
    shifted = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    shifted.paste(shadow, (int(HI * 0.006), int(HI * 0.016)))
    bg = Image.alpha_composite(bg, shifted)

    # white shield
    base = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    d = ImageDraw.Draw(base)
    d.polygon(sh, fill=(255, 255, 255, 255))

    # subtle vertical shading on the shield (top slightly brighter)
    grad = Image.new("L", (HI, HI), 0)
    gd = ImageDraw.Draw(grad)
    for y in range(int(HI * 0.2), int(HI * 0.85), 8):
        t = (y - HI * 0.2) / (HI * 0.65)
        gd.line([(0, y), (HI, y)], fill=int(14 * t))
    shade = Image.new("RGBA", (HI, HI), (14, 30, 74, 255))
    mask = Image.new("L", (HI, HI), 0)
    ImageDraw.Draw(mask).polygon(sh, fill=255)
    shgrad = Image.composite(shade, Image.new("RGBA", (HI, HI), (0, 0, 0, 0)), grad)
    base = Image.alpha_composite(base, shgrad)

    # arrow cutout: paste the background gradient through the arrow mask
    amask = Image.new("L", (HI, HI), 0)
    ImageDraw.Draw(amask).polygon(ar, fill=255)
    amask = amask.filter(ImageFilter.GaussianBlur(2))  # hair-soft edge
    cut = Image.composite(bg, Image.new("RGBA", (HI, HI), (0, 0, 0, 0)), amask)
    base = Image.alpha_composite(base, cut)

    out = Image.alpha_composite(bg, base)

    # squircle mask (iOS ~22.5% radius)
    mask = Image.new("L", (HI, HI), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, HI - 1, HI - 1], radius=int(HI * 0.225), fill=255)
    final = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    final.paste(out, (0, 0), mask)
    return final.resize((S, S), Image.LANCZOS)


def main():
    master = make_master()
    for size in (16, 32, 48, 64, 128, 256, 512):
        img = master.resize((size, size), Image.LANCZOS)
        path = os.path.join(OUT, f"icon{size}.png")
        img.save(path, "PNG")
        print(f"wrote {path} ({size}x{size})")
    # small-size preview sheet for visual check
    sheet = Image.new("RGBA", (size_sheet := 200, 90), (0, 0, 0, 0))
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
