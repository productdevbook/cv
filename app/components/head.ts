import { useHead, useRuntimeConfig, useSeoMeta } from '@hamur/adapter-html'
import { profile } from '../../src/data/cv.ts'
import type { PageMeta } from '../../src/data/seo.ts'

/* The site's address and name in hamur.config.ts give the canonical link, og:url, og:site_name and twitter:card. */
export function pageHead({ title, description, image, article, jsonLd }: PageMeta) {
  const cards = useRuntimeConfig().public.cards as Record<string, string>
  const url = `${image}?v=${cards[image]}`
  useSeoMeta({
    title,
    description,
    author: profile.name,
    robots: 'index, follow',
    ogTitle: title,
    ogDescription: description,
    ogLocale: 'en_US',
    ogImage: { url, width: 1200, height: 630, alt: title },
    twitterSite: `@${profile.twitter}`,
    twitterCreator: `@${profile.twitter}`,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: url,
    ...(article && { ogType: 'article' }),
  })
  useHead({
    meta: article && [
      { property: 'article:published_time', content: article.date },
      ...article.tags.map((tag) => ({ property: 'article:tag', content: tag })),
    ],
    link: [
      { rel: 'alternate', type: 'application/json', href: '/cv.json', title: 'CV as JSON Resume' },
      { rel: 'alternate', type: 'text/plain', href: '/cv.txt', title: 'CV as plain text' },
    ],
    jsonLd,
  })
}

export const feedLink = () =>
  useHead({
    link: [{ rel: 'alternate', type: 'application/rss+xml', href: '/log/feed.xml', title: `${profile.name}'s log` }],
  })
