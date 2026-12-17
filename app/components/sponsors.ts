import { funding, sponsors as list } from '../../src/data/cv.ts'
import { esc, out } from './html.ts'
import { scene } from './scene.ts'

export const sponsors = () => `<section class="sponsors"><div class="picture">${scene('sponsors')}</div>
<div class="beside"><div class="intro"><h2>Sponsors</h2><p>They keep the light on.</p></div>
<ul>${list.map(({ name, url }) => `<li>${url ? out(url, esc(name)) : esc(name)}</li>`).join('')}</ul>
<div>${out(funding.url, 'Sponsor the work', 'lamp')}</div></div></section>`
