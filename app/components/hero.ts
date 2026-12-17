import { products, profile, workExperience } from '../../src/data/cv.ts'
import { esc, host, out } from './html.ts'
import { scene } from './scene.ts'

/* Where each building's name stands, in percent of the island. */
const TAGS: Record<string, { at: [number, number]; start?: boolean }> = {
  hamur: { at: [30.2, 27.3] },
  yuva: { at: [45.5, 14.2] },
  ova: { at: [67.8, 35.6], start: true },
  liman: { at: [69.5, 80.4], start: true },
}

const buildings = Object.keys(TAGS).map((id) => products.find((product) => product.id === id)!)

/* Links down to the product; app/scripts/home.ts turns them into buttons. */
const pick = (id: string, name: string, rest: string) =>
  `<a href="#${id}" data-pick="${id}"${id === 'hamur' ? ' data-on' : ''} ${rest}>${esc(name)}</a>`

export function hero() {
  const tags = buildings
    .map(({ id, name }) => {
      const { at, start } = TAGS[id]!
      return pick(id, name, `class="pick tag${start ? ' tag-start' : ''}" style="left:${at[0]}%;top:${at[1]}%"`)
    })
    .join('')
  const pills = buildings.map(({ id, name }) => pick(id, name, 'class="pick"')).join('')
  const panels = buildings
    .map(({ id, name, means, pitch, description, url, sites }) => {
      const urls = [url, ...(sites ?? []).map((site) => site.url).filter((site) => site !== url)]
      return `<div data-panel="${id}"${id === 'hamur' ? '' : ' hidden'}><p class="name">${esc(name)} <span>${esc(means ?? '')}</span></p><p>${esc(pitch ?? description)}</p><div class="urls">${urls.map((u) => out(u, host(u))).join('')}</div></div>`
    })
    .join('')
  return `<section class="hero wrap">
<div class="lead"><div><h1>${esc(profile.name)}</h1><p>${esc(workExperience[0]!.line)}.</p></div>
<div class="hire"><p>${esc(profile.seeking)}</p><a class="lamp" href="mailto:${profile.email}">${profile.email}</a></div></div>
${scene('hero', { eager: true, extra: tags })}
<div class="pills">${pills}</div>
<div class="under"><div class="panels" aria-live="polite">${panels}</div>
<p>Every building is a product, standing where its Turkish name puts it. The tree, the windmill, the signpost and the rod are libraries.</p></div>
</section>`
}
