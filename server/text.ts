import { defineHandler, setHeader } from 'hamur/server'
import { cvJson, cvText } from './cv-export.ts'
import { profile } from '../src/data/cv.ts'
import { ORIGIN } from '../src/data/seo.ts'

const PLAIN = 'text/plain; charset=utf-8'

export const resume = defineHandler({
  route: '/cv.json',
  method: 'GET',
  raw: true,
  handler(_, { event }) {
    setHeader(event, 'content-type', 'application/json; charset=utf-8')
    return `${JSON.stringify(cvJson(), null, 2)}\n`
  },
})

export const plain = defineHandler({
  route: '/cv.txt',
  method: 'GET',
  raw: true,
  handler(_, { event }) {
    setHeader(event, 'content-type', PLAIN)
    return cvText()
  },
})

export const humans = defineHandler({
  route: '/humans.txt',
  method: 'GET',
  raw: true,
  handler(_, { event }) {
    setHeader(event, 'content-type', PLAIN)
    return `/* TEAM */
  ${profile.name}: ${profile.title}
  Contact: ${profile.email}
  GitHub: github.com/${profile.github}
  X: @${profile.twitter}

/* SITE */
  Last update: ${new Date().toISOString().slice(0, 10)}
  Standards: HTML, CSS, TypeScript
  Framework: Hamur
  Fonts: Bricolage Grotesque
  Built at build time: resvg
`
  },
})

export const security = defineHandler({
  route: '/.well-known/security.txt',
  method: 'GET',
  raw: true,
  handler(_, { event }) {
    setHeader(event, 'content-type', PLAIN)
    /* RFC 9116 wants an expiry; a year out, renewed by every build. */
    return `Contact: mailto:${profile.email}
Expires: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()}
Preferred-Languages: en, tr
Canonical: ${ORIGIN}/.well-known/security.txt
`
  },
})
