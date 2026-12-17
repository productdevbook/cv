import { useData } from '@hamur/adapter-html'
import { logDescription, logMeta } from '../../../src/data/seo.ts'
import { esc } from '../../components/html.ts'
import { feedLink, pageHead } from '../../components/head.ts'
import { island, row, viewName, when } from '../../components/log.ts'
import { drawing } from '../../components/scene.ts'
import { title } from '../../components/title.ts'
import '../../styles/log.css'

export default function Log(): string {
  const { log } = useData<'log'>()
  const [newest, ...older] = log
  pageHead(logMeta())
  feedLink()
  const years = Map.groupBy(older, ({ date }) => date.slice(0, 4))
  return `<main id="main"><div class="wrap log-top">${title('Log', logDescription)}${island(log)}</div>
<div class="shore"><div class="wrap sheet">${
    newest
      ? `<article class="newest">${drawing(newest.drawing, viewName(newest.path))}<div><h2><a href="${newest.path}">${esc(newest.title)}</a></h2><p>${esc(newest.description)}</p><p class="when">${when(newest)}</p></div></article>`
      : ''
  }
${[...years]
  .map(([year, list]) => `<section class="year"><h2>${year}</h2><ul class="rows">${list.map((entry) => row(entry)).join('')}</ul></section>`)
  .join('\n')}
<p class="all"><a href="/log/feed.xml">RSS</a></p></div></div></main>`
}
