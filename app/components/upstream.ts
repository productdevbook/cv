import { contributions } from '../../src/data/cv.ts'
import { esc, out } from './html.ts'

const slug = (url: string) => esc(new URL(url).pathname.slice(1))

export function upstream() {
  const ranked = [...contributions].sort((a, b) => b.prs.length - a.prs.length)
  const total = ranked.reduce((sum, { prs }) => sum + prs.length, 0)
  const most = ranked[0]!.prs.length
  const rows = ranked
    .filter(({ prs }) => prs.length > 1)
    .map(
      ({ url, prs }) =>
        `<li>${out(url, slug(url))}<span class="voyage" aria-hidden="true"><span class="wake" style="--share:${(prs.length / most).toFixed(3)}"></span><img src="/play/boat-0.webp" alt="" width="128" height="64" loading="lazy"></span><span class="count">${prs.length}</span></li>`,
    )
  const once = ranked.filter(({ prs }) => prs.length === 1).map(({ url }) => out(url, slug(url)))
  return `<section id="upstream"><div class="wrap band">
<div class="intro"><h2>Upstream</h2><p>${total} pull requests that left this harbour and were merged into other people's projects.</p></div>
<ul class="fleet">${rows.join('')}</ul>
<p class="once">One each: ${once.join(', ')}.</p>
</div></section>`
}
