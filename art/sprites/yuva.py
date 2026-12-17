# Yuva, the home. Its front door is its one green thing.
from .config import *
from .materials import Palette
from .props import *
from .scene import reset, shoot
from .shapes import *

CX, CY, SX, SY = -0.12, 0.2, 0.78, 0.6


def house(p, storeys):
    """Pale walls under a slate roof, the green door toward the lit side, a chimney at the back."""
    h = 0.36 if storeys == 1 else 0.64
    gable_house(p, CX, CY, SX, SY, h, 0.24, p.pale, p.slate)
    front = CY - SY / 2
    door(p, CX - 0.16, front, w=0.11, h=0.21, mat=p.green)
    window(p, CX + 0.14, front, 0.2, w=0.1, h=0.1)
    if storeys == 2:
        window(p, CX - 0.16, front, 0.48, w=0.1, h=0.1)
        window(p, CX + 0.14, front, 0.48, w=0.1, h=0.1)
        window(p, CX + SX / 2, CY, 0.2, w=0.1, h=0.1, face=1)
        window(p, CX + SX / 2, CY, 0.48, w=0.1, h=0.1, face=1)
    chimney(p, CX + 0.2, CY + 0.12, h, h + 0.34)


def porch(p):
    """Two posts and a lean-to roof over the door."""
    front = CY - SY / 2
    for dx in (-0.29, -0.03):
        box((0.025, 0.025, 0.28), (CX + dx, front - 0.17, 0.14), p.wood, 0.004)
    box((0.36, 0.24, 0.025), (CX - 0.16, front - 0.1, 0.3), p.slate, 0.006, rot=(-0.25, 0, 0))
    box((0.34, 0.2, 0.025), (CX - 0.16, front - 0.09, 0.012), p.stone, 0.004)


def garden(p):
    """A low picket fence round the front garden, a gap at the path, bushes along it."""
    fence(p, [(-0.85, -0.25), (-0.85, -0.82), (0.82, -0.82), (0.82, 0.55)], height=0.09, gap=0.07)
    for x, y, r in ((-0.68, -0.66, 0.08), (0.62, -0.62, 0.09), (0.66, -0.3, 0.07), (0.66, 0.06, 0.08)):
        bush(p, x, y, r)
    box((0.12, 0.42, 0.01), (CX - 0.16, front_y() - 0.42, 0.005), p.stone, 0.004)


def front_y():
    return CY - SY / 2


def pergola(p):
    """Four posts and slats beside the house, a bench under them."""
    x0, x1, y0, y1 = 0.38, 0.74, -0.45, -0.05
    for x in (x0, x1):
        for y in (y0, y1):
            box((0.025, 0.025, 0.34), (x, y, 0.17), p.wood, 0.004)
    for y in (y0, y1):
        box((x1 - x0 + 0.08, 0.02, 0.03), ((x0 + x1) / 2, y, 0.35), p.wood, 0.004)
    for k in range(6):
        box((0.02, y1 - y0 + 0.1, 0.02), (x0 - 0.02 + (x1 - x0 + 0.04) * k / 5, (y0 + y1) / 2, 0.375), p.wood, 0.003)
    bench(p, (x0 + x1) / 2, y1 - 0.08)


def washing(p):
    """A line between two posts at the back with three cloths pegged on it."""
    a, b = (-0.8, 0.82), (-0.8, -0.0)
    for x, y in (a, b):
        cylinder(0.012, 0.3, (x, y, 0.15), p.timber, 8)
    line((a[0], a[1], 0.28), (b[0], b[1], 0.28), 0.003, p.rope, 6)
    for k, mat in enumerate((p.cloth, p.light, p.cloth)):
        y = 0.62 - 0.22 * k
        box((0.008, 0.13, 0.12), (a[0], y, 0.215), mat, 0.002)


def yuva(level):
    """yuva-<level>. 1: a small house, one window, the green door, a chimney. 2: a second storey, a
    porch over the door, a fenced front garden with bushes and a stone path. 3: as 2, with a pergola
    and a bench beside the house and washing on a line at the back."""
    reset()
    p = Palette()
    house(p, 1 if level == 1 else 2)
    if level == 1:
        bush(p, 0.45, -0.35, 0.08)
        box((0.12, 0.4, 0.01), (CX - 0.16, front_y() - 0.22, 0.005), p.stone, 0.004)
    else:
        porch(p)
        garden(p)
    if level >= 3:
        pergola(p)
        washing(p)
    shoot(f"yuva-{level}")


YUVA = {f"yuva-{level}": (lambda level=level: yuva(level)) for level in (1, 2, 3)}
