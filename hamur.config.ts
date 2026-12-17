import { defineConfig } from 'hamur'
import content from '@hamur/content'
import fonts from '@hamur/fonts'
import image from '@hamur/image'
import seo from '@hamur/seo'
import cards from './modules/cards.ts'
import note from './modules/note.ts'
import { ORIGIN } from './src/data/seo.ts'
import { profile } from './src/data/cv.ts'

export default defineConfig(() => ({
  framework: 'html',
  preset: 'static',
  site: { url: ORIGIN, name: profile.name },
  app: {
    /* Nothing hydrates. The small scripts are named by the pages that need them. */
    scripts: false,
    /* Titles in src/data/seo.ts are whole; @hamur/seo would add the name again. */
    head: { titleTemplate: '%s' },
  },
  prerender: {
    format: 'file',
    routes: ['/', '/log', '/links', '/cv.txt', '/cv.json', '/humans.txt', '/.well-known/security.txt'],
  },
  hooks: {
    /* A section opens with `$ `. The stylesheet draws it, so ids and contents go without. */
    'content:file:beforeParse': ({ file }) => {
      file.body = file.body.replace(/^(##+) \$ /gm, '$1 ')
    },
  },
  use: [
    content({
      raw: true,
      llms: {
        title: profile.name,
        description: `${profile.title}. The CV as plain text: ${ORIGIN}/cv.txt`,
        sections: [{ title: 'Log', collection: 'log' }],
      },
    }),
    fonts({
      families: [
        {
          name: 'Bricolage Grotesque',
          src: './app/fonts/bricolage-grotesque-latin-opsz-normal.woff2',
          weights: ['200 800'],
          subsets: ['latin'],
          /* Preloaded, and never swapped in late: a page that loses the race keeps the fallback. */
          display: 'optional',
        },
      ],
    }),
    image({ format: ['webp'], quality: 82 }),
    seo({
      sitemap: {
        sources: ['/_sitemap/site'],
        exclude: ['/cv.txt', '/cv.json', '/humans.txt', '/.well-known/security.txt'],
      },
      linkChecker: { failOnError: true },
      schemaOrg: false,
    }),
    cards(),
    note(),
  ],
}))
