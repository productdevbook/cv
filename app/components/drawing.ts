import { PITCH, diamond, shape, type Point } from './slab.ts'

/* What stands on an entry's tiles: solids in tile units, x down to the right, y down to the
   left, z up. Day colours only, as the rendered buildings have; night dims both the same way. */
const RISE = 61.2
const PAINT = {
  wall: '#dde3e2',
  concrete: '#b9c1c0',
  slate: '#59646b',
  steel: '#78848a',
  hole: '#2b353b',
  wood: '#ad7a43',
  bark: '#6b4524',
  leaf: '#4b8a42',
  thatch: '#d9ab55',
} as const

type Paint = keyof typeof PAINT

const flat = (x: number, y: number, z = 0): Point => [(x - y) * PITCH[0], (x + y) * PITCH[1] - z * RISE]

const tone = (paint: Paint, light: number) =>
  `#${[1, 3, 5]
    .map((at) => Math.min(255, Math.round(Number.parseInt(PAINT[paint].slice(at, at + 2), 16) * light)))
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')}`

const path = (fill: string, d: string, rest = '') => `<path fill="${fill}"${rest} d="${d}"/>`

/* The light comes from the left: a left side is as painted, a right side is in shade. */
const LEFT = 1
const RIGHT = 0.74
const TOP = 1.1

/* A rectangle on a side that faces left (y stays) or right (x stays), or lying down. */
const onLeft = (y: number, x0: number, x1: number, z0: number, z1: number) =>
  shape(flat(x0, y, z0), flat(x1, y, z0), flat(x1, y, z1), flat(x0, y, z1))
const onRight = (x: number, y0: number, y1: number, z0: number, z1: number) =>
  shape(flat(x, y0, z0), flat(x, y1, z0), flat(x, y1, z1), flat(x, y0, z1))
const lying = (z: number, x0: number, x1: number, y0: number, y1: number) =>
  shape(flat(x0, y0, z), flat(x1, y0, z), flat(x1, y1, z), flat(x0, y1, z))

type Box = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number]

const block = (paint: Paint, [x0, x1, y0, y1, z0, z1]: Box) =>
  path(tone(paint, TOP), lying(z1, x0, x1, y0, y1)) +
  path(tone(paint, LEFT), onLeft(y1, x0, x1, z0, z1)) +
  path(tone(paint, RIGHT), onRight(x1, y0, y1, z0, z1))

const disc = (fill: string, x: number, y: number, z: number, r: number) => {
  const [cx, cy] = flat(x, y, z).map((n) => Math.round(n * 10) / 10)
  return `<ellipse cx="${cx}" cy="${cy}" rx="${Math.round(r * 707) / 10}" ry="${Math.round(r * 353) / 10}" fill="${fill}"/>`
}

/* Thrown to the right, as under the buildings, and less than half as long as the thing is tall. */
const shadow = ([x0, x1, y0, y1, , z1]: Box) => {
  const s = z1 * 0.42
  return shape(
    flat(x0, y0),
    flat(x0 + s, y0 - s),
    flat(x1 + s, y0 - s),
    flat(x1 + s, y1 - s),
    flat(x1, y1),
    flat(x0, y1),
  )
}
const shadows = (...boxes: Box[]) => path('#06222a', boxes.map(shadow).join(''), ' fill-opacity=".3"')

const bush = (x: number, y: number, r: number) =>
  path('#06222a', shadow([x - r * 0.6, x + r * 0.6, y - r * 0.6, y + r * 0.6, 0, r * 2]), ' fill-opacity=".3"') +
  [
    [0, 0.9, 1, 0.62],
    [-0.18, 1.12, 0.78, 0.84],
    [-0.3, 1.36, 0.46, 1.06],
  ]
    .map(([dx, z, size, light]) => {
      const [cx, cy] = flat(x, y, r * z!).map((n) => Math.round(n * 10) / 10)
      const radius = Math.round(r * size! * 600) / 10
      return `<circle cx="${Math.round((cx! + dx! * r * 60) * 10) / 10}" cy="${cy}" r="${radius}" fill="${tone('leaf', light!)}"/>`
    })
    .join('')

/* Posts and two rails along a side that faces left. */
const fence = (y: number, from: number, to: number) => {
  const posts = Array.from({ length: Math.round((to - from) / 0.26) + 1 }, (_, i) => from + i * 0.26)
  const boxes = posts.map((x): Box => [x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0, 0.3])
  const last = posts.at(-1)!
  return (
    shadows(...boxes) +
    path(tone('wood', 0.86), onLeft(y, from, last, 0.09, 0.13) + onLeft(y, from, last, 0.19, 0.23)) +
    boxes.map((box) => block('wood', box)).join('')
  )
}

interface Drawing {
  label: string
  /* What still fits when the drawing stands on one tile, and what only the whole field has. */
  thing: string
  yard?: string
  /* Lit from within, so night leaves it alone; `floor` is the light on the tiles below. */
  light?: string
  floor?: string
  glow?: [left: number, top: number, width: number]
  /* The middle of the thing, and how much smaller it stands on one tile. */
  middle: Point
  scale: number
}

/* A rack gone dark, and the desktop nobody sits at, still on. */
function asleep(): Drawing {
  const rack: Box = [0.55, 1.6, 0.6, 1.55, 0.08, 1.98]
  const [x0, x1, y0, y1, z0, z1] = rack
  const inside = [x0 + 0.08, x1 - 0.08] as const
  const units = Array.from({ length: 8 }, (_, i) => z0 + 0.12 + i * 0.215)
  const bays = (z: number) => Array.from({ length: 4 }, (_, i) => onLeft(y1, inside[0] + 0.08 + i * 0.17, inside[0] + 0.21 + i * 0.17, z + 0.045, z + 0.14)).join('')
  const slots = (z: number) => [0.045, 0.085, 0.125].map((up) => onLeft(y1, inside[0] + 0.08, inside[0] + 0.62, z + up, z + up + 0.018)).join('')
  const desk: Box = [2.62, 3.38, 0.72, 1.24, 0.4, 0.46]
  const legs: Box[] = [
    [2.64, 2.7, 1.16, 1.22, 0, 0.4],
    [3.3, 3.36, 0.74, 0.8, 0, 0.4],
    [3.3, 3.36, 1.16, 1.22, 0, 0.4],
  ]
  const screen: Box = [2.72, 3.28, 0.86, 0.94, 0.56, 1]
  const stool: Box = [2.9, 3.14, 1.62, 1.86, 0.22, 0.27]
  return {
    label: 'A server rack with every lamp out, and beside it a desk with the screen still on',
    middle: [38, 77],
    scale: 0.32,
    thing: [
      path(tone('concrete', RIGHT), onLeft(1.68, 0.42, 1.73, -0.02, 0.08)),
      shadows(rack, desk),
      block('concrete', [0.42, 1.73, 0.47, 1.68, 0, 0.08]),
      block('wall', rack),
      path(tone('hole', 1), onLeft(y1, inside[0], inside[1], z0 + 0.09, z1 - 0.07)),
      path(tone('steel', 1), units.map((z) => onLeft(y1, inside[0] + 0.03, inside[1] - 0.03, z, z + 0.185)).join('')),
      path(tone('hole', 1), units.map((z, i) => (i === 2 || i === 5 ? slots(z) : bays(z))).join('')),
      path(tone('hole', 0.6), units.map((z) => onLeft(y1, inside[1] - 0.1, inside[1] - 0.06, z + 0.07, z + 0.12)).join('')),
      path(tone('wall', 0.64), onRight(x1, y0 + 0.07, y1 - 0.07, z0 + 0.08, z0 + 0.09) + onRight(x1, y0 + 0.07, y1 - 0.07, 1.02, 1.03)),
      path(tone('slate', RIGHT), [0.2, 0.27, 0.34, 1.62, 1.69, 1.76].map((z) => onRight(x1, y0 + 0.2, y1 - 0.2, z, z + 0.03)).join('')),
      [0.84, 1.32].map((x) => disc(tone('slate', 1), x, 1.075, z1, 0.18) + disc(tone('hole', 1), x, 1.075, z1, 0.145) + disc(tone('steel', 1), x, 1.075, z1, 0.05)).join(''),
      `<path fill="none" stroke="${tone('hole', 1)}" stroke-width="2.6" stroke-linecap="round" d="M${flat(1.74, 1.2).join(' ')}C${[...flat(2.1, 1.75), ...flat(2.3, 0.9), ...flat(2.72, 1.05)].join(' ')}"/>`,
      legs.map((leg) => block('bark', leg)).join(''),
      block('wood', desk),
      block('slate', [2.94, 3.06, 0.86, 0.96, 0.46, 0.58]),
      block('slate', screen),
      path(tone('wall', 0.95), lying(0.47, 2.8, 3.16, 1.04, 1.14)),
    ].join(''),
    light: [
      path('#ffd166', onLeft(0.94, 2.76, 3.24, 0.6, 0.96)),
      path('#fff3cf', onLeft(0.94, 2.82, 3.06, 0.7, 0.9)),
      path('#c98f2b', onLeft(0.94, 2.82, 3.06, 0.87, 0.9) + onLeft(0.94, 2.76, 3.24, 0.6, 0.63)),
    ].join(''),
    floor: path('#ffd98a', diamond(...flat(3, 2)), ' stroke="#ffd98a" stroke-width="6" stroke-linejoin="round" opacity=".6"'),
    glow: [75.7, 51, 60],
    yard: [
      shadows([2.94, 3.1, 1.66, 1.82, 0, 0.25]),
      [
        [2.91, 2.95, 1.81, 1.85, 0, 0.22],
        [3.09, 3.13, 1.63, 1.67, 0, 0.22],
        [3.09, 3.13, 1.81, 1.85, 0, 0.22],
      ]
        .map((leg) => block('bark', leg as Box))
        .join(''),
      block('wood', stool),
      [2.05, 2.5, 2.95].map((y) => block('concrete', [0.94, 1.28, y, y + 0.28, 0, 0.03])).join(''),
      bush(0.02, 1.9, 0.17),
      bush(2.1, 2.5, 0.2),
      bush(2.42, 2.72, 0.13),
      fence(3.3, -0.3, 0.74),
      fence(3.3, 1.72, 3.28),
    ].join(''),
  }
}

/* Four pegs and a string: a plot nobody has built on. */
function plot(): Drawing {
  const pegs: Point[] = [
    [0.7, 0.7],
    [2.3, 0.7],
    [0.7, 2.3],
    [2.3, 2.3],
  ]
  const boxes = pegs.map(([x, y]): Box => [x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, 0.46])
  const string = [pegs[0]!, pegs[1]!, pegs[3]!, pegs[2]!, pegs[0]!].map(([x, y]) => flat(x, y, 0.36).join(' ')).join('L')
  return {
    label: 'A plot marked out with pegs and string',
    middle: flat(1.5, 1.5),
    scale: 0.36,
    thing: `${shadows(...boxes)}${boxes.map((box) => block('wood', box)).join('')}<path fill="none" stroke="${PAINT.wall}" stroke-width="2" d="M${string}"/>`,
  }
}

const DRAWINGS = { asleep: asleep(), plot: plot() }

export type DrawingName = keyof typeof DRAWINGS

export const drawingNames = Object.keys(DRAWINGS) as DrawingName[]

const group = (at: string, floor: string, drawn: string, light: string) =>
  `<g transform="${at}">${floor}<g class="made">${drawn}</g>${light}</g>`

/* Across a whole field, whose back cell stands at `origin`. */
export function drawn(name: DrawingName, origin: readonly [number, number]) {
  const { label, floor = '', thing, yard = '', light = '', glow } = DRAWINGS[name]
  return { label, glow, svg: group(`translate(${origin.join(' ')})`, floor, thing + yard, light) }
}

/* On one cell. */
export function drawnSmall(name: DrawingName, x: number, y: number) {
  const { thing, light = '', middle, scale } = DRAWINGS[name]
  const [dx, dy] = [x - middle[0] * scale, y - middle[1] * scale].map((n) => Math.round(n * 10) / 10)
  return group(`translate(${dx} ${dy})scale(${scale})`, '', thing, light)
}
