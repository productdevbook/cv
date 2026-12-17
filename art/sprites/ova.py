# Ova, the meadow: open ground that becomes a field. The crop is its one green thing.
import math
import random

from .config import *
from .materials import Palette
from .props import *
from .scene import reset, shoot
from .shapes import *


def tufts(p, count, seed, keep_clear):
    """Grass tufts scattered over the plot, none where keep_clear(x, y) says the ground is used."""
    rng = random.Random(seed)
    placed = 0
    while placed < count:
        x, y = rng.uniform(-0.8, 0.8), rng.uniform(-0.8, 0.8)
        if keep_clear(x, y):
            continue
        h = rng.uniform(0.04, 0.07)
        cone(rng.uniform(0.025, 0.04), 0.0, h, (x, y, h / 2), p.leaf, 6, rot=(0, 0, rng.uniform(0, math.pi)))
        placed += 1


def path(p):
    """A trodden footpath across the plot from its west corner toward the east."""
    for (x0, y0), (x1, y1) in (((-0.88, -0.25), (-0.1, -0.05)), ((-0.1, -0.05), (0.88, 0.3))):
        length = math.dist((x0, y0), (x1, y1))
        box((length + 0.08, 0.12, 0.012), ((x0 + x1) / 2, (y0 + y1) / 2, 0.006), p.soil, 0.004, rot=(0, 0, math.atan2(y1 - y0, x1 - x0)))


FIELD = (-0.72, 0.62, -0.78, 0.2)


def field(p, height, full):
    """The tilled bed with rows of crop along x, height tall; full rows are continuous hedges of
    leaves, young ones a line of shoots."""
    x0, x1, y0, y1 = FIELD
    box((x1 - x0, y1 - y0, 0.03), ((x0 + x1) / 2, (y0 + y1) / 2, 0.015), p.soil, 0.006)
    rows = 7
    for k in range(rows):
        y = y0 + 0.07 + (y1 - y0 - 0.14) * k / (rows - 1)
        if full:
            o = box((x1 - x0 - 0.1, 0.07, height), ((x0 + x1) / 2, y, 0.03 + height / 2), p.crop, 0.03)
        else:
            for j in range(9):
                x = x0 + 0.08 + (x1 - x0 - 0.16) * j / 8
                cone(0.028, 0.0, height, (x, y, 0.03 + height / 2), p.crop, 6)


def barn(p):
    """A timber hay barn at the back, its doors open toward the lit side, hay inside."""
    cx, cy, sx, sy = -0.42, 0.58, 0.62, 0.42
    gable_house(p, cx, cy, sx, sy, 0.32, 0.18, p.boards, p.slate, over=0.04)
    box((0.2, 0.014, 0.24), (cx + 0.08, cy - sy / 2 - 0.004, 0.12), p.ink, 0.003)
    box((0.18, 0.02, 0.1), (cx + 0.08, cy - sy / 2 - 0.006, 0.05), p.hay, 0.004)


def rick(p, x, y):
    """A stacked rick of hay under its own thatched cap."""
    cylinder(0.15, 0.22, (x, y, 0.11), p.hay, 28)
    cone(0.17, 0.0, 0.2, (x, y, 0.32), p.hay, 28)
    cylinder(0.01, 0.08, (x, y, 0.44), p.timber, 6)


def cart(p, x, y, angle):
    """A two-wheeled hay cart, shafts down on the ground."""
    g = group((x, y, 0.0), angle)
    box((0.3, 0.2, 0.03), (0, 0, 0.12), p.wood, 0.006, parent=g)
    for side in (-1, 1):
        box((0.3, 0.015, 0.06), (0, side * 0.1, 0.16), p.wood, 0.004, parent=g)
        line((0.15, side * 0.07, 0.12), (0.38, side * 0.07, 0.01), 0.008, p.timber, 8).parent = g
    o = sphere(0.14, (0, 0, 0.18), p.hay, 3, parent=g)
    o.scale = (1.0, 0.75, 0.55)
    cut_below(o, 0.0)
    for side in (-1, 1):
        wheel(p, x + math.sin(angle) * -side * 0.12, y + math.cos(angle) * side * 0.12, 0.1, 0.1, angle)


def ova(level):
    """ova-<level>. 1: a meadow of grass tufts, a footpath across it, three round bales. 2: a
    fenced field of young rows in tilled soil, a hay barn at the back, bales by it. 3: the rows
    grown into a full field, a stacked rick and a laden cart by the barn."""
    reset()
    p = Palette()
    if level == 1:
        path(p)
        bale(p, 0.35, -0.45, angle=0.4)
        bale(p, 0.55, -0.25, angle=-0.3)
        bale(p, -0.3, 0.45, angle=1.2)
        tufts(p, 70, 3, lambda x, y: abs(y - (0.25 * x + 0.05 if x > -0.1 else 0.25 * x - 0.03)) < 0.1)
        shoot("ova-1")
        return
    x0, x1, y0, y1 = FIELD
    fence(p, [(x0 - 0.06, y1 + 0.06), (x0 - 0.06, y0 - 0.06), (x1 + 0.06, y0 - 0.06), (x1 + 0.06, y1 + 0.06), (0.1, y1 + 0.06)])
    field(p, 0.07 if level == 2 else 0.11, level == 3)
    barn(p)
    bale(p, 0.3, 0.55, angle=0.3)
    if level == 3:
        rick(p, 0.62, 0.62)
        cart(p, 0.08, 0.52, 0.2)
    else:
        bale(p, 0.5, 0.62, angle=-0.4)
    tufts(p, 18, 5, lambda x, y: (x0 - 0.12 < x < x1 + 0.12 and y < y1 + 0.12) or (x < 0.0 and y > 0.3) or (x > 0.2 and y > 0.4))
    shoot(f"ova-{level}")


OVA = {f"ova-{level}": (lambda level=level: ova(level)) for level in (1, 2, 3)}
