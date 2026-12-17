import { skills, spokenLanguages, workExperience } from '../../src/data/cv.ts'
import { links } from '../../src/data/links.ts'
import { linksDescription, logDescription } from '../../src/data/seo.ts'
import { esc, out } from './html.ts'
import { row, type Entry } from './log.ts'

const years = (period: string) => period.replace(' — Present', ', now').replace(' — ', ' to ')

const intro = (title: string, text: string) => `<div class="intro"><h2>${title}</h2><p>${esc(text)}</p></div>`

const history = () => `<div id="history">${intro('History', 'Where I have worked.')}<dl class="jobs">${workExperience
  .map(({ period, line }) => `<div><dt>${years(period)}</dt><dd>${esc(line)}</dd></div>`)
  .join('')}</dl></div>`

const levels = [
  ...skills.languages,
  ...spokenLanguages.map(({ name, level, written, speaking }) => ({
    name,
    level: level ?? `${written} written, ${speaking?.toLowerCase()} spoken`,
  })),
]

const known = () => `<div>${intro('Skills', 'What I work in, and what I speak.')}<dl class="levels">${levels
  .map(({ name, level }) => `<dt>${esc(name)}</dt><dd>${esc(level)}</dd>`)
  .join('')}</dl></div>`

const entries = (log: Entry[]) => `<div id="log">${intro('Log', logDescription)}<ul class="rows">${log
  .map((entry) => row(entry))
  .join('')}</ul><p class="all"><a href="/log">All entries</a></p></div>`

const tabs = () => `<div id="links">${intro('Links', linksDescription)}<ul class="tabs">${links
  .filter(({ kind }) => kind === 'project')
  .slice(0, 3)
  .map(({ url, title, note }) => `<li>${out(url, esc(title))} ${esc(note)}</li>`)
  .join('')}</ul><p class="all"><a href="/links">All links</a></p></div>`

export const about = (log: Entry[]) =>
  `<section class="shore"><div class="wrap about-grid">${history()}${known()}${entries(log)}${tabs()}</div></section>`
