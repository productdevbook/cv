# ekmek, the bakery. Its awning is its one green thing; smoke from its chimney is drawn by the
# canvas from the chimney point.
import math

from .config import *
from .materials import Palette
from .props import *
from .scene import reset, shoot
from .shapes import *

CX, CY, SX, SY = -0.14, 0.18, 0.86, 0.66
FRONT = CY - SY / 2


def bakery(p):
    """Pale walls on a stone footing under a slate roof, a wide shop window and the door toward the
    lit side, a blank sign over them, a tall chimney from the ovens at the back."""
    h = 0.46
    box((SX + 0.02, SY + 0.02, 0.08), (CX, CY, 0.04), p.stone_dark, 0.006)
    gable_house(p, CX, CY, SX, SY, h, 0.22, p.pale, p.slate)
    window(p, CX + 0.1, FRONT, 0.2, w=0.3, h=0.16)
    door(p, CX - 0.27, FRONT, w=0.11, h=0.24)
    box((0.4, 0.014, 0.07), (CX - 0.02, FRONT - 0.006, 0.38), p.ink, 0.003)
    window(p, CX + SX / 2, CY - 0.05, 0.24, w=0.12, h=0.12, face=1)
    chimney(p, CX - 0.24, CY + 0.18, h, h + 0.52, w=0.12)


def awning(p):
    """A striped awning out over the shop window and a counter of loaves under it."""
    x, w = CX + 0.1, 0.42
    box((w, 0.26, 0.016), (x, FRONT - 0.12, 0.33), p.awning, 0.004, rot=(-0.42, 0, 0))
    box((w, 0.012, 0.05), (x, FRONT - 0.24, 0.255), p.awning, 0.003)
    for side in (-1, 1):
        cylinder(0.008, 0.28, (x + side * (w / 2 - 0.01), FRONT - 0.24, 0.14), p.iron, 8)
    box((w - 0.04, 0.12, 0.12), (x, FRONT - 0.13, 0.06), p.wood, 0.006)
    for k in range(5):
        loaf(p, x - 0.15 + 0.075 * k, FRONT - 0.13 + (0.02 if k % 2 else -0.02), 0.12, angle=0.3 * k)


def oven(p):
    """A domed bread oven in the yard, its dark mouth toward the lit side, a woodpile by it."""
    x, y = 0.56, 0.48
    cylinder(0.2, 0.08, (x, y, 0.04), p.stone_dark, 32)
    o = sphere(0.18, (x, y, 0.08), p.light, 4)
    o.scale = (1.0, 1.0, 0.85)
    cut_below(o, 0.0)
    box((0.09, 0.04, 0.08), (x - 0.02, y - 0.17, 0.13), p.ink, 0.01)
    for k in range(3):
        for j in range(3 - k):
            cylinder(0.022, 0.2, (x + 0.27, y - 0.06 + 0.046 * j + 0.023 * k, 0.022 + 0.04 * k), p.wood, 10, rot=(math.pi / 2, 0, 0.1))


def ekmek(level):
    """ekmek-<level>. 1: the bakery with its chimney and shop window. 2: a striped awning over a
    counter of loaves. 3: as 2, with a domed oven and a woodpile in the yard and flour sacks by the
    door."""
    reset()
    p = Palette()
    bakery(p)
    if level >= 2:
        awning(p)
    if level >= 3:
        oven(p)
        for x, y in ((-0.62, -0.38), (-0.5, -0.46), (-0.62, -0.54)):
            sack(p, x, y, 0.0, 0.055)
    shoot(f"ekmek-{level}")


EKMEK = {f"ekmek-{level}": (lambda level=level: ekmek(level)) for level in (1, 2, 3)}
