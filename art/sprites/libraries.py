# The props: four of the libraries whose names are things that stand on an island, one cell each
# in a 256 px frame. Devir's sails turn in a loop of their own, sails-<k>.
import math

from .config import *
from .materials import Palette
from .props import *
from .scene import reset, shoot, still_or_frame
from .shapes import *

PROP = (PROP_SIZE, PROP_SIZE)
SAIL_FRAMES = 8


def ceviz():
    """ceviz: a walnut tree, a short thick trunk forking into a broad round crown of leaf clumps."""
    reset(size=PROP)
    p = Palette()
    cone(0.07, 0.045, 0.36, (0.0, 0.0, 0.18), p.bark, 16)
    for a, lean in ((0.4, 0.5), (2.5, 0.45), (4.4, 0.55)):
        line((0.0, 0.0, 0.3), (0.14 * math.cos(a), 0.14 * math.sin(a), 0.5), 0.03, p.bark, 10)
    clumps = ((0.0, 0.0, 0.66, 0.24), (0.17, -0.08, 0.56, 0.17), (-0.16, 0.06, 0.58, 0.18), (0.05, 0.18, 0.6, 0.17),
              (-0.04, -0.18, 0.54, 0.16), (0.12, 0.1, 0.78, 0.15), (-0.1, -0.06, 0.8, 0.15))
    for x, y, z, r in clumps:
        o = sphere(r, (x, y, z), p.leaf, 3)
        o.scale = (1.0, 1.0, 0.85)
    shoot("ceviz")


def board(p, z, angle, length=0.24):
    """A blank pointing board on the post, its tip away from it."""
    g = group((0.0, 0.0, z), angle)
    box((length, 0.022, 0.09), (length / 2 + 0.025, 0.0, 0.0), p.boards, 0.005, parent=g)
    box((0.064, 0.022, 0.064), (length + 0.025, 0.0, 0.0), p.boards, 0.005, rot=(0, math.pi / 4, 0), parent=g)


def etiket():
    """etiket: a signpost of three blank boards pointing three ways, on a post in a heap of stones."""
    reset(size=PROP)
    p = Palette()
    box((0.05, 0.05, 0.7), (0.0, 0.0, 0.35), p.timber, 0.008)
    cone(0.045, 0.0, 0.05, (0.0, 0.0, 0.725), p.timber, 4, rot=(0, 0, math.pi / 4))
    board(p, 0.6, -0.6, 0.3)
    board(p, 0.48, 2.4, 0.28)
    board(p, 0.36, 0.6, 0.24)
    for k in range(6):
        a = k * 1.1
        o = sphere(0.04, (0.07 * math.cos(a), 0.07 * math.sin(a), 0.01), p.stone_dark, 2)
        o.scale = (1.0, 0.8, 0.6)
    shoot("etiket")


def devir(frame=None):
    """devir, or with frame k, sails-<k>: a small round windmill, pale under a slate cap, its four
    sails toward the camera turning a quarter of the way round in a loop."""
    reset(size=PROP)
    p = Palette()
    cone(0.2, 0.15, 0.56, (0.0, 0.0, 0.28), p.pale, 40)
    cylinder(0.165, 0.03, (0.0, 0.0, 0.57), p.ink, 32)
    cone(0.18, 0.0, 0.2, (0.0, 0.0, 0.68), p.slate, 32)
    door(p, -0.02, -0.18, w=0.08, h=0.15)
    window(p, 0.17, 0.0, 0.36, w=0.05, h=0.06, face=1)
    facing = math.radians(-45.0)
    hub = group((0.2 * math.cos(facing), 0.2 * math.sin(facing), 0.6), facing)
    cylinder(0.035, 0.06, (0.0, 0.0, 0.0), p.ink, 16, rot=(0, math.pi / 2, 0), parent=hub)
    spin = group((0.04, 0.0, 0.0))
    spin.parent = hub
    for k in range(4):
        arm = group((0.0, 0.0, 0.0))
        arm.parent = spin
        arm.rotation_euler = (k * math.pi / 2 + 0.3, 0.0, 0.0)
        box((0.014, 0.016, 0.42), (0.0, 0.0, 0.22), p.timber, 0.003, parent=arm)
        box((0.006, 0.09, 0.32), (0.006, 0.052, 0.26), p.cloth, 0.002, parent=arm)
        for z in (0.12, 0.22, 0.32, 0.42):
            box((0.008, 0.1, 0.008), (0.01, 0.05, z), p.timber, 0.0, parent=arm)
    moving = [o for o in spin.children_recursive if o.type == "MESH"]

    def turn(t):
        spin.rotation_euler.x = t * math.pi / 2

    still_or_frame("devir", "sails", moving, SAIL_FRAMES, turn, frame)


def misina():
    """misina: a fishing rod propped on a forked stick at the coast, its line out over the sea
    cell to a float, a bucket and a stool beside it."""
    reset(size=PROP, catcher=((-2.4, PLOT_EDGE - 0.5), (-2.4, 2.4)))
    p = Palette()
    box((0.03, 0.03, 0.2), (0.12, 0.11, 0.1), p.timber, 0.004)
    butt, tip = (-0.2, 0.14, 0.03), (0.92, 0.02, 0.46)
    line(butt, tip, 0.012, p.wood, 8)
    cylinder(0.02, 0.05, (-0.12, 0.135, 0.07), p.mid, 12, rot=(0, math.pi / 2 - 0.35, -0.1))
    float_at = (0.98, 0.02, -SLAB)
    line(tip, (float_at[0], float_at[1], float_at[2] + 0.02), 0.002, p.pale, 4)
    sphere(0.022, (float_at[0], float_at[1], float_at[2] + 0.012), p.pale, 2)
    torus(0.05, 0.004, float_at, p.cloth, segments=24)
    cylinder(0.06, 0.1, (-0.1, -0.18, 0.05), p.mid, 20)
    torus(0.06, 0.006, (-0.1, -0.18, 0.1), p.ink, segments=20)
    box((0.12, 0.1, 0.012), (0.12, -0.2, 0.12), p.wood, 0.003)
    for dx in (-0.045, 0.045):
        box((0.014, 0.08, 0.12), (0.12 + dx, -0.2, 0.06), p.timber, 0.003)
    anchor("float", float_at)
    shoot("misina")


LIBRARIES = {"ceviz": ceviz, "etiket": etiket, "devir": devir, "misina": misina}
LIBRARIES_MOVING = {f"sails-{k}": (lambda k=k: devir(k)) for k in range(SAIL_FRAMES)}
