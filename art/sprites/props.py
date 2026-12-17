# Pieces the models are built from. Each stands on the ground where it is put; kits that face a
# way are built facing -y and placed with group().
import math

from .palette import *
from .shapes import *


def crate(p, x, y, z=0.0, size=0.11, rot=0.0):
    box((size, size, size), (x, y, z + size / 2), p.boards, 0.008, rot=(0, 0, rot))


def barrel(p, x, y, z=0.0, r=0.055, h=0.13):
    cylinder(r, h, (x, y, z + h / 2), p.wood, 20)
    for k in (0.22, 0.78):
        torus(r * 1.01, 0.006, (x, y, z + h * k), p.iron)


def bollard(p, x, y, z=0.0):
    cylinder(0.028, 0.07, (x, y, z + 0.035), p.ink, 16)
    sphere(0.032, (x, y, z + 0.072), p.ink, 2).scale = (1.0, 1.0, 0.45)


def coil(p, x, y, z=0.0, r=0.045):
    torus(r, 0.014, (x, y, z + 0.014), p.rope, segments=24)
    torus(r * 0.7, 0.013, (x, y, z + 0.036), p.rope, segments=20)


def lamp_post(p, x, y, z=0.0, h=0.42):
    """A thin iron post with a glass lantern on top."""
    cylinder(0.018, h, (x, y, z + h / 2), p.iron, 12)
    box((0.07, 0.07, 0.08), (x, y, z + h + 0.04), p.lamp, 0.008)
    cone(0.06, 0.0, 0.05, (x, y, z + h + 0.105), p.ink, 4, rot=(0, 0, math.pi / 4))
    anchor("lamp", (x, y, z + h + 0.04))


def piles(p, points, top, bottom, r=0.022):
    for x, y in points:
        cylinder(r, top - bottom, (x, y, (top + bottom) / 2), p.timber, 10)


def deck(p, x0, x1, y, width, z, thickness=0.035):
    """Boards from x0 to x1 along x, width across, their top at z."""
    box((x1 - x0, width, thickness), ((x0 + x1) / 2, y, z - thickness / 2), p.deck, 0.006)


def rowing_boat(p, loc, angle, length=0.68, beam=0.25, depth=0.12):
    """A small open boat, bow toward +x of its group: a GREEN hull with a darker rubbing strake,
    a plank floor and two thwarts, a pair of oars shipped along them. The group's origin belongs at
    the waterline, a third of the hull's depth under the gunwale."""
    g = group(loc, angle)
    lx, ly, lz = length / 2, beam / 2, depth
    hull = sphere(1.0, (0.0, 0.0, lz * 0.75), p.green, 4, parent=g)
    hull.scale = (lx, ly, lz * 1.25)
    cut_below(hull, 0.0, keep_above=False)
    strake = sphere(1.0, (0.0, 0.0, lz * 0.75), p.green_deep, 4, parent=g)
    strake.scale = (lx * 1.02, ly * 1.06, lz * 1.25)
    cut_below(strake, 0.0, keep_above=False)
    cut_below(strake, -0.12, keep_above=True)
    inside = sphere(1.0, (0.0, 0.0, lz * 0.76), p.timber, 4, parent=g)
    inside.scale = (lx * 0.9, ly * 0.8, lz * 0.7)
    cut_below(inside, 0.0, keep_above=False)
    for x in (-0.12, 0.1):
        box((0.05, beam * 0.86, 0.012), (x, 0.0, lz * 0.55), p.boards, 0.003, parent=g)
    for side in (-1, 1):
        cylinder(0.006, length * 0.7, (-0.02, side * beam * 0.22, lz * 0.6), p.boards, 8, rot=(0.0, math.pi / 2, 0.0), parent=g)
        box((0.07, 0.008, 0.028), (-0.02 - length * 0.31, side * beam * 0.22, lz * 0.6), p.boards, 0.002, parent=g)
    box((0.022, 0.022, 0.08), (lx * 0.97, 0.0, lz * 0.8), p.green, 0.006, rot=(0.0, -0.4, 0.0), parent=g)
    return g


def mooring(p, a, b, sag=0.03):
    """A slack line from a to b."""
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, min(a[2], b[2]) - sag)
    line(a, mid, 0.004, p.rope, 6)
    line(mid, b, 0.004, p.rope, 6)


def gable_house(p, cx, cy, sx, sy, h, rise, walls, roof, over=0.05, thickness=0.03):
    """Walls sx along x by sy, h tall, under a gable roof whose ridge runs along x rise above the
    eaves."""
    half = sy / 2
    box((sx, sy, h), (cx, cy, h / 2), walls, 0.008)
    end = prism("Gable", [(-half, h), (half, h), (0.0, h + rise)], sx, walls)
    end.location = (cx, cy, 0.0)
    slope = math.atan2(rise, half)
    length = (half + over) / math.cos(slope)
    z = h + (rise - over * math.tan(slope)) / 2 + thickness / 2 / math.cos(slope)
    for side in (-1, 1):
        box((sx + 2 * over, length, thickness), (cx, cy + side * (half + over) / 2, z), roof, 0.006, rot=(-side * slope, 0.0, 0.0))
    box((sx + 2 * over, 0.028, 0.028), (cx, cy, h + rise + thickness * 0.9), roof, 0.008)


def window(p, x, y, z, w=0.07, h=0.09, face=-1):
    """A dark pane in a pale frame on the wall facing -y (face -1) or +x (face 1)."""
    if face == 1:
        box((0.012, w + 0.024, h + 0.024), (x + 0.004, y, z), p.pale, 0.003)
        box((0.012, w, h), (x + 0.008, y, z), p.glass, 0.002)
    else:
        box((w + 0.024, 0.012, h + 0.024), (x, y - 0.004, z), p.pale, 0.003)
        box((w, 0.012, h), (x, y - 0.008, z), p.glass, 0.002)


def door(p, x, y, w=0.09, h=0.17, mat=None):
    """A plank door on the wall facing -y, its foot at the ground."""
    box((w + 0.02, 0.012, h + 0.01), (x, y - 0.004, h / 2), p.pale, 0.003)
    box((w, 0.014, h), (x, y - 0.008, h / 2), mat or p.timber, 0.003)


def fence(p, points, height=0.12, gap=0.09, mat=None):
    """Posts every gap along the polyline points with two rails between them."""
    mat = mat or p.boards
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        length = math.dist((x0, y0), (x1, y1))
        count = max(1, round(length / gap))
        for k in range(count + 1):
            t = k / count
            box((0.022, 0.022, height), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, height / 2), mat, 0.004)
        angle = math.atan2(y1 - y0, x1 - x0)
        for z in (height * 0.4, height * 0.82):
            box((length, 0.012, 0.018), ((x0 + x1) / 2, (y0 + y1) / 2, z), mat, 0.003, rot=(0, 0, angle))


def bale(p, x, y, r=0.085, length=0.13, angle=0.0):
    """A round hay bale lying on its side."""
    cylinder(r, length, (x, y, r), p.hay, 24, rot=(math.pi / 2, 0, angle))


def bush(p, x, y, r=0.08, mat=None):
    o = sphere(r, (x, y, r * 0.75), mat or p.leaf, 3)
    o.scale = (1.0, 1.0, 0.85)
    return o


def sack(p, x, y, z=0.0, r=0.05):
    o = sphere(r, (x, y, z + r * 0.9), p.sackcloth, 3)
    o.scale = (1.0, 0.85, 1.25)
    cut_below(o, -0.8)
    cylinder(r * 0.35, r * 0.5, (x, y, z + r * 2.1), p.sackcloth, 10)


def loaf(p, x, y, z, r=0.03, angle=0.0):
    o = sphere(r, (x, y, z + r * 0.5), p.crust, 3)
    o.scale = (1.5, 1.0, 0.7)
    o.rotation_euler.z = angle


def bench(p, x, y, angle=0.0, length=0.26):
    g = group((x, y, 0.0), angle)
    box((length, 0.08, 0.018), (0, 0, 0.07), p.wood, 0.004, parent=g)
    box((length, 0.016, 0.06), (0, 0.035, 0.11), p.wood, 0.004, parent=g)
    for side in (-1, 1):
        box((0.018, 0.07, 0.07), (side * (length / 2 - 0.02), 0, 0.035), p.timber, 0.003, parent=g)
    return g


def chimney(p, x, y, z0, z1, w=0.1):
    box((w, w, z1 - z0), (x, y, (z0 + z1) / 2), p.mid, 0.008)
    box((w + 0.025, w + 0.025, 0.025), (x, y, z1), p.slate, 0.006)
    anchor("chimney", (x, y, z1 + 0.02))


def wheel(p, x, y, z, r, angle=0.0):
    torus(r, 0.012, (x, y, z), p.timber, rot=(math.pi / 2, 0, angle), segments=24)
    cylinder(0.018, 0.04, (x, y, z), p.timber, 12, rot=(math.pi / 2, 0, angle))
    for k in range(3):
        a = k * math.pi / 3
        o = box((2 * r, 0.008, 0.01), (x, y, z), p.timber, 0.0, rot=(0, a, 0))
        o.rotation_euler = (0, a, angle)
