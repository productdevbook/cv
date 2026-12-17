# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=11"]
# ///
"""Turns renders into the WebPs the game ships, beside each other in one folder, and prints each
one's size.

  uv run art/webp.py <out dir> <png>...
"""
import os
import sys

from PIL import Image

# Lossy colour with a sharper alpha: edges are what reads at 32 px a cell, and the colour noise
# Cycles leaves is invisible at that size.
QUALITY = 82
ALPHA_QUALITY = 90


def main(out, paths):
    os.makedirs(out, exist_ok=True)
    total = 0
    for path in paths:
        target = os.path.join(out, os.path.splitext(os.path.basename(path))[0] + ".webp")
        Image.open(path).convert("RGBA").save(target, "WEBP", quality=QUALITY, alpha_quality=ALPHA_QUALITY, method=6, exact=False)
        size = os.path.getsize(target)
        total += size
        print(f"{size / 1024:6.1f} kB  {target}")
    print(f"{total / 1024:6.1f} kB  total")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
