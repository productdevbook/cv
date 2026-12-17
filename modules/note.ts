import { defineModule } from 'hamur/kit'
import { profile } from '../src/data/cv.ts'

/* For whoever reads the source before the page. */
const NOTE = `<!--
  ${profile.name}. ${profile.title}.
  ${profile.seeking} ${profile.email}
  The CV is also at /cv.txt and /cv.json, if you would rather read it here.
-->`

export default defineModule({
  meta: { name: 'source-note' },
  setup(_options, hamur) {
    hamur.hooks.hook('prerender:page', (page) => {
      if (typeof page.body !== 'string') return
      page.body = page.body.replace(/^<!doctype html>/i, (doctype) => `${doctype}\n${NOTE}\n`)
    })
  },
})
