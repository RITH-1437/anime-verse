"""Rebuild assets/og.jpg (1200x630 social preview) from the covers in assets/covers/.

Needs Pillow (pip install pillow). Run from anywhere: python tools/make_og.py
Re-run after adding a universe so link previews show every cover.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
BG = (7, 7, 13)


def font(size):
    for name in ("seguibl.ttf", "segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    covers = sorted((ROOT / "assets" / "covers").glob("*.webp"))
    img = Image.new("RGB", (W, H), BG)
    if covers:
        cw = W // len(covers)
        for i, path in enumerate(covers):
            c = Image.open(path).convert("RGB")
            scale = max(cw / c.width, H / c.height)
            c = c.resize((round(c.width * scale), round(c.height * scale)), Image.LANCZOS)
            left = (c.width - cw) // 2
            img.paste(c.crop((left, 0, left + cw, H)), (i * cw, 0))
    # darken towards the bottom so the title reads
    shade = Image.new("L", (1, H))
    shade.putdata([int(60 + 175 * (y / H) ** 1.4) for y in range(H)])
    img = Image.composite(Image.new("RGB", (W, H), BG), img, shade.resize((W, H)))
    d = ImageDraw.Draw(img)
    title, sub = "ANIME VERSE", "Universe hub: fan encyclopedias of every world"
    tf, sf = font(96), font(32)
    tw = d.textlength(title, font=tf)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).text(((W - tw) / 2, 400), title, font=tf, fill=(139, 92, 246, 200))
    img.paste(glow.filter(ImageFilter.GaussianBlur(14)), (0, 0), glow.filter(ImageFilter.GaussianBlur(14)))
    d.text(((W - tw) / 2, 400), title, font=tf, fill=(236, 238, 248))
    d.text(((W - d.textlength(sub, font=sf)) / 2, 520), sub, font=sf, fill=(167, 171, 196))
    out = ROOT / "assets" / "og.jpg"
    img.save(out, quality=82, optimize=True, progressive=True)
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB, {len(covers)} covers)")


if __name__ == "__main__":
    main()
