import { createHash } from 'node:crypto'
import { readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { defineModule, emitPublicAsset, updateRuntimeConfig } from 'hamur/kit'
import { parseMarkdown } from 'hamur/markdown'
import { Resvg } from '@resvg/resvg-js'
import { profile } from '../src/data/cv.ts'
import { dayLabel } from '../src/data/day.ts'
import { ORIGIN, cardOf, linksDescription, linksMeta, logDescription, logMeta, rootMeta } from '../src/data/seo.ts'
import { drawn, type DrawingName } from '../app/components/drawing.ts'
import { WAVE, originOf, slab, type Ground } from '../app/components/slab.ts'

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url))

const W = 1200
const H = 630
const LEFT = 72

/* The day palette of app/styles/tokens.css; an image cannot read a custom property. */
const C = {
  sea: '#0E5468',
  foam: '#ffffff',
  soft: '#CFE6E2',
  mint: '#A9E2C0',
  lit: '#5B9B76',
  shade: '#3F7C5B',
  grass: ['#74B48C', '#80BD97', '#8DC7A2', '#9BD1AF', '#B4E2C5'],
}

const esc = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* Words onto lines by an average glyph width; good enough for a card that is checked by eye. */
function wrap(text: string, size: number, width: number) {
  const max = Math.floor(width / (size * 0.48))
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}

async function png(file: string) {
  const bytes = await new Bun.Image(await Bun.file(path(file)).bytes()).png().bytes()
  return `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`
}

/* Tiles held at the first frame of their wave, and what stands on them. */
function island(ground: Ground, above: string) {
  const { width, height, lit, shade, tops } = slab(ground)
  const path = (d: string, fill: string) =>
    `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`
  const grass = tops.map(({ d, delay }) =>
    path(d, C.grass[Math.round(2 + 2 * Math.sin((2 * Math.PI * -delay) / WAVE))]!),
  )
  return `<svg x="700" y="178" width="520" height="${(520 * height) / width}" viewBox="0 0 ${width} ${height}" overflow="visible">
${path(lit, C.lit)}${path(shade, C.shade)}${grass.join('')}
${above}
</svg>`
}

interface Card {
  headline: string
  size: number
  above?: string
  below?: string
  scene?: string
}

export default defineModule({
  meta: { name: 'cards' },
  async setup() {
    const harbour = island(
      'harbour',
      `<image x="0" y="-105" width="400" height="400" href="${await png('../public/play/liman-3.webp')}"/>
<image x="193.6" y="208.9" width="100" height="50" href="${await png('../public/play/boat-0.webp')}"/>`,
    )
    const fontFiles = [
      path('./fonts/BricolageGrotesque-96pt-ExtraBold.ttf'),
      path('./fonts/BricolageGrotesque-24pt-Medium.ttf'),
    ]

    const render = ({ headline, size, above, below, scene = harbour }: Card) => {
      const head = wrap(headline, size, 660)
      const sub = below ? wrap(below, 34, 600) : []
      const step = Math.round(size * 1.02)
      const height = (above ? 56 : 0) + head.length * step + (sub.length ? 22 + sub.length * 46 : 0)
      let y = (H - height) / 2
      const small = (text: string, fill: string) =>
        `<text x="${LEFT}" y="${y}" font-family="Bricolage Grotesque 24pt" font-weight="500" font-size="34" fill="${fill}">${esc(text)}</text>`
      const text: string[] = []
      if (above) {
        y += 34
        text.push(small(above, C.mint))
        y += 22
      }
      for (const line of head) {
        y += step
        text.push(
          `<text x="${LEFT}" y="${y - size * 0.2}" font-family="Bricolage Grotesque 96pt" font-weight="800" font-size="${size}" letter-spacing="${-size * 0.03}" fill="${C.foam}">${esc(line)}</text>`,
        )
      }
      y += 12
      for (const line of sub) {
        y += 46
        text.push(small(line, C.foam))
      }
      y = H - 44
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.sea}"/>
${scene}
${text.join('\n')}
${small(new URL(ORIGIN).host, C.soft)}
</svg>`
      return new Resvg(svg, { font: { fontFiles, loadSystemFonts: false } }).render().asPng()
    }

    const cards: Record<string, Card> = {
      [rootMeta().image]: { headline: profile.name, size: 190, below: profile.title },
      [logMeta().image]: { headline: 'Log', size: 190, below: logDescription },
      [linksMeta().image]: { headline: 'Links', size: 190, below: linksDescription },
    }
    const log = path('../content/log')
    for (const file of await readdir(log)) {
      if (!file.endsWith('.md')) continue
      const { frontmatter, readingTime } = await parseMarkdown(await Bun.file(`${log}/${file}`).text())
      const date = new Date(frontmatter.date as string | Date).toISOString().slice(0, 10)
      const { svg } = drawn((frontmatter.drawing ?? 'plot') as DrawingName, originOf('field'))
      cards[cardOf(`/log/${file.slice(0, -3)}`)] = {
        headline: String(frontmatter.title),
        size: 76,
        above: `${dayLabel(date)}, ${readingTime} min`,
        scene: island('field', svg),
      }
    }

    /* X, LinkedIn and Slack cache a card by its URL for days, so the URL carries the
       image's hash: a changed card is a new URL, an unchanged one keeps its cache. */
    const versions: Record<string, string> = {}
    for (const [url, card] of Object.entries(cards)) {
      const image = render(card)
      emitPublicAsset(url, image)
      versions[url] = createHash('sha256').update(image).digest('hex').slice(0, 10)
    }
    updateRuntimeConfig({ public: { cards: versions } })
  },
})
