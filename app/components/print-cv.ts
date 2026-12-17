import { qrcode } from 'etiket/qr'
import {
  contributions,
  education,
  featuredProjects,
  organizations,
  profile,
  skills,
  spokenLanguages,
  workExperience,
} from '../../src/data/cv.ts'
import { esc } from './html.ts'

const stars = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)

const technologies = [
  ['Frontend', skills.frontend],
  ['Backend', skills.backend],
  ['Auth', skills.auth],
  ['Databases', skills.databases],
  ['Tools', skills.tools],
] as const

const each = <T>(list: readonly T[], row: (item: T) => string) => list.map(row).join('')

/* One sheet of A4 that only a printer sees. */
export function printCv() {
  const qr = qrcode(`https://github.com/${profile.github}`, { size: 64, margin: 1, ecLevel: 'M', dotType: 'rounded' })
  return `<div class="print-cv">
<header class="pcv-header"><div class="pcv-header-left"><h1>${esc(profile.name)}</h1><p class="pcv-title">${esc(profile.title)}</p></div>
<div class="pcv-header-right"><div class="pcv-contact-info"><span>${profile.email}</span><span>github.com/${profile.github}</span><span>@${profile.twitter}</span></div><div class="pcv-qr">${qr}</div></div></header>
<div class="pcv-line"></div>
<p class="pcv-summary">${esc(profile.summary)}</p>
<div class="pcv-line"></div>
<div class="pcv-body"><div class="pcv-left">
<section><h2>Skills</h2><div class="pcv-skill-list">${each(skills.languages, ({ name, level }) => `<div class="pcv-skill-item"><span class="pcv-skill-name">${esc(name)}</span><span class="pcv-skill-level">${esc(level)}</span></div>`)}</div></section>
<section><h2>Technologies</h2><div class="pcv-tech-stack">${each(technologies, ([label, items]) => `<div class="pcv-tech-group"><span class="pcv-tech-label">${label}</span><span class="pcv-tech-items">${esc(items.join(', '))}</span></div>`)}</div></section>
<section><h2>Languages</h2><div class="pcv-spoken">${each(spokenLanguages, ({ name, level, written, speaking }) => `<div class="pcv-spoken-item"><span class="pcv-spoken-name">${esc(name)}</span><span class="pcv-spoken-detail">${esc(level ?? `Written ${written}, Speaking ${speaking}`)}</span></div>`)}</div></section>
<section><h2>Education</h2><div class="pcv-edu-list">${each(education, ({ institution, degree, note }) => `<div class="pcv-edu-item"><span class="pcv-edu-name">${esc(institution)}</span><span class="pcv-edu-detail">${esc(note ? `${degree} · ${note}` : degree)}</span></div>`)}</div></section>
<section><h2>Organizations</h2><div class="pcv-org-list">${each(organizations, ({ name }) => `<span class="pcv-org-item">${esc(name)}</span>`)}</div></section>
</div><div class="pcv-right">
<section><h2>Experience</h2><div class="pcv-exp-list">${each(workExperience, ({ title, company, period, description }) => `<div class="pcv-exp"><strong class="pcv-exp-title">${esc(title)}</strong><div class="pcv-exp-meta">${company ? `<span>${esc(company)}</span><span class="pcv-meta-sep">·</span>` : ''}<span>${esc(period)}</span></div><p class="pcv-desc">${esc(description)}</p></div>`)}</div></section>
<section><h2>Featured Projects</h2><div class="pcv-project-grid">${each(featuredProjects, (p) => `<div class="pcv-project"><span class="pcv-proj-name">${esc(p.name)}</span><span class="pcv-proj-detail">${stars(p.stars)} ★ · ${p.language}</span></div>`)}</div></section>
<section><h2>Open Source Contributions</h2><div class="pcv-contrib-grid">${each(contributions.slice(0, 6), (c) => `<div class="pcv-contrib"><span class="pcv-contrib-name">${c.org}/${c.repo}</span><span class="pcv-contrib-detail">${c.prs.length} PRs · ${stars(c.stars)} ★</span></div>`)}</div></section>
</div></div></div>`
}
