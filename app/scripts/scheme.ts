const root = document.documentElement
const night = matchMedia('(prefers-color-scheme: dark)')

function apply(scheme: string) {
  root.dataset.scheme = scheme
  const sea = getComputedStyle(root).getPropertyValue('--sea').trim()
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')) {
    const own = meta.media.includes('dark') ? 'dark' : 'light'
    meta.dataset.own ??= meta.content
    meta.content = scheme === own ? meta.dataset.own : sea
  }
}

const saved = () => {
  try {
    return localStorage.getItem('scheme')
  } catch {
    /* Private mode. The choice simply will not survive the session. */
    return null
  }
}

night.addEventListener('change', () => {
  if (!saved()) apply(night.matches ? 'dark' : 'light')
})

document.querySelector('[data-scheme-flip]')?.addEventListener('click', () => {
  const next = root.dataset.scheme === 'dark' ? 'light' : 'dark'
  apply(next)
  try {
    localStorage.setItem('scheme', next)
  } catch {}
})

export {}
