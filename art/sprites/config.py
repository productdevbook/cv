# Numbers every sprite shares. OUT is set by render.py when it starts. The canvas in
# src/composables uses the same camera numbers; changing one here means re-rendering everything.
import math
import os

OUT = ""

# The named points and crops of the sprite being built; scene.reset clears them and scene.shoot
# writes them beside the picture for render.py's anchors.json.
POINTS = []
CROPS = {}

# A cell is 1×1 unit. The canvas draws its diamond TILE_RATIO as tall as it is wide, so the camera
# looks down at asin(TILE_RATIO) from 45° round.
TILE_RATIO = 0.5
ELEVATION = math.asin(TILE_RATIO)
AZIMUTH = math.radians(-45.0)

# A cell's diamond is CELL_PX pixels wide in every sprite: the canvas's 64 px tile at a pixel
# ratio of 2, so the desktop draws a sprite one to one.
CELL_PX = 128
PX_PER_UNIT = CELL_PX / math.sqrt(2.0)


def ortho(width_px):
    """The units across a frame width_px wide."""
    return width_px / PX_PER_UNIT


# A building covers a plot of 2×2 cells centred on the origin and is 512 px square with the plot's
# centre ORIGIN_Y up from the bottom edge; a prop covers one cell in 256 px with the same centre.
SIZE = 512
PROP_SIZE = 256
ORIGIN_Y = 0.3

# The canvas raises land cells into slabs SLAB units thick; the sea's cells lie flat at -SLAB, so
# that is where the water is. The hero's cell is 11 px on a 14 px pitch, so the face is GAP short.
SLAB = 0.16
GAP = 3.0 / 14.0
PLOT_EDGE = 1.0 - GAP / 2.0

# AgX keeps highlights soft; CV_EXPOSURE overrides the exposure for a test.
EXPOSURE = float(os.environ.get("CV_EXPOSURE", "0.5"))
SAMPLES = 128
