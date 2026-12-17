import { queryCollection } from '@hamur/content/query'
import { renderMarkdownAst } from 'hamur/markdown'
import { defineHandler, feed } from 'hamur/server'
import { profile } from '../src/data/cv.ts'
import { logDescription } from '../src/data/seo.ts'

/* The whole entry, so a reader never has to open the site. */
export const rss = defineHandler({
  route: '/log/feed.xml',
  method: 'GET',
  raw: true,
  handler: feed(async () => ({
    title: `${profile.name}'s log`,
    description: logDescription,
    link: '/log',
    language: 'en',
    items: (await queryCollection('log').all()).map(({ title, path, date, description, tags, body }) => ({
      title,
      link: path,
      published: date,
      description,
      categories: tags,
      content: renderMarkdownAst(body),
    })),
  })),
})
