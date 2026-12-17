import { esc, host, out } from '../components/html.ts'
import { pageHead } from '../components/head.ts'
import { title } from '../components/title.ts'
import { dayLabel } from '../../src/data/day.ts'
import { links } from '../../src/data/links.ts'
import { linksDescription, linksMeta } from '../../src/data/seo.ts'

export default function Links(): string {
  pageHead(linksMeta())
  const days = [...new Set(links.map(({ date }) => date))].map(
    (date) => `<section><h2><time datetime="${date}">${dayLabel(date)}</time></h2><ul class="listed">${links
      .filter((link) => link.date === date)
      .map(
        ({ url, title, note }) =>
          `<li>${out(url, `<span class="title"><strong>${esc(title)}</strong><span class="stars">${esc(host(url))}</span></span><span class="text">${esc(note)}</span>`)}</li>`,
      )
      .join('')}</ul></section>`,
  )
  return `<main id="main"><div class="wrap">${title('Links', linksDescription)}</div>
<div class="shore"><div class="wrap sheet">${days.join('')}</div></div></main>`
}
