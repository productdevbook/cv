# Liman, the harbour: the plot on the island's east coast, the sea toward +x (the lower right of
# the picture). The two sea cells along the coast are its water, rounded like every other cell, so
# the harbour ends where the grid does. The three levels share one berth, so the boat's bobbing
# loop, boat-<k>, is drawn in the same place over each of them.
import math

from .config import *
from .materials import Palette, water
from .props import *
from .scene import reset, still_or_frame
from .shapes import *

SEA = -SLAB
WATER_X = (1.0 + GAP / 2, 2.0 - GAP / 2)
WATER_Y = (-PLOT_EDGE, PLOT_EDGE)
JETTY_Y = -0.28
JETTY_W = 0.26
JETTY_END = 1.8
DECK = 0.085
BERTH = (1.45, JETTY_Y - JETTY_W / 2 - 0.17, SEA)
BOB_FRAMES = 8


def harbour_water():
    o = cell_face("Water", *WATER_X, *WATER_Y, SEA, water("Water", *WATER_X))
    o.visible_shadow = False


def jetty(p):
    """Boards from the land out over the water on three pairs of piles, a bollard where the boat
    ties up."""
    deck(p, 0.52, JETTY_END, JETTY_Y, JETTY_W, DECK)
    xs = (1.2, 1.47, JETTY_END - 0.05)
    piles(p, [(x, JETTY_Y + side * (JETTY_W / 2 - 0.02)) for x in xs for side in (-1, 1)], DECK - 0.01, SEA - 0.02)
    for x in xs:
        box((0.03, JETTY_W + 0.02, 0.025), (x, JETTY_Y, DECK - 0.045), p.timber, 0.004)
    for x in (0.58, 0.8):
        box((0.04, JETTY_W + 0.02, DECK - 0.035), (x, JETTY_Y, (DECK - 0.035) / 2), p.timber, 0.004)
    bollard(p, BERTH[0] + 0.2, JETTY_Y - JETTY_W / 2 + 0.035, DECK)


def shed(p):
    """Level 1's plank shed for nets and oars, its door toward the lit side."""
    cx, cy, sx, sy = -0.35, 0.3, 0.62, 0.46
    gable_house(p, cx, cy, sx, sy, 0.3, 0.15, p.boards, p.slate, over=0.04)
    door(p, cx - 0.1, cy - sy / 2, h=0.2)
    window(p, cx + sx / 2, cy, 0.17, face=1)


def quay(p):
    """Levels 2 and 3: a stone quay along the coast, its face standing in the water's cell edge so
    stone, not the canvas's slab, meets the water, with steps down at the north end."""
    x0, x1 = 0.62, WATER_X[0] + 0.01
    top = 0.05
    box((x1 - x0, 2 * PLOT_EDGE, top - SEA + 0.02), ((x0 + x1) / 2, 0.0, (top + SEA - 0.02) / 2), p.stone, 0.01)
    box((x1 - x0 + 0.02, 2 * PLOT_EDGE + 0.02, 0.03), ((x0 + x1) / 2 + 0.01, 0.0, top + 0.015), p.stone_dark, 0.008)
    steps = 4
    rise = (top - SEA) / steps
    for k in range(steps):
        depth = 0.045 * (steps - k)
        box((depth, 0.2, rise), (x1 + depth / 2, 0.62, SEA + (k + 0.5) * rise), p.stone_dark, 0.006)


def harbour_house(p):
    """Levels 2 and 3: the harbour master's house, pale walls under a slate roof, a chimney."""
    cx, cy, sx, sy = -0.36, 0.3, 0.8, 0.56
    gable_house(p, cx, cy, sx, sy, 0.4, 0.2, p.pale, p.slate)
    door(p, cx - 0.16, cy - sy / 2, h=0.22)
    window(p, cx + 0.12, cy - sy / 2, 0.24)
    window(p, cx + sx / 2, cy, 0.24, face=1)
    box((0.09, 0.09, 0.24), (cx - 0.24, cy + 0.12, 0.62), p.mid, 0.008)


def lighthouse(p):
    """Level 3: a pale tower on the quay's north corner, a dark band round its middle, a gallery
    and a lit lantern under a dark cap."""
    x, y, z = 0.86, 0.6, 0.065
    h = 0.86
    cone(0.17, 0.12, h, (x, y, z + h / 2), p.pale, 40)
    cone(0.148, 0.139, 0.11, (x, y, z + h * 0.5), p.slate, 40)
    cylinder(0.175, 0.04, (x, y, z + h + 0.02), p.ink, 32)
    torus(0.165, 0.008, (x, y, z + h + 0.085), p.ink, segments=32)
    for k in range(10):
        a = 2 * math.pi * k / 10
        cylinder(0.006, 0.065, (x + 0.165 * math.cos(a), y + 0.165 * math.sin(a), z + h + 0.055), p.ink, 6)
    cylinder(0.09, 0.13, (x, y, z + h + 0.105), p.lamp, 24)
    for k in range(6):
        a = 2 * math.pi * k / 6 + 0.3
        cylinder(0.009, 0.13, (x + 0.09 * math.cos(a), y + 0.09 * math.sin(a), z + h + 0.105), p.ink, 6)
    cone(0.12, 0.0, 0.12, (x, y, z + h + 0.23), p.ink, 32)
    sphere(0.02, (x, y, z + h + 0.3), p.ink, 2)
    door(p, x - 0.03, y - 0.155, w=0.08, h=0.16)
    anchor("lamp", (x, y, z + h + 0.105))


def cargo(p, level):
    crate(p, 0.34, -0.72, 0.0, 0.13, 0.2)
    crate(p, 0.34, -0.72, 0.13, 0.11, 0.6)
    barrel(p, 0.12, -0.74)
    if level == 1:
        coil(p, 0.66, 0.02)
    else:
        coil(p, 0.84, 0.08, 0.065)
        barrel(p, 0.12, -0.58)
        barrel(p, 0.26, -0.5)
        crate(p, -0.12, -0.72, 0.0, 0.13, -0.15)
    if level >= 3:
        crate(p, -0.12, -0.72, 0.13, 0.11, 0.3)
        barrel(p, -0.02, -0.5)
        crate(p, 0.78, -0.66, 0.065, 0.13, 0.1)
        crate(p, 0.78, -0.66, 0.195, 0.11, 0.5)
        crate(p, 0.9, -0.5, 0.065, 0.12, -0.3)


def liman(level, frame=None):
    """liman-<level>, or with frame k, boat-<k>. 1: a jetty on piles over the water, the boat at
    it, a plank shed, a lamp at the jetty's root, crates and a barrel. 2: a stone quay along the
    coast with steps to the water, a lamp at the jetty's end, the harbour master's house where the
    shed was, more cargo. 3: as 2, with a lighthouse on the quay's north corner and cargo stacked on
    the quay."""
    reset(catcher=((-2.4, WATER_X[0] if level >= 2 else PLOT_EDGE), (-2.4, 2.4)))
    p = Palette()
    harbour_water()
    jetty(p)
    if level == 1:
        shed(p)
        lamp_post(p, 0.6, JETTY_Y + JETTY_W / 2 + 0.07)
    else:
        quay(p)
        harbour_house(p)
        lamp_post(p, JETTY_END - 0.08, JETTY_Y + JETTY_W / 2 - 0.035, DECK)
    if level >= 3:
        lighthouse(p)
    cargo(p, level)

    boat = rowing_boat(p, BERTH, 0.0)
    mooring(p, (BERTH[0] + 0.3, BERTH[1] + 0.05, SEA + 0.1), (BERTH[0] + 0.2, JETTY_Y - JETTY_W / 2 + 0.035, DECK + 0.06))
    anchor("berth", BERTH)
    moving = [o for o in boat.children_recursive if o.type == "MESH"]
    rest = (boat.location.z, boat.rotation_euler.x, boat.rotation_euler.y)

    def bob(t):
        phase = 2 * math.pi * t
        boat.location.z = rest[0] + 0.01 * math.sin(phase)
        boat.rotation_euler.x = rest[1] + 0.07 * math.sin(phase + 0.8)
        boat.rotation_euler.y = rest[2] + 0.03 * math.cos(phase)

    still_or_frame(f"liman-{level}", "boat", moving, BOB_FRAMES, bob, frame)


LIMAN = {f"liman-{level}": (lambda level=level: liman(level)) for level in (1, 2, 3)}
LIMAN_MOVING = {f"boat-{k}": (lambda k=k: liman(1, k)) for k in range(BOB_FRAMES)}
