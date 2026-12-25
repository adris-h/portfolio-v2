import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    projects: defineCollection({
      type: 'page',
      source: 'projects/*.md',
      schema: z.object({
        year: z.number(),
        tags: z.array(z.string()).default([]),
        url: z.string().optional(),
        site: z.string().optional(),
        cover: z.string().optional(),
        order: z.number().default(0),
      }),
    }),
  },
})
