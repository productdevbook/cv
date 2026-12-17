export const profile = {
  name: 'Wind',
  handle: 'productdevbook',
  title: 'Full Stack Developer & Open Source Maintainer',
  seeking: 'Looking for a permanent full stack role.',
  email: 'hi@productdevbook.com',
  twitter: 'productdevbook',
  github: 'productdevbook',
  avatarUrl: 'https://avatars.githubusercontent.com/u/38668796?v=4',
  summary:
    'Open source developer with 10,800+ stars across 160+ repositories. Contributor to Nuxt, H3 and Nitro. Building developer tools, libraries, and native macOS applications.',
}

export interface Shot {
  src: string
  width: number
  height: number
  alt: string
}

export interface Product {
  id: string
  name: string
  means?: string
  tagline: string
  description: string
  /* Shorter, for the building picker on the hero. */
  pitch?: string
  url: string
  shot?: Shot
  /* A product that lives at more than one address. */
  sites?: { url: string; caption: string; shot: Shot }[]
}

export const products: Product[] = [
  {
    id: 'hamur',
    name: 'Hamur',
    means: 'dough',
    tagline: 'Headless UI components and a full-stack web framework for Bun.',
    description:
      'Headless UI components and a full-stack web framework for Bun. One core each, with a thin layer for React, Vue, Svelte, Angular, Solid and HTML.',
    pitch:
      'Headless UI components and a full-stack web framework for Bun. One core each, under React, Vue, Svelte, Angular, Solid and HTML.',
    url: 'https://hamur.dev',
    sites: [
      {
        url: 'https://server.hamur.dev',
        caption: 'The framework. Pages, layouts, loaders and a server folder, with zero runtime dependencies.',
        shot: {
          src: '/products/hamur/server.webp',
          width: 1440,
          height: 900,
          alt: 'The server.hamur.dev home page: a full-stack web framework for Bun',
        },
      },
      {
        url: 'https://hamur.dev',
        caption: 'The components. Accessible, unstyled parts for five frameworks and the web platform.',
        shot: {
          src: '/products/hamur/ui.webp',
          width: 1440,
          height: 900,
          alt: 'The hamur.dev home page: unstyled UI components for every framework',
        },
      },
    ],
  },
  {
    id: 'liman',
    name: 'Liman',
    means: 'harbour',
    tagline: 'Android emulators and devices, at home on your Mac.',
    description:
      'Android emulators and devices, at home on your Mac. $39 once, for three Macs, with a 14-day trial.',
    pitch:
      'Native macOS app for Android emulators and devices. Test calls, SMS, sensors and GPS routes from one window.',
    url: 'https://liman.productdevbook.com',
    shot: {
      src: '/products/liman/device.webp',
      width: 2410,
      height: 1376,
      alt: 'Liman running a Pixel 9 emulator with its settings panel open',
    },
  },
  {
    id: 'yuva',
    name: 'Yuva',
    means: 'nest',
    tagline: 'One open-source inbox for e-mail, live chat and in-app messages.',
    description:
      'One open-source inbox for e-mail, live chat and in-app messages. Self-hosted, one Go binary with Postgres.',
    url: 'https://useyuva.com',
    shot: {
      src: '/products/yuva/thread-light.webp',
      width: 1440,
      height: 900,
      alt: 'A conversation thread in the Yuva inbox',
    },
  },
  {
    id: 'ova',
    name: 'ova',
    means: 'plain',
    tagline: 'See exactly which apps eat your bandwidth.',
    description:
      'See exactly which apps eat your bandwidth. A macOS menu bar app; nothing leaves your machine.',
    url: 'https://ova.productdevbook.com',
    shot: {
      src: '/products/ova/popover-today-dark.webp',
      width: 680,
      height: 1080,
      alt: 'Ova showing traffic per app from the menu bar',
    },
  },
  {
    id: 'prodid',
    name: 'prodid',
    tagline: 'A barcode is not a product. prodid is.',
    description:
      'A barcode is not a product. prodid is. An open identity for every physical product, and every fact about it names the source that said it.',
    url: 'https://prodid.org',
    shot: {
      src: '/products/prodid/home-dark.webp',
      width: 1440,
      height: 720,
      alt: 'The prodid.org homepage resolving a barcode to a product record',
    },
  },
]

export interface Project {
  name: string
  description: string
  stars: number
  language: string
  url: string
  highlight?: boolean
  /* Most of these are named after ordinary Turkish things, and the word usually
     describes the library. Set where the name is Turkish. */
  means?: string
}

export const featuredProjects: Project[] = [
  {
    name: 'Port Killer',
    description: 'Watches ports, manages Kubernetes port forwards and Cloudflare Tunnels.',
    stars: 5106,
    language: 'Swift',
    url: 'https://github.com/productdevbook/port-killer',
    highlight: true,
  },
  {
    name: 'Hucre',
    means: 'cell',
    description: 'Spreadsheet engine. Reads and writes XLSX, CSV and ODS, with streaming.',
    stars: 2239,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/hucre',
  },
  {
    name: 'Etiket',
    means: 'label',
    description: 'Barcode and QR code generator, SVG and PNG. 40+ formats.',
    stars: 471,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/etiket',
  },
  {
    name: 'NitroPing',
    description: 'Self-hosted push notifications.',
    stars: 338,
    language: 'Vue',
    url: 'https://github.com/productdevbook/nitroping-push',
  },
  {
    name: 'UNEmail',
    description: 'SES, Resend, SMTP and HTTP mail behind one interface.',
    stars: 297,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/unemail',
  },
  {
    name: 'Nitro GraphQL',
    description: 'GraphQL servers in Nitro, types generated.',
    stars: 128,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/nitro-graphql',
  },
  {
    name: 'Sumak',
    means: 'sumac',
    description: 'Type-safe SQL query builder for PostgreSQL, MySQL and SQLite.',
    stars: 127,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/sumak',
  },
  {
    name: 'TipTap Shadcn Vue',
    description: 'Rich text editor components.',
    stars: 109,
    language: 'Vue',
    url: 'https://github.com/productdevbook/tiptap-shadcn-vue',
  },
  {
    name: 'Ceviz',
    means: 'walnut',
    description: 'Scans a codebase and finds the performance issues that slow the application down.',
    stars: 97,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/ceviz',
  },
  {
    name: 'Cizgile',
    description: 'URL slug engine. RFC 3986 and 3987, transliteration for seven scripts.',
    stars: 98,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/cizgile',
    means: 'draw lines',
  },
  {
    name: 'Misina',
    means: 'fishing line',
    description: 'Fetch-first HTTP client. Hooks, retry, cache, cookies, SSE.',
    stars: 78,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/misina',
  },
  {
    name: 'Portakal',
    means: 'orange',
    description: 'Printer language SDK. ZPL, TSC, EPL, ESC/POS and five more behind one API.',
    stars: 69,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/portakal',
  },
  {
    name: 'UNAdapter',
    description: 'One adapter layer for any database.',
    stars: 59,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/unadapter',
  },
  {
    name: 'Pencere',
    means: 'window',
    description: 'Lightbox for images, video and iframes. Native View Transitions.',
    stars: 47,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/pencere',
  },
  {
    name: 'Ahize',
    means: 'receiver',
    description: 'Live-chat and customer-support widget SDK. 18 providers behind one API.',
    stars: 40,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/ahize',
  },
  {
    name: 'Silgi',
    means: 'eraser',
    description: 'End-to-end type-safe RPC for TypeScript. Compiled pipelines, every runtime.',
    stars: 35,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/silgi',
  },
  {
    name: 'Nabiz',
    description: 'Self-hosted status page. One Cloudflare Worker, a probe a minute.',
    stars: 37,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/nabiz',
    means: 'pulse',
  },
  {
    name: 'SUFetch',
    description: 'Type-safe OpenAPI clients with MCP server for AI-driven API exploration.',
    stars: 18,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/sufetch',
  },
  {
    name: 'Yuva',
    means: 'nest',
    description:
      'Customer messaging for teams with many products: e-mail, live chat and in-app conversations in one inbox.',
    stars: 15,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/yuva',
  },
  {
    name: 'Devir',
    means: 'cycle',
    description: 'Terminal UI for running several dev services at once, with coloured logs.',
    stars: 11,
    language: 'Go',
    url: 'https://github.com/productdevbook/devir',
  },
  {
    name: 'iPhone Audio',
    description:
      "macOS menu bar app that plays the iPhone's sound on the Mac's headphones, over a USB cable.",
    stars: 1,
    language: 'Swift',
    url: 'https://github.com/productdevbook/iphone-audio',
  },
  {
    name: 'prodid',
    description: 'An open identity and data layer for every physical product. Spec and resolver at prodid.org.',
    stars: 2,
    language: 'TypeScript',
    url: 'https://github.com/productdevbook/prodid',
  },
]

export interface Contribution {
  repo: string
  org: string
  stars: number
  prs: { title: string; type: 'feat' | 'fix' | 'refactor' | 'docs' }[]
  url: string
}

export const contributions: Contribution[] = [
  {
    repo: 'nuxt',
    org: 'nuxt',
    stars: 60954,
    url: 'https://github.com/nuxt/nuxt',
    prs: [
      { title: 'Configure hmr port for server build', type: 'fix' },
      { title: 'Update middleware and layouts type declarations', type: 'fix' },
      { title: 'Initialize tsconfig paths in addTemplate if undefined', type: 'fix' },
      { title: 'Only strip supported extensions when generating import types', type: 'fix' },
      { title: 'Strip extensions only for existing files', type: 'fix' },
      { title: 'Exclude nitro output dir from type checking', type: 'fix' },
      { title: 'Clean up pr cache when it is merged', type: 'refactor' },
      { title: 'Update issue template with nuxt 3', type: 'docs' },
    ],
  },
  {
    repo: 'toon',
    org: 'toon-format',
    stars: 25506,
    url: 'https://github.com/toon-format/toon',
    prs: [
      { title: 'Handle empty list items and nested objects in list items', type: 'fix' },
    ],
  },
  {
    repo: 'Nitro',
    org: 'nitrojs',
    stars: 11290,
    url: 'https://github.com/nitrojs/nitro',
    prs: [
      { title: 'Load dot env in preview mode', type: 'feat' },
      { title: 'Enable allowImportingTsExtensions and strict ts flags', type: 'feat' },
      { title: 'Enable strict: true for typescript defaults', type: 'feat' },
      { title: 'Enable allowImportingTsExtensions by default', type: 'feat' },
      { title: 'Send full-reload to server', type: 'fix' },
      { title: 'Fix file extension stripping in writeTypes function', type: 'fix' },
      { title: 'Improve DeepPartial type definition', type: 'refactor' },
      { title: 'Use toExports util from unimport', type: 'refactor' },
      { title: 'Remove legacyExternals config', type: 'docs' },
    ],
  },
  {
    repo: 'H3',
    org: 'h3js',
    stars: 5463,
    url: 'https://github.com/h3js/h3',
    prs: [
      { title: 'Add setServerTiming and withServerTiming utils', type: 'feat' },
      { title: 'Add getValidatedCookies utility', type: 'feat' },
      { title: 'Add removeRoute', type: 'feat' },
      { title: 'Add redirectBack utility', type: 'feat' },
      { title: 'Experimental defineRoute', type: 'feat' },
      { title: 'Export more types', type: 'feat' },
      { title: 'Warn when credentials used with wildcard CORS options', type: 'refactor' },
      { title: 'Remove implicit event handler conversion warning', type: 'refactor' },
      { title: 'Align jsdocs with getRequestHost', type: 'refactor' },
      { title: 'Cancel stream reader when body size limit exceeded', type: 'fix' },
      { title: 'Use deleteChunkedCookie in clearSession', type: 'fix' },
      { title: 'Resolve duplicate status lookup in HTTPError constructor', type: 'fix' },
      { title: 'Mark writer as closed on write failure', type: 'fix' },
      { title: 'Escape HTML special characters in redirect body', type: 'fix' },
      { title: 'Fix migration guide signatures and cookie JSDoc', type: 'docs' },
      { title: 'Replace deprecated v1 createRouter/router.use with v2', type: 'docs' },
      { title: 'Fix incorrect code examples in guides', type: 'docs' },
      { title: 'Add erasableSyntaxOnly compiler option', type: 'refactor' },
    ],
  },
  {
    repo: 'taze',
    org: 'antfu-collective',
    stars: 4293,
    url: 'https://github.com/antfu-collective/taze',
    prs: [
      { title: 'Add support for peerDependencies in update process', type: 'feat' },
    ],
  },
  {
    repo: 'Nuxt Content',
    org: 'nuxt',
    stars: 3673,
    url: 'https://github.com/nuxt/content',
    prs: [
      { title: 'Update import path for shiki languages', type: 'feat' },
      { title: 'Improve websocket and watcher cleanup handling', type: 'fix' },
      { title: 'Update shiki url in readme', type: 'docs' },
    ],
  },
  {
    repo: 'unstorage',
    org: 'unjs',
    stars: 2655,
    url: 'https://github.com/unjs/unstorage',
    prs: [
      { title: 'Allow @capacitor/preferences v8 in peer dependencies', type: 'fix' },
    ],
  },
  {
    repo: 'srvx',
    org: 'h3js',
    stars: 873,
    url: 'https://github.com/h3js/srvx',
    prs: [
      { title: 'Add erasableSyntaxOnly option to compiler options', type: 'refactor' },
    ],
  },
  {
    repo: 'uqr',
    org: 'unjs',
    stars: 773,
    url: 'https://github.com/unjs/uqr',
    prs: [
      { title: 'Add alternatives section', type: 'docs' },
    ],
  },
  {
    repo: 'rou3',
    org: 'h3js',
    stars: 758,
    url: 'https://github.com/h3js/rou3',
    prs: [
      { title: 'Export MatchedRoute type', type: 'feat' },
    ],
  },
  {
    repo: 'MDC',
    org: 'nuxt-content',
    stars: 400,
    url: 'https://github.com/nuxt-content/mdc',
    prs: [
      { title: 'Import bundledLanguagesInfo directly from shiki', type: 'fix' },
      { title: 'Simplify filename regex in parseThematicBlock function', type: 'fix' },
      { title: 'Refactor imports for Shiki', type: 'refactor' },
    ],
  },
  {
    repo: 'module-builder',
    org: 'nuxt',
    stars: 277,
    url: 'https://github.com/nuxt/module-builder',
    prs: [
      { title: 'Add support for type exports in module re-exports', type: 'feat' },
    ],
  },
  {
    repo: 'apiful',
    org: 'johannschopplich',
    stars: 102,
    url: 'https://github.com/johannschopplich/apiful',
    prs: [
      { title: 'Update OpenAPI type helpers for improved intuitiveness', type: 'refactor' },
      { title: 'Unbundle build', type: 'refactor' },
      { title: 'Migrate TS setup to isolatedDeclarations', type: 'refactor' },
      { title: 'Enhance type safety for HTTP methods in path parameters', type: 'fix' },
      { title: 'Helpers for Type Inference from API Endpoints', type: 'feat' },
      { title: 'Update package.json import to use dynamic import syntax', type: 'refactor' },
      { title: 'Upgrade deps', type: 'refactor' },
    ],
  },
]

export const skills = {
  frontend: ['Vue.js', 'Nuxt', 'React', 'TailwindCSS', 'Pinia', 'TipTap', 'Shadcn'],
  backend: ['Nitro', 'GraphQL', 'h3', 'Node.js'],
  languages: [
    { name: 'TypeScript', level: 'Expert', color: 'ts' },
    { name: 'Vue / Nuxt', level: 'Expert', color: 'vue' },
    { name: 'Swift / SwiftUI', level: 'Advanced', color: 'swift' },
    { name: 'Go', level: 'Intermediate', color: 'go' },
    { name: 'Rust', level: 'Learning', color: 'rust' },
  ],
  tools: ['Vite', 'Vitest', 'Docker', 'Kubernetes', 'Cloudflare', 'GitHub Actions'],
  auth: ['Better Auth', 'Keycloak', 'OAuth'],
  databases: ['Drizzle', 'Prisma', 'MongoDB', 'Kysely'],
}

export interface WorkExperience {
  title: string
  /* The title as a sentence, for the page. */
  line: string
  company?: string
  period: string
  description: string
  highlights: string[]
}

export const workExperience: WorkExperience[] = [
  {
    title: 'Full Stack Developer & Open Source Maintainer',
    line: 'Full stack developer and open source maintainer',
    period: '2022 — Present',
    description: 'Building open source tools and libraries for the Vue/Nuxt ecosystem. Contributing to major projects including Nuxt, H3, and Nitro. Developing full stack applications. Seeking a full-time position.',
    highlights: ['10,800+ GitHub Stars', '120+ npm Packages', 'Nuxt/H3/Nitro Contributor', 'Vue/Nuxt Ecosystem'],
  },
  {
    title: 'Founder & Lead Developer',
    line: 'Founder and lead developer of a software company',
    company: 'Software Company',
    period: '2018 — 2022',
    description: 'Founded and led a software development company. Built web applications and digital solutions for businesses.',
    highlights: ['Full Stack Development', 'Team Leadership', 'Client Solutions'],
  },
  {
    title: 'Freelance Web Developer',
    line: 'Freelance web developer',
    period: '2014 — 2018',
    description: 'Freelance web development, building websites and web applications for various clients.',
    highlights: ['Web Development', 'Client Projects'],
  },
]

export interface Education {
  institution: string
  degree: string
  note?: string
}

export const education: Education[] = [
  { institution: 'University', degree: '1st Year', note: 'Dropout' },
  { institution: 'High School', degree: 'Diploma' },
]

export const spokenLanguages = [
  { name: 'Turkish', level: 'Native' },
  { name: 'English', written: 'Fluent', speaking: 'Intermediate' },
]

export const organizations = [
  { name: 'Nuxt', role: 'Contributor', url: 'https://github.com/nuxt' },
  { name: 'H3', role: 'Contributor', url: 'https://github.com/h3js' },
  { name: 'Nitro', role: 'Contributor', url: 'https://github.com/nitrojs' },
]

export interface Sponsor {
  login: string
  name: string
  avatarUrl?: string
  url?: string
  /* Recurring dollars a month; decides how many squares on the board carry their name. */
  monthly?: number
  /* A single payment rather than a standing one, so it holds no monthly squares. */
  oneTime?: number
  /* Given as a service rather than money, so it holds no monthly squares either. */
  inKind?: string
  source?: 'GitHub Sponsors' | 'Open Collective' | 'Claude for Open Source'
  date?: string
  isPrivate?: boolean
}

/* Snapshot from the public GitHub Sponsors profile on 2026-11-01. Amounts are
   intentionally only shown where they are public in the local funding record. */
export const sponsors: Sponsor[] = [
  {
    login: 'planmanager',
    name: 'PLANFRED GmbH',
    avatarUrl: 'https://avatars.githubusercontent.com/u/1764420?v=4',
    url: 'https://github.com/planmanager',
    source: 'GitHub Sponsors',
  },
  {
    login: 'ddloophq',
    name: 'DDLoop HQ',
    avatarUrl: 'https://avatars.githubusercontent.com/u/110884490?v=4',
    url: 'https://github.com/ddloophq',
    monthly: 50,
    source: 'GitHub Sponsors',
  },
  {
    login: 'smtplabs',
    name: 'SMTP Labs',
    avatarUrl: 'https://avatars.githubusercontent.com/u/89388475?v=4',
    url: 'https://github.com/smtplabs',
    monthly: 15,
    source: 'GitHub Sponsors',
  },
  {
    login: 'hudgeon',
    name: 'Doug Hudgeon',
    avatarUrl: 'https://avatars.githubusercontent.com/u/4327239?v=4',
    url: 'https://github.com/hudgeon',
    source: 'GitHub Sponsors',
  },
  {
    login: 'jasonvanguard',
    name: 'Jason Poulin',
    avatarUrl: 'https://avatars.githubusercontent.com/u/55339225?v=4',
    url: 'https://github.com/jasonvanguard',
    source: 'GitHub Sponsors',
  },
  {
    login: 'anthropic',
    name: 'Anthropic',
    avatarUrl: '/sponsors/claude.png',
    url: 'https://claude.ai',
    inKind: 'Claude Max 20x, six months',
    source: 'Claude for Open Source',
    date: 'September 11, 2026',
  },
]

/* Where the next library gets decided, in public. */
export const wishlist = {
  repo: 'productdevbook/dilek',
  url: 'https://github.com/productdevbook/dilek',
  newIssue: 'https://github.com/productdevbook/dilek/issues/new/choose',
  ranked: 'https://github.com/productdevbook/dilek/issues?q=is%3Aissue+is%3Aopen+sort%3Areactions-%2B1-desc',
}

export const funding = {
  url: 'https://github.com/sponsors/productdevbook',
  coveredPerMonth: 65,
  costs: [
    {
      item: 'Claude Max',
      amount: 200,
      note: 'Writes and reviews alongside me, every day.',
      coveredBy: 'Anthropic',
      until: 'March 2027',
    },
    { item: 'Codex', amount: 200, note: 'Second opinion on architecture and long refactors.' },
  ],
  oneOff: {
    item: 'A machine that can build them',
    note: 'The current one compiles Swift and Rust slower than it writes them.',
  },
}

export const repositories = 84

export const reach = [
  { figure: '10,810', of: `stars across ${repositories} repositories I maintain` },
  { figure: '120', of: 'packages published to npm' },
  { figure: '3', of: 'core teams: Nuxt, H3, Nitro' },
  { figure: '55', of: 'pull requests merged upstream' },
]
