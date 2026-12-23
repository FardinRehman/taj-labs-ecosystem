#!/usr/bin/env python3
"""Compose branded cover panels for every GitHub project in the shared seed.

No demo screenshots and no placeholder art: each cover is a matte frosted
liquid-glass panel in the TAJ LABS identity (official TL mark, soft
lavender/icy-blue gradient) carrying the project's real name, its real
primary language (with the GitHub language colour) and its GitHub repo slug.

Outputs (following the existing binary-asset pattern so the UTF-8 snapshot
push, the Vercel build and the mobile bundle all carry them):
  apps/web/public/images/project-<slug>.jpg
  apps/web/images-base64/project-<slug>.jpg.b64        (restored pre-build)
  apps/mobile/assets/projects/project-<slug>.jpg
  apps/mobile/assets-base64/assets/projects/project-<slug>.jpg.b64
"""
import base64
import json
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SEED = ROOT / "packages/shared/content.json"
MARK = ROOT / "brand/taj-labs-mark-transparent.png"
W, H = 1200, 630

LANG_COLORS = {
    "TypeScript": (49, 120, 198),
    "Python": (53, 114, 165),
    "JavaScript": (203, 177, 32),
    "HTML": (227, 76, 38),
    "CSS": (86, 61, 124),
}
INK = (16, 32, 64)
MUTED = (74, 92, 128)
VIOLET = (99, 76, 214)

FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")
BOLD = str(FONT_DIR / "DejaVuSans-Bold.ttf")
REG = str(FONT_DIR / "DejaVuSans.ttf")
MONO = str(FONT_DIR / "DejaVuSansMono.ttf")


def font(path, size):
    return ImageFont.truetype(path, size)


def gradient():
    top, bottom = (232, 238, 252), (205, 224, 250)
    img = Image.new("RGB", (W, H))
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        row = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        for x in range(W):
            px[x, y] = row
    # soft colour glows, blurred for the matte frosted finish
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([W - 520, -260, W + 160, 300], fill=(70, 60, 120))
    gd.ellipse([-260, H - 280, 420, H + 220], fill=(30, 90, 110))
    glow = glow.filter(ImageFilter.GaussianBlur(140))
    return Image.blend(img, Image.blend(img, glow, 0.55), 0.45)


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


def cover(project, mark):
    img = gradient().convert("RGBA")
    draw = ImageDraw.Draw(img, "RGBA")
    accent = LANG_COLORS.get(project.get("language") or "", (110, 125, 155))

    # frosted glass panel
    draw.rounded_rectangle([64, 64, W - 64, H - 64], radius=44,
                           fill=(255, 255, 255, 168), outline=(255, 255, 255, 220), width=2)
    draw.rounded_rectangle([64, 64, 76, H - 64], radius=6, fill=accent + (255,))

    # official TL mark + wordmark
    logo = mark.resize((92, 92), Image.LANCZOS)
    img.alpha_composite(logo, (116, 104))
    draw = ImageDraw.Draw(img, "RGBA")
    draw.text((228, 118), "TAJ LABS", font=font(BOLD, 40), fill=INK)
    draw.text((230, 166), "BUILD  •  EXPLORE  •  INNOVATE", font=font(REG, 19), fill=MUTED)

    # project name (shrink to fit, wrap to two lines max)
    name = project["name"]
    size = 74
    while size > 40:
        lines = wrap(draw, name, font(BOLD, size), W - 232)
        if len(lines) <= 2 and max(draw.textlength(l, font=font(BOLD, size)) for l in lines) <= W - 232:
            break
        size -= 6
    y = 248
    for line in lines[:2]:
        draw.text((116, y), line, font=font(BOLD, size), fill=INK)
        y += size + 12

    # tagline
    tag = project.get("tagline") or ""
    for line in wrap(draw, tag, font(REG, 30), W - 280)[:2]:
        draw.text((118, y + 6), line, font=font(REG, 30), fill=MUTED)
        y += 40

    # language pill + repo slug
    lang = project.get("language") or "GitHub project"
    pill_font = font(BOLD, 26)
    pill_w = int(draw.textlength(lang, font=pill_font)) + 74
    py = H - 150
    draw.rounded_rectangle([116, py, 116 + pill_w, py + 52], radius=26,
                           fill=(255, 255, 255, 210), outline=accent + (255,), width=2)
    draw.ellipse([140, py + 17, 158, py + 35], fill=accent + (255,))
    draw.text((170, py + 11), lang, font=pill_font, fill=INK)
    repo = (project.get("github") or {}).get("repo", "")
    if repo:
        label = f"github.com/{repo}"
        mono_size = 24
        while mono_size > 15 and draw.textlength(label, font=font(MONO, mono_size)) > W - 140 - pill_w - 116:
            mono_size -= 1
        draw.text((140 + pill_w, py + 14), label, font=font(MONO, mono_size), fill=VIOLET)
    return img.convert("RGB")


def main():
    seed = json.loads(SEED.read_text())
    mark = Image.open(MARK).convert("RGBA")
    # trim transparent border so the mark fills its box
    mark = mark.crop(mark.getbbox())
    out_dirs = [
        ROOT / "apps/web/public/images",
        ROOT / "apps/mobile/assets/projects",
    ]
    b64_dirs = [
        ROOT / "apps/web/images-base64",
        ROOT / "apps/mobile/assets-base64/assets/projects",
    ]
    for d in out_dirs + b64_dirs:
        d.mkdir(parents=True, exist_ok=True)
    count = 0
    for project in seed["projects"]:
        if project["id"] == "taj-labs":
            continue  # keeps its official brand-ecosystem visual
        img = cover(project, mark)
        name = f"project-{project['slug']}.jpg"
        for d in out_dirs:
            img.save(d / name, "JPEG", quality=86)
        raw = (out_dirs[0] / name).read_bytes()
        for d in b64_dirs:
            (d / f"{name}.b64").write_text(base64.b64encode(raw).decode())
        count += 1
        print(name, len(raw), "bytes")
    print(f"{count} project covers generated")


if __name__ == "__main__":
    main()
