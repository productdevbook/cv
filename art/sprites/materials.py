# Procedural materials. Shader builds node trees; the functions below are the island's surfaces.
# The island is small on screen, so surfaces stay calm: a little noise and a few joints, never a
# texture that turns to grain at 64 px a cell.
import bpy

from .palette import *


def srgb(c):
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


class Shader:
    def __init__(self, name):
        self.mat = bpy.data.materials.new(name)
        self.mat.use_nodes = True
        self.tree = self.mat.node_tree
        self.bsdf = self.tree.nodes["Principled BSDF"]
        self._geometry = None

    def node(self, kind, **props):
        n = self.tree.nodes.new(kind)
        for key, value in props.items():
            setattr(n, key, value)
        return n

    def link(self, output, socket):
        self.tree.links.new(output, socket)

    def math(self, op, a, b=None):
        n = self.node("ShaderNodeMath", operation=op)
        for i, value in enumerate((a, b)):
            if value is None:
                continue
            if isinstance(value, (int, float)):
                n.inputs[i].default_value = value
            else:
                self.link(value, n.inputs[i])
        return n.outputs[0]

    def set(self, socket, value):
        self.bsdf.inputs[socket].default_value = value

    def rgb(self, color):
        n = self.node("ShaderNodeRGB")
        n.outputs[0].default_value = srgb(color)
        return n.outputs[0]

    def geometry(self):
        if self._geometry is None:
            self._geometry = self.node("ShaderNodeNewGeometry")
        return self._geometry

    def xyz(self, vector):
        n = self.node("ShaderNodeSeparateXYZ")
        self.link(vector, n.inputs[0])
        return n.outputs[0], n.outputs[1], n.outputs[2]

    def combine(self, u, v):
        n = self.node("ShaderNodeCombineXYZ")
        self.link(u, n.inputs[0])
        self.link(v, n.inputs[1])
        return n.outputs[0]

    def ramp(self, value, lo, hi):
        """0 below lo, 1 above hi, smooth between."""
        n = self.node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP")
        self.link(value, n.inputs["Value"])
        n.inputs["From Min"].default_value = lo
        n.inputs["From Max"].default_value = hi
        return n.outputs["Result"]

    def noise(self, scale, detail=4.0, vector=None):
        n = self.node("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        self.link(vector or self.geometry().outputs["Position"], n.inputs["Vector"])
        return n.outputs["Fac"]

    def tint(self, color, factor):
        n = self.node("ShaderNodeVectorMath", operation="SCALE")
        self.link(color, n.inputs[0])
        if isinstance(factor, (int, float)):
            n.inputs["Scale"].default_value = factor
        else:
            self.link(factor, n.inputs["Scale"])
        return n.outputs[0]

    def mix(self, a, b, factor):
        n = self.node("ShaderNodeMix", data_type="RGBA")
        self.link(factor, n.inputs["Factor"])
        self.link(a, n.inputs["A"])
        self.link(b, n.inputs["B"])
        return n.outputs["Result"]

    def base(self, color):
        self.link(color, self.bsdf.inputs["Base Color"])

    def bump(self, height, strength, distance=0.01):
        n = self.node("ShaderNodeBump")
        n.inputs["Strength"].default_value = strength
        n.inputs["Distance"].default_value = distance
        self.link(height, n.inputs["Height"])
        self.link(n.outputs["Normal"], self.bsdf.inputs["Normal"])

    def wall_coords(self):
        """World-space (along the face, height) on walls; (x, y) on tops."""
        x, y, z = self.xyz(self.geometry().outputs["Position"])
        nx, ny, nz = self.xyz(self.geometry().outputs["Normal"])
        fx = self.math("GREATER_THAN", self.math("ABSOLUTE", nx), self.math("ABSOLUTE", ny))
        fz = self.math("GREATER_THAN", self.math("ABSOLUTE", nz), 0.85)
        u = self.math("ADD", x, self.math("MULTIPLY", self.math("SUBTRACT", y, x), fx))
        u = self.math("ADD", u, self.math("MULTIPLY", self.math("SUBTRACT", x, u), fz))
        v = self.math("ADD", z, self.math("MULTIPLY", self.math("SUBTRACT", y, z), fz))
        return u, v

    def bricks(self, vector, c1, c2, mortar, scale, width, row, mortar_size, offset=0.5):
        b = self.node("ShaderNodeTexBrick", offset=offset)
        self.link(vector, b.inputs["Vector"])
        b.inputs["Color1"].default_value = srgb(c1)
        b.inputs["Color2"].default_value = srgb(c2)
        b.inputs["Mortar"].default_value = srgb(mortar)
        b.inputs["Scale"].default_value = scale
        b.inputs["Mortar Size"].default_value = mortar_size
        b.inputs["Mortar Smooth"].default_value = 0.2
        b.inputs["Bias"].default_value = 0.0
        b.inputs["Brick Width"].default_value = width
        b.inputs["Row Height"].default_value = row
        return b


def plain(name, color, roughness=0.6, metallic=0.0, emission=0.0):
    s = Shader(name)
    s.set("Base Color", srgb(color))
    s.set("Roughness", roughness)
    s.set("Metallic", metallic)
    if emission:
        s.set("Emission Color", srgb(color))
        s.set("Emission Strength", emission)
    return s.mat


def matte(name, color, grain=0.12):
    """Paint or plaster: one colour, a faint cloud of lighter and darker."""
    s = Shader(name)
    tone = s.math("ADD", 1.0 - grain, s.math("MULTIPLY", s.noise(5.0), grain * 2))
    s.base(s.tint(s.rgb(color), tone))
    s.set("Roughness", 0.85)
    return s.mat


def planks(name, color, across=12.0):
    """Boards across the deck: across of them a unit, each a shade off its neighbour."""
    s = Shader(name)
    u, v = s.wall_coords()
    b = s.bricks(s.combine(v, u), color, tuple(c * 0.86 for c in color), tuple(c * 0.55 for c in color), across, width=6.0, row=0.5, mortar_size=0.06, offset=0.0)
    grain = s.math("ADD", 0.9, s.math("MULTIPLY", s.noise(30.0), 0.2))
    s.base(s.tint(b.outputs["Color"], grain))
    s.bump(s.math("SUBTRACT", 1.0, b.outputs["Fac"]), 0.25, 0.005)
    s.set("Roughness", 0.75)
    return s.mat


def stone(name, color, blocks=7.0):
    """Dressed stone in courses, joints only a little darker than the face."""
    s = Shader(name)
    u, v = s.wall_coords()
    b = s.bricks(s.combine(u, v), color, tuple(c * 0.92 for c in color), tuple(c * 0.74 for c in color), blocks, width=0.5, row=0.22, mortar_size=0.035)
    s.base(s.tint(b.outputs["Color"], s.math("ADD", 0.92, s.math("MULTIPLY", s.noise(9.0), 0.16))))
    s.bump(s.math("SUBTRACT", 1.0, b.outputs["Fac"]), 0.3, 0.006)
    s.set("Roughness", 0.9)
    return s.mat


def roof(name, color, rows=14.0):
    """Sheet roofing in courses down the slope."""
    s = Shader(name)
    u, v = s.wall_coords()
    b = s.bricks(s.combine(u, v), color, tuple(c * 0.9 for c in color), tuple(c * 0.6 for c in color), rows, width=0.6, row=0.3, mortar_size=0.04)
    s.base(b.outputs["Color"])
    s.bump(s.math("SUBTRACT", 1.0, b.outputs["Fac"]), 0.35, 0.008)
    s.set("Roughness", 0.7)
    return s.mat


def water(name, x0, x1):
    """Harbour water in a sea cell: WATER by the quay deepening toward x1, a little gloss and a
    ruffle, opaque, so it ends at the cell's edge like the cells round it."""
    s = Shader(name)
    x, _, _ = s.xyz(s.geometry().outputs["Position"])
    s.base(s.mix(s.rgb(WATER), s.rgb(WATER_DEEP), s.ramp(x, x0, x1)))
    s.set("Roughness", 0.3)
    s.set("Specular IOR Level", 0.3)
    s.bump(s.noise(18.0, 2.0), 0.18, 0.004)
    return s.mat


def stripes(name, c1, c2, count=10.0):
    """Cloth in bands of two colours running down the slope, for an awning."""
    s = Shader(name)
    u, _ = s.wall_coords()
    band = s.math("MODULO", s.math("FLOOR", s.math("MULTIPLY", u, count)), 2.0)
    s.base(s.mix(s.rgb(c1), s.rgb(c2), band))
    s.set("Roughness", 0.85)
    return s.mat


def straw(name, color):
    """Hay and straw: fine streaks, lighter and darker clumps."""
    s = Shader(name)
    streaks = s.noise(60.0, 6.0)
    tone = s.math("ADD", 0.78, s.math("MULTIPLY", s.math("ADD", streaks, s.noise(6.0)), 0.22))
    s.base(s.tint(s.rgb(color), tone))
    s.bump(streaks, 0.4, 0.006)
    s.set("Roughness", 0.95)
    return s.mat


def foliage(name, color):
    """Leaves seen as a mass: clumps lit and shaded, a rough surface."""
    s = Shader(name)
    clumps = s.noise(14.0, 5.0)
    s.base(s.tint(s.rgb(color), s.math("ADD", 0.7, s.math("MULTIPLY", clumps, 0.6))))
    s.bump(clumps, 0.8, 0.02)
    s.set("Roughness", 0.9)
    return s.mat


class Palette:
    """The materials of one model, built once per scene."""

    def __init__(self):
        self.green = plain("Green", GREEN, roughness=0.55)
        self.green_deep = plain("GreenDeep", GREEN_DEEP, roughness=0.6)
        self.pale = matte("Pale", PALE)
        self.light = matte("Light", LIGHT)
        self.mid = plain("Mid", MID, roughness=0.7)
        self.slate = roof("Slate", SLATE)
        self.ink = plain("Ink", INK, roughness=0.5)
        self.iron = plain("Iron", INK, roughness=0.4, metallic=0.8)
        self.deck = planks("Deck", WOOD)
        self.boards = planks("Boards", WOOD_PALE, across=9.0)
        self.timber = matte("Timber", TIMBER, grain=0.08)
        self.wood = matte("Wood", WOOD)
        self.stone = stone("Stone", STONE)
        self.stone_dark = stone("StoneDark", STONE_DARK, blocks=5.0)
        self.rope = plain("Rope", ROPE, roughness=0.95)
        self.glass = plain("Glass", INK, roughness=0.08)
        self.lamp = plain("Lamp", LAMP, roughness=0.3, emission=0.8)
        self.leaf = foliage("Leaf", LEAF)
        self.leaf_dark = foliage("LeafDark", LEAF_DARK)
        self.bark = matte("Bark", BARK)
        self.hay = straw("Hay", HAY)
        self.soil = matte("Soil", SOIL, grain=0.18)
        self.crust = plain("Crust", CRUST, roughness=0.7)
        self.cloth = matte("Cloth", CLOTH, grain=0.05)
        self.awning = stripes("Awning", GREEN, CLOTH)
        self.crop = foliage("Crop", GREEN)
        self.sackcloth = matte("Sackcloth", SACK, grain=0.08)
