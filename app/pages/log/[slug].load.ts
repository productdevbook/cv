import type { Load } from 'hamur/app'
import { queryCollectionItemSurroundings } from '@hamur/content/query'

export const load = (async ({ params }) => {
  const [later, earlier] = await queryCollectionItemSurroundings('log', `/log/${String(params.slug)}`, {
    fields: ['title', 'description', 'date', 'readingTime', 'drawing'],
  })
  return { later, earlier }
}) satisfies Load
