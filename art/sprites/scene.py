# The scene every sprite is rendered in: one camera for all of them (config), the sun from the
# front left of the picture, and a shadow catcher on the land so a building's shadow falls on the
# canvas's cells. Points and crops are recorded in the frame's pixels from its top left, which is
# what the canvas draws with.
import json
import math
import os

import bpy

from . import config
from .config import *
from .materials import plain, srgb


def reset(size=(SIZE, SIZE), origin_y=ORIGIN_Y, catcher=((-2.4, 2.4), (-2.4, 2.4)), cell_px=CELL_PX):
    """An empty scene with the camera, the light and, unless catcher is None, a shadow catcher over
    the land, ((x0, x1), (y0, y1)) in plot units."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    config.POINTS.clear()
    config.CROPS.clear()
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    cycles = scene.cycles
    cycles.samples = SAMPLES
    cycles.use_adaptive_sampling = True
    cycles.use_denoising = True
    cycles.denoiser = "OPENIMAGEDENOISE"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for device in prefs.devices:
            device.use = device.type == "METAL"
        cycles.device = "GPU"
        cycles.denoising_use_gpu = True
    except Exception as error:
        print("rendering on the CPU:", error)
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = EXPOSURE
    for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            pass

    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    background = world.node_tree.nodes["Background"]
    background.inputs[0].default_value = srgb((0.82, 0.86, 0.92))
    background.inputs[1].default_value = 0.6
    scene.world = world

    data = bpy.data.cameras.new("Camera")
    data.type = "ORTHO"
    data.ortho_scale = max(size) * math.sqrt(2.0) / cell_px
    # Blender shifts in widths of the larger side; this puts the plot centre origin_y up the frame.
    data.shift_y = (0.5 - origin_y) * size[1] / max(size)
    camera = bpy.data.objects.new("Camera", data)
    scene.collection.objects.link(camera)
    distance = 30.0
    camera.location = (
        distance * math.cos(ELEVATION) * math.cos(AZIMUTH),
        distance * math.cos(ELEVATION) * math.sin(AZIMUTH),
        distance * math.sin(ELEVATION),
    )
    camera.rotation_euler = (math.pi / 2 - ELEVATION, 0.0, AZIMUTH + math.pi / 2)
    scene.camera = camera

    # Sunlight from the front left of the picture: the left faces lit, the right ones in shade,
    # shadows falling back and to the right, away from what stands in front.
    sun_data = bpy.data.lights.new("Sun", "SUN")
    sun_data.energy = 3.6
    sun_data.angle = math.radians(3.0)
    sun_data.color = (1.0, 0.96, 0.9)
    sun = bpy.data.objects.new("Sun", sun_data)
    sun.rotation_euler = (math.radians(38), 0.0, math.radians(-30))
    scene.collection.objects.link(sun)

    if catcher is None:
        return
    (x0, x1), (y0, y1) = catcher
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=48, y_subdivisions=48, size=1.0, location=((x0 + x1) / 2, (y0 + y1) / 2, 0.0))
    ground = bpy.context.object
    ground.scale = (x1 - x0, y1 - y0, 1.0)
    ground.is_shadow_catcher = True
    ground.data.materials.append(plain("Ground", (0.5, 0.6, 0.5), roughness=1.0))


def frame_size():
    r = bpy.context.scene.render
    return r.resolution_x, r.resolution_y


def to_pixels(loc):
    """Where a point in plot units lands in the frame, in pixels from its top left."""
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    scene = bpy.context.scene
    q = world_to_camera_view(scene, scene.camera, Vector(loc))
    w, h = frame_size()
    return [round(q.x * w, 1), round((1.0 - q.y) * h, 1)]


def reach(objects):
    """The box, as fractions of the frame from its bottom left, round what objects cover."""
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    points = [world_to_camera_view(scene, scene.camera, o.matrix_world @ Vector(c)) for o in objects if o.type == "MESH" for c in o.bound_box]
    return (min(q.x for q in points), min(q.y for q in points), max(q.x for q in points), max(q.y for q in points))


def power_box(bounds, pad=4):
    """bounds grown by pad pixels, then to sides that are powers of two about its middle, kept
    inside the frame: a loop's crop, as (x, y from the top left, width, height) in pixels."""
    w, h = frame_size()
    x0, y0, x1, y1 = bounds
    left, right = x0 * w - pad, x1 * w + pad
    top, bottom = (1 - y1) * h - pad, (1 - y0) * h + pad
    cw = min(w, 1 << math.ceil(math.log2(max(1.0, right - left))))
    ch = min(h, 1 << math.ceil(math.log2(max(1.0, bottom - top))))
    cx = min(max(round((left + right) / 2 - cw / 2), 0), w - cw)
    cy = min(max(round((top + bottom) / 2 - ch / 2), 0), h - ch)
    return [cx, cy, cw, ch]


def shoot(name, crop=None):
    """Renders <name>.png, the whole frame or only crop, then clears the shadow catcher's veil
    and writes the points and crops recorded."""
    scene = bpy.context.scene
    r = scene.render
    if crop:
        w, h = frame_size()
        x, y, cw, ch = crop
        r.use_border, r.use_crop_to_border = True, True
        r.border_min_x, r.border_max_x = x / w, (x + cw) / w
        r.border_min_y, r.border_max_y = 1 - (y + ch) / h, 1 - y / h
    path = os.path.join(config.OUT, f"{name}.png")
    r.filepath = path
    bpy.ops.render.render(write_still=True)
    clear_veil(path)
    write_anchors(name)


def clear_veil(path, veil=0.07):
    """The shadow catcher leaves a faint veil over its whole plane, sky the model blocks even far
    off. Opacity under veil goes, the rest is stretched back to full; colour stays as rendered, and
    is zeroed where nothing is left, which also keeps the file small."""
    import numpy as np
    image = bpy.data.images.load(path)
    px = np.empty(len(image.pixels), dtype=np.float32)
    image.pixels.foreach_get(px)
    px = px.reshape(-1, 4)
    px[:, 3] = np.clip((px[:, 3] - veil) / (1.0 - veil), 0.0, 1.0)
    px[px[:, 3] < 1.0 / 255] = 0.0
    image.pixels.foreach_set(px.ravel())
    image.filepath_raw = path
    image.file_format = "PNG"
    image.save()
    bpy.data.images.remove(image)


def write_anchors(name):
    entry = {"size": list(frame_size())}
    if config.POINTS:
        points = {}
        for key, loc in config.POINTS:
            points.setdefault(key, []).append(to_pixels(loc))
        entry["points"] = points
    if config.CROPS:
        entry["crops"] = config.CROPS
    write_json(os.path.join(config.OUT, f"{name}.anchors.json"), entry)


def write_json(path, value):
    """Writes through a temporary file, so a process merging the manifest never reads half a file."""
    temporary = f"{path}.{os.getpid()}"
    with open(temporary, "w") as f:
        json.dump(value, f, indent=1, sort_keys=True)
        f.write("\n")
    os.replace(temporary, path)


def still_or_frame(name, loop, moving, frames, move, frame):
    """Renders a model with a part that moves. With frame None: the still <name>, the part hidden
    from the camera but still casting its shadow, recording its crop under loop: the box the part
    reaches over the whole loop and the frame count. With frame k: <loop>-<k>, the part moved k/frames
    through its loop by move, everything else held out so what stands in front still hides it,
    cropped to that box. Every frame of a loop shares one crop, so the canvas draws them in one place."""
    scene = bpy.context.scene
    boxes = []
    for k in range(frames):
        move(k / frames)
        boxes.append(reach(moving))
    move(0.0)
    bounds = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
    crop = power_box(bounds)
    if frame is None:
        config.CROPS[loop] = {"rect": crop, "frames": frames}
        for o in moving:
            o.visible_camera = False
        shoot(name)
        return
    config.POINTS.clear()
    keep = {o.name for o in moving}
    for o in scene.objects:
        if o.type == "MESH" and o.name not in keep:
            if o.is_shadow_catcher:
                o.visible_camera = False
            else:
                o.is_holdout = True
    move(frame / frames)
    bpy.context.view_layer.update()
    shoot(f"{loop}-{frame}", crop)
