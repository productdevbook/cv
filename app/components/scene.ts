import { esc } from './html.ts'
import { drawn, type DrawingName } from './drawing.ts'
import { originOf, slabSvg, type Ground } from './slab.ts'

/* Percent of the slab: left, top, width. */
type Place = [left: number, top: number, width: number]

const place = ([left, top, width]: Place) => `left:${left}%;top:${top}%;width:${width}%`

interface Sprite {
  name: string
  at: Place
  /* Eight files, name-0 to name-7, shown in turn; the time one round takes in seconds. */
  round?: number
}

export interface Scene {
  ground: Ground
  sprites: Sprite[]
  glow?: Place
  label?: string
}

const SIZES: Record<string, [number, number]> = { boat: [128, 64], sails: [128, 128] }

const img = (file: string, [width, height]: [number, number], rest: string) =>
  `<img src="/play/${file}.webp" alt="" width="${width}" height="${height}" ${rest}>`

function sprite({ name, at, round }: Sprite, eager: boolean) {
  const size = SIZES[name] ?? (/-\d$/.test(name) ? [512, 512] : [256, 256]) as [number, number]
  const load = eager ? ` fetchpriority="${round ? 'low' : 'high'}"` : ' loading="lazy"'
  if (!round) return img(name, size, `class="sprite" style="${place(at)}"${load}`)
  return Array.from({ length: 8 }, (_, i) =>
    img(
      `${name}-${i}`,
      size,
      `class="sprite frame${i ? '' : ' still'}" style="${place(at)};animation-duration:${round}s;animation-delay:${(round / 8) * i - round}s"${load}`,
    ),
  ).join('')
}

const glow = (at: Place) => `<span class="glow" style="${place(at)}"></span>`

const WHOLE: Place = [0, -35.6, 100]
const CORNER: Place = [-25, -20, 100]

const harbour: Scene = {
  ground: 'harbour',
  label: 'The harbour, with its lighthouse',
  sprites: [
    { name: 'liman-3', at: WHOLE },
    { name: 'boat', at: [48.4, 70.8, 25], round: 2.4 },
  ],
  glow: [68.3, 40.2, 75],
}

/* A building keeps its sprite's file name; ekmek-3, the bakery, is Hamur's now. */
export const scenes: Record<string, Scene> = {
  hero: {
    ground: 'hero',
    sprites: [
      { name: 'devir', at: [50, 0.9, 20] },
      { name: 'sails', at: [55, 12.1, 10], round: 1.2 },
      { name: 'yuva-3', at: [25, -15.5, 40] },
      { name: 'ekmek-3', at: [10, -1.8, 40] },
      { name: 'ova-3', at: [40, -1.8, 40] },
      { name: 'etiket', at: [40, 28.2, 20] },
      { name: 'ceviz', at: [30, 37.3, 20] },
      { name: 'misina', at: [60, 37.3, 20] },
      { name: 'liman-3', at: [35, 20.9, 40] },
      { name: 'boat', at: [54.4, 78, 10], round: 2.4 },
    ],
    glow: [62.3, 61.5, 30],
  },
  hamur: {
    ground: 'field',
    label: 'The bakery, with its stone oven and flour sacks',
    sprites: [{ name: 'ekmek-3', at: WHOLE }],
  },
  liman: harbour,
  yuva: { ground: 'field', label: 'The house, with a fenced garden', sprites: [{ name: 'yuva-3', at: WHOLE }] },
  ova: { ground: 'field', label: 'The field, with a hay barn', sprites: [{ name: 'ova-3', at: WHOLE }] },
  sponsors: { ...harbour, label: 'The harbour, with its light on' },
  adrift: { ground: 'open', sprites: [{ name: 'boat', at: [37.5, 45, 25], round: 2.4 }] },
  etiket: { ground: 'plot', sprites: [{ name: 'etiket', at: CORNER }] },
  ceviz: { ground: 'plot', sprites: [{ name: 'ceviz', at: CORNER }] },
  misina: { ground: 'shore', sprites: [{ name: 'misina', at: CORNER }] },
  devir: {
    ground: 'plot',
    sprites: [
      { name: 'devir', at: CORNER },
      { name: 'sails', at: [0, 15.3, 50], round: 1.2 },
    ],
  },
}

/* A log entry's own ground. `name` carries it from one page to the next, where the browser can. */
export function drawing(of: DrawingName, name: string) {
  const { label, glow: lamp, svg } = drawn(of, originOf('field'))
  return `<div class="scene" role="img" aria-label="${esc(label)}" style="view-transition-name:${name}">${slabSvg('field', svg)}${lamp ? glow(lamp) : ''}</div>`
}

export function scene(name: string, { eager = false, extra = '' } = {}) {
  const found = scenes[name]
  if (!found) throw new Error(`no scene named ${name}`)
  const label = found.label ? ` role="img" aria-label="${esc(found.label)}"` : ''
  return `<div class="scene scene-${name}"${label}>${slabSvg(found.ground)}${found.sprites.map((s) => sprite(s, eager)).join('')}${
    found.glow ? glow(found.glow) : ''
  }${extra}</div>`
}
