# Renders the island's sprites with Cycles:
#   blender -b -P render.py -- <out dir> [name ...]
# With no names it renders every sprite. The models are in the sprites package next to this file.
# Every run gathers the points and crops of the sprites in <out dir> into anchors.json, keyed by
# sprite name, for the canvas.
import glob
import json
import os
import sys
import time

ARGS = sys.argv[sys.argv.index("--") + 1:]
SCRIPT = os.path.abspath(sys.argv[sys.argv.index("-P") + 1])
sys.path.insert(0, os.path.dirname(SCRIPT))

from sprites import config, ekmek, libraries, liman, ova, scene, skyline, yuva  # noqa: E402

config.OUT = ARGS[0]
os.makedirs(config.OUT, exist_ok=True)
ONLY = ARGS[1:]

SPRITES = {**liman.LIMAN, **ova.OVA, **yuva.YUVA, **ekmek.EKMEK, **libraries.LIBRARIES, **liman.LIMAN_MOVING, **libraries.LIBRARIES_MOVING, **skyline.SKYLINE}

unknown = [name for name in ONLY if name not in SPRITES]
if unknown:
    sys.exit(f"no sprite called {', '.join(unknown)}")

for name in ONLY or SPRITES:
    started = time.monotonic()
    SPRITES[name]()
    print(f"rendered {name} in {time.monotonic() - started:.1f} s", flush=True)

entries = {}
for path in sorted(glob.glob(os.path.join(config.OUT, "*.anchors.json"))):
    with open(path) as f:
        entries[os.path.basename(path)[:-len(".anchors.json")]] = json.load(f)
scene.write_json(os.path.join(config.OUT, "anchors.json"), entries)
