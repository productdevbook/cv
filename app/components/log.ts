import type { CollectionItem } from '@hamur/content'
import { queryCollection } from '@hamur/content/query'
import { dayLabel } from '../../src/data/day.ts'
import { drawnSmall } from './drawing.ts'
import { esc } from './html.ts'
import { DEPTH, PITCH, cell, diamond, wall } from './slab.ts'

const FIELDS = ['title', 'path', 'description', 'date', 'readingTime', 'drawing'] as const

export type Entry = Pick<CollectionItem<'log'>, (typeof FIELDS)[number]>

/* Newest first; content.config.ts sets the order. */
export const entries = () => queryCollection('log').select(...FIELDS)

export const when = ({ date, readingTime }: Pick<Entry, 'date' | 'readingTime'>) =>
  `<time datetime="${date}">${dayLabel(date)}</time>, ${readingTime} min`

/* The drawing keeps this name on every page that shows it large or in a row. */
export const viewName = (path: string) => `e${path.replace(/\W/g, '-')}`

const land = (x: number, y: number, delay: number, { drawing }: Entry) =>
  `<path class="lit" d="${wall(x, y, -1)}"/><path class="shade" d="${wall(x, y, 1)}"/><path class="wave" style="animation-delay:${delay}s" d="${diamond(x, y)}"/>${drawnSmall(drawing, x, y)}`

/* An entry in a list, on its tile. */
export const row = (entry: Entry, heading = 'h3') =>
  `<li><svg class="slab" viewBox="0 0 84 92" aria-hidden="true">${land(42, 60, 0, entry)}</svg><div><${heading}><a href="${entry.path}">${esc(entry.title)}</a></${heading}><p>${when(entry)}</p></div></li>`

/* One tile an entry, on a sea with room for more. The first one stands in the middle and the
   rest around it, so a tile keeps its neighbours as the log grows. */
export function island(log: Entry[]) {
  const size = Math.max(4, Math.ceil(Math.sqrt(log.length * 1.6)))
  const middle = (size - 1) / 2
  const away = ([col, row]: [number, number]) => (col - middle) ** 2 + (row - middle) ** 2
  const cells = Array.from({ length: size * size }, (_, i): [number, number] => [i % size, Math.floor(i / size)])
  const taken = new Map(
    cells
      .toSorted((a, b) => away(a) - away(b))
      .slice(0, log.length)
      .map((at, i) => [at.join(), log.at(-1 - i)!]),
  )
  const map = { width: size * 2 * PITCH[0], height: size * 2 * PITCH[1] + 30, origin: [size * PITCH[0], 45], phase: 3.2, rows: [] } as const
  let sea = ''
  let tiles = ''
  for (const at of cells) {
    const { x, y, delay } = cell(map, ...at)
    const entry = taken.get(at.join())
    if (entry) tiles += `<a href="${entry.path}" tabindex="-1"><title>${esc(entry.title)}</title>${land(x, y, delay, entry)}</a>`
    else sea += diamond(x, y + DEPTH)
  }
  return `<svg class="slab" viewBox="0 0 ${map.width} ${map.height}" aria-hidden="true"><path class="sea" d="${sea}"/>${tiles}</svg>`
}
