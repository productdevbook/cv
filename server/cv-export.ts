import {
  contributions,
  education,
  featuredProjects,
  organizations,
  products,
  profile,
  reach,
  skills,
  spokenLanguages,
  workExperience,
} from '../src/data/cv.ts'
import { ORIGIN } from '../src/data/seo.ts'

/* The CV for machines and terminals: the same data, no layout. */

function period(text: string) {
  const [start, end] = text.split(/\s*[—–-]\s*/)
  return { startDate: start?.trim(), ...(end && !/present/i.test(end) ? { endDate: end.trim() } : {}) }
}

const github = `https://github.com/${profile.github}`
const x = `https://x.com/${profile.twitter}`

/* https://jsonresume.org/schema */
export function cvJson() {
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: profile.name,
      label: profile.title,
      email: profile.email,
      url: ORIGIN,
      image: profile.avatarUrl,
      summary: profile.summary,
      profiles: [
        { network: 'GitHub', username: profile.github, url: github },
        { network: 'X', username: profile.twitter, url: x },
      ],
    },
    work: workExperience.map((job) => ({
      name: job.company ?? profile.name,
      position: job.title,
      ...period(job.period),
      summary: job.description,
      highlights: job.highlights,
    })),
    volunteer: organizations.map((org) => ({
      organization: org.name,
      position: org.role,
      url: org.url,
      highlights: contributions
        .filter((c) => c.org.toLowerCase() === org.url.split('/').pop()!.toLowerCase())
        .map((c) => `${c.org}/${c.repo}: ${c.prs.length} merged pull request${c.prs.length === 1 ? '' : 's'}`),
    })),
    education: education.map((e) => ({ institution: e.institution, studyType: e.degree })),
    skills: [
      ...skills.languages.map((l) => ({ name: l.name, level: l.level })),
      { name: 'Frontend', keywords: skills.frontend },
      { name: 'Backend', keywords: skills.backend },
      { name: 'Tools', keywords: skills.tools },
      { name: 'Auth', keywords: skills.auth },
      { name: 'Databases', keywords: skills.databases },
    ],
    languages: spokenLanguages.map((l) => ({
      language: l.name,
      fluency: l.level ?? `${l.written} written, ${l.speaking} spoken`,
    })),
    projects: [
      ...products.map((p) => ({
        name: p.name,
        description: p.tagline,
        url: p.url,
        ...(p.sites && { highlights: p.sites.map((site) => site.url) }),
        type: 'application',
      })),
      ...featuredProjects.map((p) => ({
        name: p.name,
        description: p.description,
        url: p.url,
        keywords: [p.language],
        type: 'library',
      })),
    ],
    meta: { canonical: `${ORIGIN}/cv.json`, lastModified: new Date().toISOString().slice(0, 10) },
  }
}

const WIDTH = 80

function wrap(text: string, indent = '') {
  const lines: string[] = []
  let line = indent
  for (const word of text.split(/\s+/)) {
    if (line.trim() && (line + ' ' + word).length > WIDTH) {
      lines.push(line)
      line = indent + word
    } else line = line.trim() ? `${line} ${word}` : indent + word
  }
  if (line.trim()) lines.push(line)
  return lines.join('\n')
}

function heading(text: string) {
  return `\n${text.toUpperCase()}\n${'-'.repeat(text.length)}\n`
}

function row(left: string, right: string) {
  const gap = Math.max(2, WIDTH - left.length - right.length)
  return left + ' '.repeat(gap) + right
}

export function cvText() {
  const out: string[] = []
  out.push(row(profile.name, ORIGIN.replace('https://', '')))
  out.push(profile.title)
  out.push('='.repeat(WIDTH))
  out.push(wrap(profile.seeking))
  out.push(profile.email, github, x)

  out.push(heading('In numbers'))
  for (const r of reach) out.push(row(`  ${r.figure}`, r.of).slice(0, WIDTH))

  out.push(heading('Products'))
  for (const p of products) {
    const urls = p.sites?.map((site) => site.url) ?? [p.url]
    out.push(row(`  ${p.name}`, urls.map((url) => url.replace('https://', '')).join(', ')))
    out.push(wrap(p.tagline, '    '))
  }

  out.push(heading('Open source'))
  for (const p of featuredProjects) {
    out.push(row(`  ${p.name}`, `${p.stars.toLocaleString('en-US')} stars`))
    out.push(wrap(p.description, '    '))
  }

  out.push(heading('Upstream'))
  for (const c of [...contributions].sort((a, b) => b.prs.length - a.prs.length))
    out.push(row(`  ${c.org}/${c.repo}`, `${c.prs.length} merged`))

  out.push(heading('History'))
  for (const job of workExperience) {
    out.push(row(`  ${job.title}`, job.period))
    out.push(wrap(job.description, '    '))
  }

  out.push(heading('Skills'))
  for (const l of skills.languages) out.push(row(`  ${l.name}`, l.level))
  for (const [group, items] of [
    ['Frontend', skills.frontend],
    ['Backend', skills.backend],
    ['Tools', skills.tools],
    ['Auth', skills.auth],
    ['Databases', skills.databases],
  ] as const)
    out.push(wrap(`${group}: ${items.join(', ')}`, '  '))

  out.push(heading('Languages'))
  for (const l of spokenLanguages)
    out.push(row(`  ${l.name}`, l.level ?? `${l.written} written, ${l.speaking} spoken`))

  out.push(heading('Education'))
  for (const e of education) out.push(row(`  ${e.institution}`, e.note ? `${e.degree} (${e.note})` : e.degree))

  out.push('')
  out.push(wrap(`Also as JSON Resume: ${ORIGIN}/cv.json`))
  return out.join('\n') + '\n'
}
