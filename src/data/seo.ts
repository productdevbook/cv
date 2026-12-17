import { profile, reach, skills } from './cv.ts'

/* One source for what the pages say about themselves; app/components/head.ts writes it. */
export const ORIGIN = 'https://productdevbook.com'

export interface PageMeta {
  title: string
  description: string
  image: string
  article?: { date: string; tags: string[] }
  jsonLd: { '@type': string; [key: string]: unknown }
}

const person = {
  '@type': 'Person',
  name: profile.name,
  url: ORIGIN,
  image: profile.avatarUrl,
  email: profile.email,
  jobTitle: profile.title,
  sameAs: [`https://github.com/${profile.github}`, `https://x.com/${profile.twitter}`],
  knowsAbout: [...skills.languages.map((l) => l.name), ...skills.frontend, ...skills.backend],
}

export const logDescription = 'Things that broke, and what the logs actually said.'

export const linksDescription = 'Sites, accounts and projects worth a tab.'

export function rootMeta(): PageMeta {
  const [stars, packages, , prs] = reach
  return {
    title: `${profile.name} — ${profile.title}`,
    description: `${profile.title}. ${stars!.figure} ${stars!.of}, ${packages!.figure} ${packages!.of}, ${prs!.figure} ${prs!.of} to Nuxt, H3 and Nitro.`,
    image: '/og/index.png',
    jsonLd: { '@context': 'https://schema.org', ...person },
  }
}

export function logMeta(): PageMeta {
  return {
    title: `Log — ${profile.name}`,
    description: logDescription,
    image: '/og/log.png',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: `${profile.name}'s log`,
      url: `${ORIGIN}/log`,
      description: logDescription,
      author: person,
    },
  }
}

interface Written {
  path: string
  title: string
  description: string
  date: string
  tags: string[]
}

export const cardOf = (path: string) => `/og${path}.png`

export function entryMeta({ path, title, description, date, tags }: Written): PageMeta {
  const image = cardOf(path)
  return {
    title: `${title} — ${profile.name}`,
    description,
    image,
    article: { date, tags },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description,
      datePublished: date,
      url: `${ORIGIN}${path}`,
      image: `${ORIGIN}${image}`,
      keywords: tags.join(', '),
      author: person,
    },
  }
}

export function linksMeta(): PageMeta {
  return {
    title: `Links — ${profile.name}`,
    description: linksDescription,
    image: '/og/links.png',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${profile.name}'s links`,
      url: `${ORIGIN}/links`,
      description: linksDescription,
      author: person,
    },
  }
}
