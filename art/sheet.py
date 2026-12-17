# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=11"]
# ///
"""Lays renders out on one contact sheet, each over the page's own background with its name
under it, so a batch is looked at in a few images instead of one by one. A still whose entry in
anchors.json crops a loop gets that loop's frame 0 drawn over it, as the canvas draws it.

  uv run art/sheet.py <out.webp> <cell px> <columns> <png>... [--bg #ffffff] [--bg #0a0a0c] [--ground]

Each --bg adds a band of the same renders on that colour; the default is both of the site's pages.
--ground lays a building's plot and its neighbours under it as the canvas will draw them, land
cells to the west of the coast and flat sea cells past it, in that page's colours.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

LABEL = 22

# The camera of art/sprites/config.py in a 512 px building frame: plot units to pixels.
ORIGIN = (256.0, 512 * (1 - 0.3))
ACROSS, DOWN, UP = 64.0, 32.0, 128 / 2 ** 0.5 * 0.75 ** 0.5
SLAB, FACE = 0.16, 11 / 14

# The page tokens of src/style.css the canvas draws cells in: brand, empty.
LIGHT = ((0x20, 0x71, 0x4A), (0xE4, 0xE4, 0xE7))
DARK = ((0x68, 0xC8, 0x94), (0x23, 0x23, 0x27))
LAND_ALPHA = 0.45
SEA_ALPHA = 0.55


def at(x, y, z):
    return (ORIGIN[0] + ACROSS * (x + y), ORIGIN[1] - DOWN * (y - x) - UP * z)


def ground(size, dark, coast=1.0):
    """The cells round a 2×2 plot as the canvas draws them: land slabs up to the coast at x =
    coast, sea cells lying flat past it, far ones first."""
    brand, empty = DARK if dark else LIGHT
    layer = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(layer, "RGBA")
    cells = [(cx + 0.5, cy + 0.5) for cx in range(-4, 4) for cy in range(-4, 4)]
    for cx, cy in sorted(cells, key=lambda c: c[0] - c[1]):
        h = FACE / 2
        land = cx < coast
        z = 0.0 if land else -SLAB
        top = [at(cx - h, cy - h, z), at(cx + h, cy - h, z), at(cx + h, cy + h, z), at(cx - h, cy + h, z)]
        if not land:
            draw.polygon(top, fill=empty + (round(255 * SEA_ALPHA),))
            continue
        fill = brand + (round(255 * LAND_ALPHA),)
        south = [at(cx - h, cy - h, 0), at(cx + h, cy - h, 0), at(cx + h, cy - h, -SLAB), at(cx - h, cy - h, -SLAB)]
        east = [at(cx + h, cy - h, 0), at(cx + h, cy + h, 0), at(cx + h, cy + h, -SLAB), at(cx + h, cy - h, -SLAB)]
        for face, shade in ((south, 0.18), (east, 0.36)):
            draw.polygon(face, fill=fill)
            draw.polygon(face, fill=(0, 0, 0, round(255 * shade)))
        draw.polygon(top, fill=fill)
    return layer


def composed(path, anchors):
    image = Image.open(path).convert("RGBA")
    name = os.path.splitext(os.path.basename(path))[0]
    for loop, crop in anchors.get(name, {}).get("crops", {}).items():
        frame = os.path.join(os.path.dirname(path), f"{loop}-0.png")
        if os.path.exists(frame):
            x, y, _, _ = crop["rect"]
            image.alpha_composite(Image.open(frame).convert("RGBA"), (x, y))
    return name, image


def main(argv):
    backgrounds = [argv[k + 1] for k, a in enumerate(argv) if a == "--bg"] or ["#ffffff", "#0a0a0c"]
    with_ground = "--ground" in argv
    rest = [a for k, a in enumerate(argv) if a not in ("--bg", "--ground") and (k == 0 or argv[k - 1] != "--bg")]
    out, cell, columns, paths = rest[0], int(rest[1]), int(rest[2]), rest[3:]
    anchors = {}
    for folder in {os.path.dirname(p) for p in paths}:
        manifest = os.path.join(folder, "anchors.json")
        if os.path.exists(manifest):
            with open(manifest) as f:
                anchors.update(json.load(f))
    images = [composed(p, anchors) for p in paths]
    rows = (len(images) + columns - 1) // columns
    band = rows * (cell + LABEL)
    sheet = Image.new("RGB", (columns * cell, band * len(backgrounds)))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=14)
    for b, colour in enumerate(backgrounds):
        draw.rectangle((0, b * band, columns * cell, (b + 1) * band), fill=colour)
        dark = sum(Image.new("RGB", (1, 1), colour).getpixel((0, 0))) < 384
        ink = "#fafafa" if dark else "#0b0b0f"
        for k, (name, image) in enumerate(images):
            if with_ground and image.size == (512, 512):
                image = Image.alpha_composite(ground(512, dark), image)
            x, y = (k % columns) * cell, b * band + (k // columns) * (cell + LABEL)
            scale = min(cell / image.width, cell / image.height)
            shown = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
            sheet.paste(shown, (x + (cell - shown.width) // 2, y + (cell - shown.height) // 2), shown)
            draw.text((x + 6, y + cell + 3), f"{name}  {colour}", fill=ink, font=font)
    sheet.save(out, "WEBP", quality=90)


if __name__ == "__main__":
    main(sys.argv[1:])
