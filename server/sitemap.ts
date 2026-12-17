import { queryCollection } from '@hamur/content/query'
import { defineHandler } from 'hamur/server'
import type { SitemapEntry } from '@hamur/seo'
import { links } from '../src/data/links.ts'

/* The pages are found by crawling; their dates are not. */
export const sitemap = defineHandler({
  route: '/_sitemap/site',
  method: 'GET',
  async handler(): Promise<SitemapEntry[]> {
    const log = await queryCollection('log').select('path', 'date').all()
    return [
      { loc: '/', lastmod: log[0]?.date },
      { loc: '/log', lastmod: log[0]?.date },
      { loc: '/links', lastmod: links[0]?.date },
      ...log.map(({ path, date }) => ({ loc: path, lastmod: date })),
    ]
  },
})
