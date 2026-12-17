# Art notes

The island's sprites, rendered with Blender's Cycles. Every sprite is a Python function in
`sprites/`, built from shared materials, palette and props, rendered through one fixed camera.

## The camera

Changing any number in this section means re-rendering every sprite and changing the canvas with it.

| | |
|---|---|
| Projection | orthographic, 45° round (camera at −45°, looking toward +x +y) |
| Tile ratio | 0.5: a cell's diamond is half as tall as it is wide, so the camera looks down 30° |
| Scale | a cell's diamond is 128 px wide in every sprite (`CELL_PX`), 90.51 px a unit; the frame's width over that is `ortho_scale` |
| Building frame | 512 × 512, a plot of 2 × 2 cells, plot centre at (256, 358.4): centred, 30 % up from the bottom |
| Prop frame | 256 × 256, one cell, cell centre at (128, 179.2) |
| Sun | from the front left: faces toward −y lit, faces toward +x in shade, shadows fall back and right |
| Exposure | AgX, Medium High Contrast, exposure 0.5 |

A point (x, y, z) in plot units lands in a building frame at
`(256 + 64 (x + y), 358.4 − 32 (y − x) − 78.38 z)`.

## The canvas's tile

The canvas draws a cell `TILE_W` CSS px wide and `TILE_W / 2` tall, pitch to pitch. `TILE_W` is 64
at full size, which is the sprite's 128 px cell at a pixel ratio of 2, so the desktop draws sprites
one to one; narrower canvases take `min(64, floor(width / 10))`. A sprite is drawn at `TILE_W / 128`
CSS px per sprite pixel. A cell's face is 11/14 of the pitch with corners rounded by 2/14, as the
hero's 11 px cell on a 14 px pitch. Land cells are slabs 0.16 units thick (`SLAB`, 0.098 `TILE_W`);
sea cells lie flat at −0.16, where the harbour's water is.

## Colour

`sprites/palette.py`. Greys are the zinc tokens of `src/style.css`; green sits between
`--color-brand`'s light and dark values, because one render has to sit on both pages. One green
thing per building. Wood, stone, water and lamp light are the materials outside the site's colours.
Big surfaces stay off pure white and pure black.

## Names

A building's level is `<building>-<level>` (1–3); a loop's frame is `<loop>-<frame>` (from 0).
Every side is a power of two. A loop's frames share one crop, grown to powers of two, recorded under
the still's `crops` in `anchors.json` with its frame count; the still leaves the moving part out but
keeps its shadow. Points (`berth`, `lamp`, `chimney`) are recorded in the frame's pixels from its top
left.

## Running

```bash
blender -b -P art/render.py -- "$PWD/out" liman-1 boat-0       # source PNGs, not committed
uv run art/sheet.py <sheet.webp> 512 3 <png>... [--ground]   # contact sheet on #ffffff and #0a0a0c
uv run art/webp.py public/play <png>...                        # the shipped WebPs, with sizes
```

`--ground` lays the canvas's cells
under a building, in each page's colours. Source PNGs are not committed.

## Renders

Times are Cycles alone on the M3 Max's GPU, without Blender's start-up (about 4 s a run). The
whole set, 32 sprites, renders in 76 s wall-clock in one run (2026-10-16).

| Set | Names | Images | WebP | Render each |
|---|---|---|---|---|
| Liman | `liman-1…3` | 3 | 24.2 kB | 1.5–1.8 s |
| Ova | `ova-1…3` | 3 | 25.0 kB | 1.4–1.7 s |
| Yuva | `yuva-1…3` | 3 | 23.2 kB | 1.3–1.5 s |
| ekmek | `ekmek-1…3` | 3 | 13.9 kB | 1.3–1.4 s |
| Props | `ceviz`, `etiket`, `devir`, `misina` | 4 | 7.7 kB | 1.0–1.2 s |
| Boat bobbing | `boat-0…7`, 128 × 64 | 8 | 7.4 kB | 1.0–1.1 s |
| Devir's sails | `sails-0…7`, 128 × 128 | 8 | 13.2 kB | 0.9–1.0 s |
| Posters | `poster-{light,dark}-{1,2,3}`, 640 × 346 | 6 | 117.5 kB | — |
| Hero skyline | `hero-{light,dark}`, 2048 × 256, the calendar turned 45° so weeks run left to right; shipped as `public/hero/skyline-*.webp` | 2 | 42.7 + 39.2 kB | 4.2–4.4 s |

`public/play/` holds 232 kB. The skyline reads `art/data/contributions.json`, the last 53 weeks from `gh api graphql` on 2026-10-16; fetch it again and re-render to update the year. The posters are not renders: they are the homepage canvas itself,
every place at one level, drawn with reduced motion (no smoke, gulls or loop frames past 0) in each
scheme and saved with `canvas.toDataURL`, then scaled to 640 px. A changed sprite or cell colour
means taking them again.

Liman's water is the two sea cells along its coast, rounded like the canvas's cells and opaque. A
sheet of water fading into the page glowed on the dark one.
