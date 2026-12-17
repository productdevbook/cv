# The hero's backdrop: the owner's contributions over the last 52 weeks as a skyline, one column
# per day on the island's camera. The calendar is turned 45° on the ground, so its weeks run left to
# right across the picture and its seven days go back into it; the year reads as one strip.
# art/data/contributions.json is the input, fetched once with gh so a render can be repeated.
import datetime
import json
import math
import os

from .config import *
from .materials import plain
from .scene import reset, shoot
from .shapes import box

WEEKS = 52
WIDTH, HEIGHT = 2048, 256
# 52 weeks and a week and a half either side across the frame; a cell's diamond is CELL px wide.
MARGIN = 1.5
CELL = WIDTH / (WEEKS + 2 * MARGIN) * math.sqrt(2.0)
# The strip's front edge sits this far up the frame.
BASE = 0.29
# The page's tokens per scheme, sRGB 0–1: the hero's surface, the empty cell and brand.
SCHEMES = {
    "light": {"page": (0.969, 0.969, 0.973), "empty": (0.894, 0.894, 0.906), "brand": (0.125, 0.444, 0.290)},
    "dark": {"page": (0.063, 0.063, 0.075), "empty": (0.137, 0.137, 0.153), "brand": (0.406, 0.785, 0.579)},
}
# GitHub's four steps above empty, as the brand's strength over the page.
STEPS = (0.35, 0.55, 0.78, 1.0)


def days():
    path = os.path.join(os.path.dirname(__file__), "..", "data", "contributions.json")
    with open(path) as f:
        weeks = json.load(f)["data"]["user"]["contributionsCollection"]["contributionCalendar"]["weeks"]
    out = []
    for w, week in enumerate(weeks[-WEEKS:]):
        for day in week["contributionDays"]:
            weekday = datetime.date.fromisoformat(day["date"]).isoweekday() % 7
            out.append((w, weekday, day["contributionCount"]))
    return out


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def skyline(scheme):
    """hero-<scheme>: 364 columns, one a day, Sunday at the front of each week, each as tall as
    the log of its count against the year's busiest day; empty days are flat cells in the page's
    empty colour, the rest brand green at GitHub's four steps."""
    reset(size=(WIDTH, HEIGHT), origin_y=BASE, catcher=((-40.0, 40.0), (-40.0, 40.0)), cell_px=CELL)
    tokens = SCHEMES[scheme]
    cells = days()
    top = max(c for _, _, c in cells)
    counts = sorted(c for _, _, c in cells if c)
    quartiles = [counts[len(counts) * k // 4] for k in (1, 2, 3)]
    mats = [plain("Empty", tokens["empty"], roughness=0.8)] + [plain(f"Step{k}", mix(tokens["page"], tokens["brand"], s), roughness=0.55) for k, s in enumerate(STEPS)]
    face = 1.0 - GAP
    across = (math.sqrt(0.5), math.sqrt(0.5))
    back = (-math.sqrt(0.5), math.sqrt(0.5))
    for w, d, c in cells:
        a = w - (WEEKS - 1) / 2
        b = d - 3.0
        x = a * across[0] + b * back[0]
        y = a * across[1] + b * back[1]
        turn = (0.0, 0.0, math.pi / 4)
        if not c:
            box((face, face, 0.05), (x, y, 0.025), mats[0], 0.03, rot=turn)
            continue
        step = 1 + sum(c > q for q in quartiles)
        h = 0.12 + 2.0 * math.log1p(c) / math.log1p(top)
        box((face, face, h), (x, y, h / 2), mats[step], 0.05, rot=turn)
    shoot(f"hero-{scheme}")


SKYLINE = {f"hero-{scheme}": (lambda scheme=scheme: skyline(scheme)) for scheme in SCHEMES}
