import { esc } from './html.ts'

/* The top of a page that is not the CV. */
export const title = (heading: string, text: string) =>
  `<div class="title-block"><h1>${esc(heading)}</h1><p>${esc(text)}</p></div>`
