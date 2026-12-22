#!/usr/bin/env python3
"""Generate TAJ LABS branding assets: original FR-inspired geometric monogram.
The mark is an abstract construction: a vertical stem, two horizontal bars
(the F) and a diagonal leg sweeping from a rounded bowl (the R), drawn as
thick rounded strokes inside a soft gradient squircle. No letters in a circle.
"""
from PIL import Image, ImageDraw
import math, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "assets")
os.makedirs(ROOT, exist_ok=True)
S = 1024

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradient(size, c1=(100, 139, 255), c2=(128, 88, 239)):
    img = Image.new("RGB", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(0, size, 4):
            t = (x + y) / (2 * size)
            col = lerp(c1, c2, t)
            for dx in range(4):
                if x + dx < size: px[x + dx, y] = col
    return img

def waves(img, alpha=70):
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    w, h = img.size
    for i, (amp, base, col) in enumerate([(90, .72, (255,255,255)), (120, .84, (233,231,255)), (70, .60, (180,220,255))]):
        pts = [(x, h*base + amp*math.sin(x/w*math.pi*1.6 + i*1.3)) for x in range(0, w+16, 16)]
        d.polygon(pts + [(w, h), (0, h)], fill=col + (alpha,))
    return Image.alpha_composite(img.convert("RGBA"), ov)

def mark(draw, cx, cy, scale, color, width=None):
    """FR monogram strokes centred at cx,cy. scale = half-height in px."""
    w = width or int(scale * 0.30)
    x0, y0, y1 = cx - scale*0.62, cy - scale, cy + scale
    # stem
    draw.line([(x0, y0), (x0, y1)], fill=color, width=w)
    draw.ellipse([x0-w/2, y0-w/2, x0+w/2, y0+w/2], fill=color)
    draw.ellipse([x0-w/2, y1-w/2, x0+w/2, y1+w/2], fill=color)
    # top bar (F) flowing into R bowl
    x2 = cx + scale*0.72
    draw.line([(x0, y0), (x2 - scale*0.34, y0)], fill=color, width=w)
    draw.arc([cx - scale*0.05, y0, x2, cy + scale*0.08], start=-90, end=95, fill=color, width=w)
    # middle bar (F)
    draw.line([(x0, cy - scale*0.08), (cx + scale*0.28, cy - scale*0.08)], fill=color, width=w)
    draw.ellipse([cx+scale*0.28-w/2, cy-scale*0.08-w/2, cx+scale*0.28+w/2, cy-scale*0.08+w/2], fill=color)
    # diagonal R leg
    lx, ly = cx + scale*0.18, cy + scale*0.02
    ex, ey = cx + scale*0.78, y1
    draw.line([(lx, ly), (ex, ey)], fill=color, width=w)
    draw.ellipse([ex-w/2, ey-w/2, ex+w/2, ey+w/2], fill=color)

def squircle_mask(size, radius_ratio=0.24):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size-1, size-1], radius=int(size*radius_ratio), fill=255)
    return m

# App icon: gradient squircle + white mark, on light background
icon = Image.new("RGBA", (S, S), (247, 248, 250, 255))
tile = waves(gradient(S))
tile.putalpha(squircle_mask(S))
icon.alpha_composite(tile)
mark(ImageDraw.Draw(icon), S/2, S/2, S*0.27, (255, 255, 255, 255))
icon.convert("RGB").save(f"{ROOT}/icon.png")

# Adaptive foreground: transparent, mark in safe zone on gradient disc
fg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
disc = waves(gradient(S)); disc.putalpha(squircle_mask(S))
disc = disc.resize((int(S*0.72), int(S*0.72)))
fg.alpha_composite(disc, (int(S*0.14), int(S*0.14)))
mark(ImageDraw.Draw(fg), S/2, S/2, S*0.20, (255, 255, 255, 255))
fg.save(f"{ROOT}/android-icon-foreground.png")

# Adaptive background: soft lavender/icy waves
bg = waves(Image.new("RGB", (S, S), (233, 231, 255)), alpha=110)
bg.convert("RGB").save(f"{ROOT}/android-icon-background.png")

# Monochrome: white mark silhouette, transparent
mono = Image.new("RGBA", (S, S), (0, 0, 0, 0))
mark(ImageDraw.Draw(mono), S/2, S/2, S*0.26, (255, 255, 255, 255))
mono.save(f"{ROOT}/android-icon-monochrome.png")

# Splash icon: gradient tile mark, transparent surround
splash = Image.new("RGBA", (S, S), (0, 0, 0, 0))
tile2 = waves(gradient(S)); tile2.putalpha(squircle_mask(S))
tile2 = tile2.resize((int(S*0.62), int(S*0.62)))
splash.alpha_composite(tile2, (int(S*0.19), int(S*0.19)))
mark(ImageDraw.Draw(splash), S/2, S/2, S*0.17, (255, 255, 255, 255))
splash.save(f"{ROOT}/splash-icon.png")

# Logo variants
for name, col in [("logo-light.png", (23, 25, 29, 255)), ("logo-dark.png", (255, 255, 255, 255)), ("logo-gradient.png", None)]:
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    if col: mark(ImageDraw.Draw(img), S/2, S/2, S*0.32, col)
    else:
        g = gradient(S); m = Image.new("L", (S, S), 0)
        mark(ImageDraw.Draw(m), S/2, S/2, S*0.32, 255)
        img.paste(g, (0, 0), m)
    img.save(f"{ROOT}/{name}")

icon.resize((64, 64)).convert("RGB").save(f"{ROOT}/favicon.png")
print("assets written to", os.path.abspath(ROOT))
