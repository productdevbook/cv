/* Isometric ground. A map is rows of cells, back corner first: `#` land, `~` sea. */
export interface Plan {
  width: number
  height: number
  origin: readonly [number, number]
  phase: number
  rows: readonly string[]
}

const MAPS = {
  hero: {
    width: 1000,
    height: 550,
    origin: [500, 45],
    phase: 9.45,
    rows: [
      '~~~~~~~~~~',
      '~~######~~',
      '~########~',
      '~########~',
      '~########~',
      '~########~',
      '~########.',
      '~########.',
      '~~######~~',
      '~~~~~~~~~~',
    ],
  },
  field: { width: 400, height: 295, origin: [200, 100], phase: 3.2, rows: ['####', '####', '####', '####'] },
  harbour: { width: 400, height: 295, origin: [200, 100], phase: 3.2, rows: ['####', '###.', '###.', '####'] },
  open: { width: 400, height: 295, origin: [200, 100], phase: 3.2, rows: ['~~~~', '~~~~', '~~~~', '~~~~'] },
  plot: { width: 200, height: 175, origin: [100, 80], phase: 1.1, rows: ['##', '##'] },
  shore: { width: 200, height: 175, origin: [100, 80], phase: 1.1, rows: ['##', '#~'] },
} as const satisfies Record<string, Plan>

export type Ground = keyof typeof MAPS

/* Seconds in one wave; `.wave` in app/styles/island.css runs for as long. */
export const WAVE = 10.472

export const PITCH = [50, 25] as const
const HALF = [36.3, 18.1] as const
export const DEPTH = 9.8

export type Point = [number, number]

export const shape = (...points: Point[]) =>
  `M${points.map((point) => point.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}Z`

export const diamond = (x: number, y: number) =>
  shape([x - HALF[0], y], [x, y - HALF[1]], [x + HALF[0], y], [x, y + HALF[1]])

/* One side of a cell, from a side corner to the front one. */
export const wall = (x: number, y: number, side: -1 | 1) => {
  const corner: Point = [x + side * HALF[0], y]
  const front: Point = [x, y + HALF[1]]
  const low = ([px, py]: Point): Point => [px, py + DEPTH]
  return side < 0 ? shape(corner, front, low(front), low(corner)) : shape(front, corner, low(corner), low(front))
}

/* Where a cell stands, and how far into the wave it starts; the swell crosses in steps of 0.56 s. */
export function cell({ origin, phase }: Plan, col: number, row: number) {
  const step = Math.round(0.55 * col - 1.07 * row + phase)
  return {
    x: origin[0] + (col - row) * PITCH[0],
    y: origin[1] + (col + row) * PITCH[1],
    delay: Math.round((0.556 * step - WAVE) * 10) / 10,
  }
}

export const originOf = (ground: Ground) => MAPS[ground].origin

export function slab(ground: Ground) {
  const map: Plan = MAPS[ground]
  const { width, height, origin, rows } = map
  let sea = ''
  let lit = ''
  let shade = ''
  const tops = new Map<number, string>()
  rows.forEach((cells, row) => {
    ;[...cells].forEach((kind, col) => {
      const { x, y, delay } = cell(map, col, row)
      if (kind === '~') sea += diamond(x, y + DEPTH)
      if (kind !== '#') return
      lit += wall(x, y, -1)
      shade += wall(x, y, 1)
      /* Cells that lift together share a path. */
      tops.set(delay, (tops.get(delay) ?? '') + diamond(x, y))
    })
  })
  return { width, height, sea, lit, shade, tops: [...tops].map(([delay, d]) => ({ delay, d })) }
}

export function slabSvg(ground: Ground, above = '') {
  const { width, height, sea, lit, shade, tops } = slab(ground)
  return `<svg class="slab" viewBox="0 0 ${width} ${height}" aria-hidden="true">${sea && `<path class="sea" d="${sea}"/>`}${
    lit && `<path class="lit" d="${lit}"/><path class="shade" d="${shade}"/>`
  }${tops.map(({ d, delay }) => `<path class="wave" style="animation-delay:${delay}s" d="${d}"/>`).join('')}${above}</svg>`
}
