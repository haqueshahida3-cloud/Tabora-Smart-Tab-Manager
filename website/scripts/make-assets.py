#!/usr/bin/env python3
"""
Generate brand assets for the website: favicon, SVG icon, apple-touch icon,
PNG app icons and the Open Graph card.

The mark matches the extension's own icon (two rounded squares in a nest
arrangement) so the site and the add-on look like the same product.

Run from the website/ directory:  python3 scripts/make-assets.py
Requires Pillow (pip install pillow).
"""

from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

PUBLIC = pathlib.Path("public")
PUBLIC.mkdir(exist_ok=True)

BRAND_TOP = (124, 92, 255)      # #7c5cff
BRAND_BOTTOM = (34, 211, 238)   # #22d3ee
INK = (255, 255, 255)


def rounded_gradient(size: int, radius_ratio: float = 0.22) -> Image.Image:
    """Square image with a diagonal brand gradient and rounded corners."""
    grad = Image.new("RGB", (size, size))
    px = grad.load()
    for y in range(size):
        for x in range(size):
            # diagonal interpolation, a touch of easing for a softer blend
            t = (x / size * 0.45) + (y / size * 0.55)
            t = t**0.9
            r = int(BRAND_TOP[0] + (BRAND_BOTTOM[0] - BRAND_TOP[0]) * t)
            g = int(BRAND_TOP[1] + (BRAND_BOTTOM[1] - BRAND_TOP[1]) * t)
            b = int(BRAND_TOP[2] + (BRAND_BOTTOM[2] - BRAND_TOP[2]) * t)
            px[x, y] = (r, g, b)

    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size - 1, size - 1), radius=int(size * radius_ratio), fill=255
    )
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(grad, (0, 0), mask)
    return out


def nest_mark(size: int) -> Image.Image:
    """The TabNest mark: two overlapping rounded squares (front + back)."""
    img = rounded_gradient(size)
    draw = ImageDraw.Draw(img)

    unit = size / 24.0
    back = (
        2 * unit,
        4 * unit,
        (2 + 14) * unit,
        (4 + 14) * unit,
    )
    front = (
        8 * unit,
        8 * unit,
        (8 + 14) * unit,
        (8 + 14) * unit,
    )

    # back tile, translucent white
    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.rounded_rectangle(back, radius=3.2 * unit, fill=(255, 255, 255, 108))
    img = Image.alpha_composite(img, overlay)

    # front tile, solid white with a soft shadow-ish offset
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle(front, radius=3.2 * unit, fill=(255, 255, 255, 255))
    return img


def save(img: Image.Image, name: str) -> None:
    path = PUBLIC / name
    img.save(path, optimize=True)
    print(f"  {name:24} {path.stat().st_size / 1024:6.1f} kB")


def font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for candidate in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if pathlib.Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def og_image() -> None:
    """1200x630 social card."""
    w, h = 1200, 630
    card = Image.new("RGB", (w, h), (10, 10, 18))
    px = card.load()

    # subtle radial glow behind the mark
    cx, cy, radius = 300, 250, 720
    for y in range(h):
        for x in range(w):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if d < radius:
                strength = (1 - d / radius) ** 2.2
                r, g, b = px[x, y]
                px[x, y] = (
                    min(255, int(r + 96 * strength)),
                    min(255, int(g + 62 * strength)),
                    min(255, int(b + 150 * strength)),
                )

    card = card.convert("RGBA")

    # mark
    mark = nest_mark(184)
    card.alpha_composite(mark, (92, 168))

    # wordmark + tagline
    draw = ImageDraw.Draw(card)
    title_font = font(96)
    body_font = font(34)
    small_font = font(26)

    draw.text((320, 196), "TabNest", font=title_font, fill=INK)
    draw.text(
        (322, 312),
        "A calmer way to manage Firefox tabs",
        font=body_font,
        fill=(198, 198, 214),
    )

    # feature bullets — pill width measured from the real text metrics
    bullets = ["No tracking", "Local storage only", "Open source"]
    assert len(bullets) == 3
    x = 322
    for text in bullets:
        text_w = draw.textlength(text, font=small_font)
        pill_w = int(text_w) + 68
        draw.rounded_rectangle((x, 392, x + pill_w, 450), radius=29, fill=(26, 26, 40))
        draw.ellipse((x + 22, 414, x + 34, 426), fill=(52, 211, 153))
        draw.text((x + 48, 407), text, font=small_font, fill=(220, 220, 232))
        x += pill_w + 14

    # footer rule
    draw.rectangle((92, 540, w - 92, 542), fill=(40, 40, 58))
    draw.text(
        (92, 560),
        "Firefox 109+  ·  MIT licensed  ·  tabnest.pages.dev",
        font=small_font,
        fill=(140, 140, 160),
    )

    save(card.convert("RGB"), "og-image.png")


def main() -> None:
    print("Generating brand assets…")

    # SVG icon (crisp at any size, used by browsers that support it)
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="TabNest">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7c5cff"/>
      <stop offset="1" stop-color="#22d3ee"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <rect x="8" y="12" width="34" height="34" rx="8" fill="#fff" fill-opacity="0.42"/>
  <rect x="22" y="22" width="34" height="34" rx="8" fill="#fff"/>
</svg>
"""
    (PUBLIC / "icon.svg").write_text(svg, encoding="utf-8")
    print(f"  {'icon.svg':24} {len(svg) / 1024:6.1f} kB")

    for size in (16, 32, 48, 96, 128, 180, 192, 512):
        save(nest_mark(size), f"icon-{size}.png")

    # favicon.ico (16/32/48 in one file)
    nest_mark(256).save(
        PUBLIC / "favicon.ico",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    print(f"  {'favicon.ico':24} {(PUBLIC / 'favicon.ico').stat().st_size / 1024:6.1f} kB")

    nest_mark(180).save(PUBLIC / "apple-touch-icon.png", optimize=True)
    print("  apple-touch-icon.png     (180x180)")

    og_image()
    print("Done.")


if __name__ == "__main__":
    main()
