export const esc = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const host = (url: string) => new URL(url).host.replace(/^www\./, '')

/* Someone else's site: give it its own tab rather than taking this one. */
export const out = (url: string, content: string, name = '') =>
  `<a href="${esc(url)}" target="_blank" rel="noopener"${name && ` class="${name}"`}>${content}</a>`
