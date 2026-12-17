import { defineCollection, defineContentConfig } from '@hamur/content'
import * as v from 'valibot'
import { drawingNames } from './app/components/drawing.ts'

/* YAML reads a bare date as a Date; everything here wants the day. */
const day = v.pipe(
  v.union([v.string(), v.date()]),
  v.transform((date) => (typeof date === 'string' ? date : date.toISOString().slice(0, 10))),
  v.isoDate(),
)

export default defineContentConfig({
  collections: {
    log: defineCollection({
      type: 'page',
      source: 'log/*.md',
      order: ['date', 'DESC'],
      schema: v.strictObject({
        title: v.string(),
        description: v.string(),
        date: day,
        tags: v.array(v.string()),
        drawing: v.optional(v.picklist(drawingNames), 'plot'),
        draft: v.optional(v.boolean()),
      }),
    }),
  },
})
