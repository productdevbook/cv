import { useData, useHead } from '@hamur/adapter-html'
import { useContentPage } from '@hamur/content/html'
import { renderMarkdownAst } from 'hamur/markdown'
import { profile } from '../../../src/data/cv.ts'
import { entryMeta } from '../../../src/data/seo.ts'
import { pageScript } from '../../../modules/compat.ts'
import { feedLink, pageHead } from '../../components/head.ts'
import { esc } from '../../components/html.ts'
import { row, viewName, when } from '../../components/log.ts'
import { drawing } from '../../components/scene.ts'
import reading from '../../scripts/reading.ts?script'
import '../../styles/log.css'

export default function EntryPage(): string {
  const entry = useContentPage('log')
  const { later, earlier } = useData<'log-slug'>()
  if (!entry) return ''
  pageHead(entryMeta(entry))
  feedLink()
  useHead({ script: [pageScript(reading)] })
  const contents = `<ol>${entry.headings
    .filter(({ depth }) => depth === 2)
    .map(({ id, text }) => `<li><a href="#${esc(id)}">${esc(text)}</a></li>`)
    .join('')}</ol>`
  const beside = [later && (['Later', later] as const), earlier && (['Earlier', earlier] as const)].filter((one) => !!one)
  return `<main id="main"><article><div class="wrap entry-top"><div><h1>${esc(entry.title)}</h1><p>${esc(entry.description)}</p><p class="when">${when(entry)}</p></div>${drawing(entry.drawing, viewName(entry.path))}</div>
<div class="shore"><div class="wrap sheet reading"><div>
<details class="fold"><summary>On this page</summary>${contents}</details>
<div class="prose">${renderMarkdownAst(entry.body)}</div>
<div class="end"><p>${esc(entry.tags.join(', '))}</p><p class="all"><a href="mailto:${profile.email}?subject=${encodeURIComponent(entry.title)}">Reply by e-mail</a> <a href="/log">All entries</a></p>${
    beside.length
      ? `<nav class="beside-entry" aria-label="Other entries">${beside.map(([label, other]) => `<div><p>${label}</p><ul class="rows">${row(other, 'h2')}</ul></div>`).join('')}</nav>`
      : ''
  }</div></div>
<nav class="toc" aria-label="On this page"><p>On this page</p>${contents}</nav></div></div></article></main>`
}
