import { useHead } from '@hamur/adapter-html'
import { profile } from '../../src/data/cv.ts'
import { esc } from './html.ts'
import { printCv } from './print-cv.ts'
import { sponsors } from './sponsors.ts'
import { pageScript } from '../../modules/compat.ts'
import scheme from '../scripts/scheme.ts?script'
import '../styles/main.css'

const SECTIONS = ['Products', 'Libraries', 'Upstream', 'History', 'Log', 'Links']

/* On the CV the menu moves down the page; Log and Links are pages of their own. */
function nav(path: string) {
  const home = path === '/'
  const links = SECTIONS.map((title) => {
    const id = title.toLowerCase()
    const page = id === 'log' || id === 'links'
    const href = page ? `/${id}` : home ? `#${id}` : `/#${id}`
    const current = !home && path === href ? ' aria-current="page"' : ''
    return `<a href="${href}"${current}>${title}</a>`
  })
  return (home ? links : [`<a href="/" class="home">${esc(profile.name)}</a>`, ...links]).join('')
}

export function shell(path: string, children: string) {
  const home = path === '/'
  useHead({
    htmlAttrs: { lang: 'en' },
    link: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=2' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.svg?v=2' },
      { rel: 'manifest', href: '/site.webmanifest' },
    ],
    meta: [
      { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#0E5468' },
      { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#07171F' },
    ],
    script: [
      {
        key: 'scheme',
        tagPriority: 'critical',
        innerHTML: () => {
          let saved: string | null = null
          try {
            saved = localStorage.getItem('scheme')
          } catch {}
          document.documentElement.dataset.scheme =
            saved === 'light' || saved === 'dark'
              ? saved
              : matchMedia('(prefers-color-scheme: dark)').matches
                ? 'dark'
                : 'light'
        },
      },
      pageScript(scheme),
    ],
  })
  /* Cloudflare hides what looks like an address behind a script, a unit name in a log included. */
  return `<!--email_off--><div class="screen">
<a class="skip" href="#main">Skip to the content</a>
<header class="top wrap"><nav aria-label="Sections">${nav(path)}</nav><button type="button" class="outline" data-scheme-flip><span class="day-only">Night</span><span class="night-only">Day</span></button></header>
${children}
<footer class="deep"><div class="wrap">${home ? sponsors() : ''}
<div class="contact"><p>Email reaches me.</p><a class="mail" href="mailto:${profile.email}">${profile.email}</a>
<div class="ways">${
    home ? '<button type="button" class="outline" data-print>Print this as a CV</button>' : ''
  }<a href="https://github.com/${profile.github}">GitHub</a><a href="https://x.com/${profile.twitter}">X</a><a href="https://github.com/${profile.github}/cv">Source of this site</a></div></div>
</div></footer>
</div>${home ? printCv() : ''}<!--/email_off-->`
}
