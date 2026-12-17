# Geometry helpers: primitives with a material, meshes from points, groups that place kits.
import math

import bmesh
import bpy

from . import config


def finish(obj, mat, bevel=0.0):
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    obj.data.materials.append(mat)
    return obj


def smooth(obj):
    for op in ("shade_smooth_by_angle", "shade_auto_smooth", "shade_smooth"):
        try:
            getattr(bpy.ops.object, op)()
            return
        except Exception:
            pass


def box(size, loc, mat, bevel=0.01, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.parent = parent
    return finish(o, mat, min(bevel, min(size) / 3))


def cylinder(radius, depth, loc, mat, vertices=24, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object
    smooth(o)
    o.parent = parent
    return finish(o, mat)


def cone(r1, r2, depth, loc, mat, vertices=32, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object
    smooth(o)
    o.parent = parent
    return finish(o, mat)


def torus(major, minor, loc, mat, rot=(0, 0, 0), parent=None, segments=20):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=segments, minor_segments=8, location=loc, rotation=rot)
    o = bpy.context.object
    smooth(o)
    o.parent = parent
    return finish(o, mat)


def sphere(radius, loc, mat, subdivisions=3, parent=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=radius, location=loc)
    o = bpy.context.object
    smooth(o)
    o.parent = parent
    return finish(o, mat)


def cut_below(obj, z=0.0, keep_above=True):
    """Drops the part of a mesh on one side of local height z."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0.0, 0.0, z), plane_no=(0.0, 0.0, 1.0), clear_inner=keep_above, clear_outer=not keep_above)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def mesh(name, verts, faces, mat, thickness=0.0, bevel=0.0, parent=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    o = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(o)
    if thickness:
        mod = o.modifiers.new("Solid", "SOLIDIFY")
        mod.thickness = thickness
        mod.offset = 0
    o.parent = parent
    return finish(o, mat, bevel)


def prism(name, outline, depth, mat, parent=None, bevel=0.006):
    """outline, (y, z) pairs round a face, pushed depth along x and centred on x = 0: a gable end
    or a lean-to's wall."""
    n = len(outline)
    verts = [(-depth / 2, y, z) for y, z in outline] + [(depth / 2, y, z) for y, z in outline]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)]
    return mesh(name, verts, faces, mat, bevel=bevel, parent=parent)


def group(loc, angle=0.0):
    """An empty that places a kit built at the origin."""
    o = bpy.data.objects.new("Kit", None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (0, 0, angle)
    return o


def line(a, b, radius, mat, vertices=8, parent=None):
    """A round rod from a to b."""
    dx, dy, dz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
    o = cylinder(radius, math.dist(a, b), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), mat, vertices, parent=parent)
    o.rotation_euler = (0.0, math.atan2(math.hypot(dx, dy), dz), math.atan2(dy, dx))
    return o


def anchor(name, loc):
    """Records a named point of the sprite in plot units: x, y on the plot, z up. chimney is where
    smoke starts, berth the water where a moored boat lies, lamp a light the canvas may glow."""
    config.POINTS.append((name, tuple(loc)))


def built(make):
    """Runs make and returns the objects it added."""
    before = {o.name for o in bpy.data.objects}
    make()
    return [o for o in bpy.data.objects if o.name not in before]


# The hero rounds an 11 px cell's corners by 2 px.
CELL_ROUND = 2.0 / 14.0


def cell_face(name, x0, x1, y0, y1, z, mat, r=CELL_ROUND, segments=6):
    """A flat rounded rectangle at height z, shaped like the canvas's cells: x0..x1 by y0..y1."""
    verts = []
    for cx, cy, a0 in ((x1 - r, y0 + r, -math.pi / 2), (x1 - r, y1 - r, 0.0), (x0 + r, y1 - r, math.pi / 2), (x0 + r, y0 + r, math.pi)):
        verts += [(cx + r * math.cos(a0 + k * math.pi / 2 / segments), cy + r * math.sin(a0 + k * math.pi / 2 / segments), z) for k in range(segments + 1)]
    return mesh(name, verts, [tuple(range(len(verts)))], mat)
