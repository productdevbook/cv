import { featuredProjects, reach, repositories, wishlist, type Project } from '../../src/data/cv.ts'
import { esc, out } from './html.ts'
import { scene } from './scene.ts'

const DRAWN = ['etiket', 'ceviz', 'misina', 'devir']
const LISTED = 12

/* The name as it is typed: Nitro GraphQL is nitro-graphql. */
const typed = (name: string) => name.toLowerCase().replaceAll(' ', '-')

const stars = (project: Project) => `<span class="stars">${project.stars.toLocaleString('en-US')} ★</span>`

const text = ({ means, description }: Project) =>
  `<span class="text">${means ? `<strong>${esc(means)}.</strong> ` : ''}${esc(description)}</span>`

const title = (project: Project) =>
  `<span class="title"><strong>${esc(typed(project.name))}</strong>${stars(project)}</span>`

export function libraries() {
  const ranked = [...featuredProjects].sort((a, b) => b.stars - a.stars)
  const big = ranked.slice(0, 2)
  const drawn = ranked.filter((project) => DRAWN.includes(typed(project.name)))
  const listed = ranked.filter((project) => !big.includes(project) && !drawn.includes(project)).slice(0, LISTED)
  const [stars, packages] = reach
  return `<section id="libraries" class="shore"><div class="wrap band">
<div class="intro"><h2>Libraries</h2><p>${stars!.figure} stars across ${repositories} repositories, ${packages!.figure} packages on npm. Most are named after ordinary Turkish things.</p></div>
<div class="big">${big.map((p) => out(p.url, title(p) + text(p))).join('')}</div>
<div class="drawn">${drawn.map((p) => out(p.url, scene(typed(p.name)) + title(p) + text(p))).join('')}</div>
<ul class="listed">${listed.map((p) => `<li>${out(p.url, title(p) + text(p))}</li>`).join('')}</ul>
<p class="ask">Missing one? ${out(wishlist.newIssue, 'Ask for a library')}</p>
<div class="skyline">${['light', 'dark']
    .map(
      (scheme) =>
        `<img class="${scheme === 'light' ? 'day-only' : 'night-only'}" src="/hero/skyline-${scheme}.webp" alt="My contribution graph, raised into a skyline" width="2048" height="256" loading="lazy">`,
    )
    .join('')}</div>
</div></section>`
}
