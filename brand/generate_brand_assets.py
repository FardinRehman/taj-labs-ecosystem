#!/usr/bin/env python3
"""Generate every TAJ LABS brand asset from the official logo.

Source of truth: brand/taj-labs-logo.jpg (supplied by Fardin, 2026-12-23) —
blue TL monogram + Taj dome silhouette + orbit swoosh, "TAJ LABS",
"BUILD - EXPLORE - INNOVATE", white background, square.

Derives: mark-only crop, full lockup, app icons, favicons, splash,
adaptive-icon layers, Android mipmap/drawable densities, OG image and
composed brand panels (gradient + logo + feature words) that replace the
old concept-film screenshots everywhere. Also regenerates the web base64
fallbacks (apps/web/src/assets/fallbacks.ts).

Run: python3 brand/generate_brand_assets.py
"""
import base64
import io
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "brand", "taj-labs-logo.jpg")
WEB_IMG = os.path.join(ROOT, "apps", "web", "public", "images")
MOB_ASSETS = os.path.join(ROOT, "apps", "mobile", "assets")
ANDROID_RES = os.path.join(
    ROOT, "apps", "mobile", "android", "app", "src", "main", "res")

NAVY = (7, 43, 99)
BLUE = (11, 94, 215)       # #0B5ED7
SKY = (18, 150, 232)       # #1296E8
ICE = (220, 235, 255)
INK = (23, 32, 54)
MUTED = (92, 108, 138)

FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"


def font(size, bold=True):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


# ---------------------------------------------------------------- logo crops
def strong_bbox(img, y_max):
    """Bounding box of clearly non-white pixels above y_max."""
    import numpy as np
    a = np.asarray(img)[:y_max]
    mask = a.min(axis=2) < 210
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def square_crop(img, bbox, pad_ratio=0.04):
    """Crop exactly the bbox, then pad to square with white (never expand
    the crop into neighbouring artwork such as the wordmark)."""
    x0, y0, x1, y1 = bbox
    crop = img.crop((x0, y0, x1 + 1, y1 + 1))
    side = max(crop.width, crop.height)
    pad = int(side * pad_ratio)
    out = Image.new("RGB", (side + pad * 2, side + pad * 2), (255, 255, 255))
    out.paste(crop, ((out.width - crop.width) // 2,
                     (out.height - crop.height) // 2))
    return out


def white_to_alpha(img):
    """White background -> transparency (alpha from distance to white)."""
    import numpy as np
    a = np.asarray(img.convert("RGB")).astype(np.int16)
    alpha = np.clip((255 - a.min(axis=2) - 6) * 2.4, 0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), "RGBA")


def silhouette(img_rgba, color=NAVY):
    out = Image.new("RGBA", img_rgba.size, color + (0,))
    alpha = img_rgba.split()[3].point(lambda a: 255 if a > 90 else 0)
    out.putalpha(alpha)
    return out


# ---------------------------------------------------------------- backgrounds
def gradient(w, h, c1, c2, c3=None):
    import numpy as np
    xs = np.linspace(0, 0.55, w)[None, :]
    ys = np.linspace(0, 0.45, h)[:, None]
    t = xs + ys
    stops = [(0.0, c1), (0.55, c2), (1.0, c3)] if c3 else [(0.0, c1), (1.0, c2)]
    out = np.zeros((h, w, 3), dtype=np.uint8)
    for ch in range(3):
        out[:, :, ch] = np.interp(
            t, [s[0] for s in stops], [s[1][ch] for s in stops]).astype(np.uint8)
    return Image.fromarray(out, "RGB")


def glow(img, cx, cy, radius, color, strength=90):
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius],
              fill=color + (strength,))
    ov = ov.filter(ImageFilter.GaussianBlur(radius * 0.55))
    return Image.alpha_composite(img.convert("RGBA"), ov)


def rings(img, cx, cy, radii, color=(255, 255, 255), alpha=70, width=3):
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for r in radii:
        d.ellipse([cx - r, cy - r * 0.72, cx + r, cy + r * 0.72],
                  outline=color + (alpha,), width=width)
    return Image.alpha_composite(img.convert("RGBA"), ov)


def paste_center(base, overlay, cx, cy):
    base.alpha_composite(overlay, (int(cx - overlay.width / 2),
                                   int(cy - overlay.height / 2)))
    return base


def rounded_card(img, box, radius, fill=(255, 255, 255, 235)):
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([box[0], box[1] + 18, box[2], box[3] + 18],
                         radius=radius, fill=(11, 60, 140, 70))
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    img = Image.alpha_composite(img.convert("RGBA"), shadow)
    d.rounded_rectangle(box, radius=radius, fill=fill)
    return Image.alpha_composite(img, ov)


def wrap(draw, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for word in words:
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def draw_centered(draw, cx, y, text, fnt, fill, tracking=0):
    if tracking:
        widths = [draw.textlength(ch, font=fnt) for ch in text]
        total = sum(widths) + tracking * (len(text) - 1)
        x = cx - total / 2
        for ch, wd in zip(text, widths):
            draw.text((x, y), ch, font=fnt, fill=fill)
            x += wd + tracking
        return total
    w = draw.textlength(text, font=fnt)
    draw.text((cx - w / 2, y), text, font=fnt, fill=fill)
    return w


def chips(img, cx, y, labels, fnt_size=34):
    d = ImageDraw.Draw(img)
    fnt = font(fnt_size)
    pad_x, gap, height = 30, 18, 64
    widths = [d.textlength(t, font=fnt) + pad_x * 2 for t in labels]
    total = sum(widths) + gap * (len(labels) - 1)
    x = cx - total / 2
    for label, w in zip(labels, widths):
        d.rounded_rectangle([x, y, x + w, y + height], radius=height // 2,
                            fill=(255, 255, 255, 225))
        tw = d.textlength(label, font=fnt)
        d.text((x + (w - tw) / 2, y + (height - fnt_size) / 2 - 4),
               label, font=fnt, fill=BLUE)
        x += w + gap
    return img


# ---------------------------------------------------------------- panels
def portrait_panel(mark, title, subtitle, chip_labels, c1, c2, c3):
    w, h = 900, 1600
    img = gradient(w, h, c1, c2, c3)
    img = glow(img, w * 0.85, h * 0.08, 340, (140, 205, 255), 110)
    img = glow(img, w * 0.1, h * 0.92, 380, (90, 160, 255), 90)
    img = rings(img, w / 2, 560, [330, 420, 510], alpha=55, width=3)
    img = rounded_card(img, [110, 190, w - 110, 880], 72)
    m = mark.resize((560, 560), Image.LANCZOS)
    img = paste_center(img, m, w / 2, 535)
    d = ImageDraw.Draw(img)
    draw_centered(d, w / 2, 955, title, font(92), (255, 255, 255))
    y = 1085
    for line in wrap(d, subtitle, font(42, bold=False), 700):
        draw_centered(d, w / 2, y, line, font(42, bold=False), (226, 240, 255))
        y += 58
    img = chips(img, w / 2, y + 36, chip_labels)
    d = ImageDraw.Draw(img)
    draw_centered(d, w / 2, h - 190, "TAJ LABS", font(52), (255, 255, 255),
                  tracking=14)
    draw_centered(d, w / 2, h - 112, "BUILD  •  EXPLORE  •  INNOVATE",
                  font(30, bold=False), (205, 228, 255), tracking=6)
    return img.convert("RGB")


def landscape_panel(mark, lockup, title, subtitle, chip_labels, c1, c2, c3,
                    use_lockup=False):
    w, h = 1200, 800
    img = gradient(w, h, c1, c2, c3)
    img = glow(img, w * 0.92, h * 0.05, 320, (140, 205, 255), 110)
    img = glow(img, w * 0.05, h * 1.0, 340, (90, 160, 255), 90)
    img = rings(img, 905, 400, [250, 330, 410], alpha=55, width=3)
    img = rounded_card(img, [640, 105, 1130, 695], 64)
    art = (lockup if use_lockup else mark).resize((440, 440), Image.LANCZOS)
    img = paste_center(img, art, 885, 400)
    d = ImageDraw.Draw(img)
    y = 150
    for line in wrap(d, title, font(76), 500):
        d.text((80, y), line, font=font(76), fill=(255, 255, 255))
        y += 92
    y += 14
    for line in wrap(d, subtitle, font(38, bold=False), 490):
        d.text((80, y), line, font=font(38, bold=False), fill=(226, 240, 255))
        y += 52
    img = chips(img, 80 + 250, y + 34, chip_labels, fnt_size=30)
    d = ImageDraw.Draw(img)
    d.text((80, h - 108), "TAJ LABS", font=font(40), fill=(255, 255, 255))
    d.text((80, h - 56), "BUILD  •  EXPLORE  •  INNOVATE",
           font=font(24, bold=False), fill=(205, 228, 255))
    return img.convert("RGB")


def og_image(lockup):
    w, h = 1200, 630
    img = gradient(w, h, (247, 251, 255), (219, 236, 255), (191, 220, 255))
    img = glow(img, w * 0.9, 0, 300, (150, 205, 255), 120)
    img = glow(img, 0, h, 300, (170, 200, 255), 100)
    img = rings(img, 330, 315, [250, 330], color=SKY, alpha=60, width=3)
    img = rounded_card(img, [70, 55, 590, 575], 56)
    art = lockup.resize((470, 470), Image.LANCZOS)
    img = paste_center(img, art, 330, 315)
    d = ImageDraw.Draw(img)
    d.text((660, 150), "Your Projects.", font=font(64), fill=INK)
    d.text((660, 228), "One Ecosystem.", font=font(64), fill=BLUE)
    y = 330
    for line in wrap(d, "Discover, explore, download and follow "
                        "Fardin Rehman's software projects.",
                     font(32, bold=False), 470):
        d.text((660, y), line, font=font(32, bold=False), fill=MUTED)
        y += 44
    img = chips(img, 660 + 235, y + 26, ["Android", "Website", "Admin"],
                fnt_size=26)
    return img.convert("RGB")


def icon_image(mark, size=1024, mark_ratio=0.84):
    img = gradient(size, size, (255, 255, 255), (227, 240, 255), (205, 229, 255))
    img = glow(img, size * 0.85, size * 0.1, size * 0.36, (160, 212, 255), 100)
    img = rings(img, size / 2, size / 2, [size * 0.42, size * 0.5],
                color=SKY, alpha=45, width=max(2, size // 256))
    m = mark.resize((int(size * mark_ratio),) * 2, Image.LANCZOS)
    img = paste_center(img, m, size / 2, size / 2)
    return img.convert("RGB")


def save(img, path, **kw):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True, **kw)
    print(f"{os.path.relpath(path, ROOT)}  {img.size[0]}x{img.size[1]}  "
          f"{os.path.getsize(path) // 1024} KB")


def main():
    src = Image.open(SRC).convert("RGB")
    # Mark = TL + dome + swoosh (above the wordmark); lockup = whole logo.
    mark_box = strong_bbox(src, int(src.height * 0.66))
    lockup_box = strong_bbox(src, int(src.height * 0.86))
    print("mark bbox", mark_box, "lockup bbox", lockup_box)
    mark_white = square_crop(src, mark_box, 0.03)
    lockup_white = square_crop(src, lockup_box, 0.03)
    mark = white_to_alpha(mark_white)          # transparent mark
    lockup = white_to_alpha(lockup_white)      # transparent full lockup

    # Canonical brand derivatives
    save(mark_white.resize((1024, 1024), Image.LANCZOS),
         os.path.join(ROOT, "brand", "taj-labs-mark.png"))
    save(lockup_white.resize((1024, 1024), Image.LANCZOS),
         os.path.join(ROOT, "brand", "taj-labs-lockup.png"))
    save(mark.resize((1024, 1024), Image.LANCZOS),
         os.path.join(ROOT, "brand", "taj-labs-mark-transparent.png"))

    icon = icon_image(mark, 1024)
    # Adaptive layers: foreground inside the safe zone, gradient background,
    # single-colour silhouette for monochrome.
    foreground = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    foreground = paste_center(
        foreground, mark.resize((620, 620), Image.LANCZOS), 512, 512)
    background = gradient(1024, 1024, (255, 255, 255), (227, 240, 255),
                          (205, 229, 255)).convert("RGBA")
    background = glow(background, 870, 100, 370, (160, 212, 255), 100)
    monochrome = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    monochrome = paste_center(
        monochrome,
        silhouette(mark.resize((620, 620), Image.LANCZOS)), 512, 512)
    splash = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    splash = paste_center(splash, lockup.resize((880, 880), Image.LANCZOS),
                          512, 512)

    # ---- web public images
    save(mark.resize((384, 384), Image.LANCZOS),
         os.path.join(WEB_IMG, "logo.png"))
    save(lockup.resize((768, 768), Image.LANCZOS),
         os.path.join(WEB_IMG, "logo-full.png"))
    save(icon.resize((512, 512), Image.LANCZOS),
         os.path.join(WEB_IMG, "app-icon.png"))
    save(icon_image(mark, 256, 0.92).resize((64, 64), Image.LANCZOS),
         os.path.join(WEB_IMG, "favicon.png"))
    save(splash.resize((512, 512), Image.LANCZOS),
         os.path.join(WEB_IMG, "splash-icon.png"))
    save(og_image(lockup), os.path.join(WEB_IMG, "og.jpg"), quality=88)

    deep = ((8, 62, 150), BLUE, SKY)
    bright = ((11, 94, 215), (18, 130, 232), (56, 170, 245))
    navy = ((5, 38, 96), (8, 70, 168), BLUE)
    portraits = {
        "brand-home.jpg": ("Home", "Your projects, one ecosystem — "
                           "discover what is published.",
                           ["Discover", "Featured"], bright),
        "brand-explore.jpg": ("Explore", "Browse published projects by "
                              "category and technology.",
                              ["Categories", "Search"], deep),
        "brand-project.jpg": ("Project", "Screenshots, features, releases "
                              "and downloads in one place.",
                              ["Releases", "Downloads"], navy),
        "brand-downloads.jpg": ("Downloads", "Direct Android builds with "
                                "clear version and install steps.",
                                ["Android", "APK"], bright),
        "brand-favorites.jpg": ("Favorites", "Save the projects you follow "
                                "into favorites and collections.",
                                ["Favorites", "Collections"], deep),
        "brand-profile.jpg": ("Profile", "Preferences, feedback and "
                              "everything about TAJ LABS.",
                              ["Settings", "Feedback"], navy),
    }
    for name, (title, sub, chip_labels, cols) in portraits.items():
        save(portrait_panel(mark, title, sub, chip_labels, *cols),
             os.path.join(WEB_IMG, name), quality=86)
    # Splash / welcome panel uses the full lockup.
    splash_panel = gradient(900, 1600, (250, 252, 255), (224, 239, 255),
                            (198, 225, 255))
    splash_panel = glow(splash_panel, 760, 120, 340, (150, 205, 255), 110)
    splash_panel = rings(splash_panel, 450, 700, [360, 460], color=SKY,
                         alpha=55, width=3)
    splash_panel = rounded_card(splash_panel, [80, 300, 820, 1040], 72)
    splash_panel = paste_center(
        splash_panel, lockup.resize((660, 660), Image.LANCZOS), 450, 670)
    d = ImageDraw.Draw(splash_panel)
    draw_centered(d, 450, 1150, "Your Projects.", font(72), INK)
    draw_centered(d, 450, 1245, "One Ecosystem.", font(72), BLUE)
    draw_centered(d, 450, 1400, "BUILD  •  EXPLORE  •  INNOVATE",
                  font(32, bold=False), MUTED, tracking=5)
    save(splash_panel.convert("RGB"),
         os.path.join(WEB_IMG, "brand-splash.jpg"), quality=88)

    landscapes = {
        "brand-ecosystem.jpg": ("One ecosystem", "Android app, website and "
                                "Admin Control Center sharing one content "
                                "model.", ["App", "Web", "Admin"], bright, True),
        "brand-admin.jpg": ("Admin Control Center", "Manage projects, "
                            "releases, media and announcements in one "
                            "dashboard.", ["Manage once"], deep, False),
        "brand-sync.jpg": ("Shared content", "Published records are the "
                           "single source of truth for every surface.",
                           ["Publish everywhere"], navy, False),
        "brand-download.jpg": ("Get the app", "Download the TAJ LABS Android "
                               "app directly from the website.",
                               ["Android", "Direct APK"], bright, False),
    }
    for name, (title, sub, chip_labels, cols, use_lockup) in landscapes.items():
        save(landscape_panel(mark, lockup, title, sub, chip_labels, *cols,
                             use_lockup=use_lockup),
             os.path.join(WEB_IMG, name), quality=86)

    # ---- mobile assets
    save(icon, os.path.join(MOB_ASSETS, "icon.png"))
    save(foreground, os.path.join(MOB_ASSETS, "android-icon-foreground.png"))
    save(background.convert("RGB"),
         os.path.join(MOB_ASSETS, "android-icon-background.png"))
    save(monochrome, os.path.join(MOB_ASSETS, "android-icon-monochrome.png"))
    save(icon_image(mark, 256, 0.92).resize((64, 64), Image.LANCZOS),
         os.path.join(MOB_ASSETS, "favicon.png"))
    save(splash, os.path.join(MOB_ASSETS, "splash-icon.png"))
    save(mark.resize((1024, 1024), Image.LANCZOS),
         os.path.join(MOB_ASSETS, "logo-mark.png"))
    save(lockup.resize((1024, 1024), Image.LANCZOS),
         os.path.join(MOB_ASSETS, "logo-full.png"))
    save(mark.resize((1024, 1024), Image.LANCZOS),
         os.path.join(MOB_ASSETS, "logo-light.png"))
    # For dark surfaces the blue mark sits on a white card.
    dark = rounded_card(Image.new("RGBA", (1024, 1024), (0, 0, 0, 0)),
                        [32, 32, 992, 992], 220, fill=(255, 255, 255, 255))
    dark = paste_center(dark, mark.resize((840, 840), Image.LANCZOS), 512, 512)
    save(dark, os.path.join(MOB_ASSETS, "logo-dark.png"))
    save(icon, os.path.join(MOB_ASSETS, "logo-gradient.png"))

    # ---- Android native res (existing densities, regenerated in place)
    if os.path.isdir(ANDROID_RES):
        for density in ("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"):
            mdir = os.path.join(ANDROID_RES, f"mipmap-{density}")
            if os.path.isdir(mdir):
                for fname, art in (
                        ("ic_launcher.webp", icon),
                        ("ic_launcher_round.webp", icon),
                        ("ic_launcher_foreground.webp", foreground),
                        ("ic_launcher_background.webp", background),
                        ("ic_launcher_monochrome.webp", monochrome)):
                    path = os.path.join(mdir, fname)
                    if os.path.exists(path):
                        with Image.open(path) as old:
                            size = old.size
                        save(art.resize(size, Image.LANCZOS), path,
                             format="WEBP", quality=92)
            ddir = os.path.join(ANDROID_RES, f"drawable-{density}")
            spath = os.path.join(ddir, "splashscreen_logo.png")
            if os.path.exists(spath):
                with Image.open(spath) as old:
                    size = old.size
                save(splash.resize(size, Image.LANCZOS), spath)

    # ---- web base64 fallbacks (lazy chunk; UTF-8-only snapshot safety)
    def data_uri(path, max_w, fmt, quality=64):
        with Image.open(path) as im:
            im = im.convert("RGBA" if fmt == "PNG" else "RGB")
            if im.width > max_w:
                im = im.resize((max_w, int(im.height * max_w / im.width)),
                               Image.LANCZOS)
            buf = io.BytesIO()
            im.save(buf, format=fmt, **({"quality": quality}
                                         if fmt == "JPEG" else {}))
        mime = "image/png" if fmt == "PNG" else "image/jpeg"
        return f"data:{mime};base64," + base64.b64encode(buf.getvalue()).decode()

    fallbacks = {
        "logo": data_uri(os.path.join(WEB_IMG, "logo.png"), 256, "PNG"),
        "logoFull": data_uri(os.path.join(WEB_IMG, "logo-full.png"), 384, "PNG"),
        "appIcon": data_uri(os.path.join(WEB_IMG, "app-icon.png"), 256, "PNG"),
        "brandHome": data_uri(os.path.join(WEB_IMG, "brand-home.jpg"), 360, "JPEG"),
        "brandExplore": data_uri(os.path.join(WEB_IMG, "brand-explore.jpg"), 360, "JPEG"),
        "brandProject": data_uri(os.path.join(WEB_IMG, "brand-project.jpg"), 360, "JPEG"),
        "brandDownloads": data_uri(os.path.join(WEB_IMG, "brand-downloads.jpg"), 360, "JPEG"),
        "brandSplash": data_uri(os.path.join(WEB_IMG, "brand-splash.jpg"), 360, "JPEG"),
        "brandAdmin": data_uri(os.path.join(WEB_IMG, "brand-admin.jpg"), 480, "JPEG"),
        "brandEcosystem": data_uri(os.path.join(WEB_IMG, "brand-ecosystem.jpg"), 480, "JPEG"),
    }
    out = ["/** Base64 fallbacks for key brand images — lazy-loaded only if a",
           " * static file in public/images/ fails to load (e.g. UTF-8-only",
           " * source snapshot). Regenerate: python3 brand/generate_brand_assets.py */",
           "export const imageFallbacks: Record<string, string> = {"]
    for key, uri in fallbacks.items():
        out.append(f"  {key}: '{uri}',")
    out.append("};")
    fb_path = os.path.join(ROOT, "apps", "web", "src", "assets", "fallbacks.ts")
    with open(fb_path, "w") as fh:
        fh.write("\n".join(out) + "\n")
    print(f"apps/web/src/assets/fallbacks.ts  "
          f"{os.path.getsize(fb_path) // 1024} KB")


if __name__ == "__main__":
    main()
