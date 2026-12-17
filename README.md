# productdevbook.com

My site: a CV, a log and saved links. It stands at [productdevbook.com](https://productdevbook.com).

It is written in TypeScript on [Hamur](https://server.hamur.dev). A page is a function that returns a
string, the build writes files, and Cloudflare Pages serves them. Nothing hydrates; every page reads
and links without JavaScript.

## Run it

Needs [Bun](https://bun.sh) 1.4.5 or later.

```bash
bun install
bun run dev
```

| Command | What it does |
| --- | --- |
| `bun run dev` | Dev server |
| `bun run build` | Type-checks, then writes the site to `.output/public/` |
| `bun run typecheck` | Type-checks only |
| `bun run preview` | Serves the built site |

## Where things are

| Path | What |
| --- | --- |
| `src/data/` | The facts: `cv.ts`, `links.ts`, and the titles in `seo.ts` |
| `content/log/` | Log entries in Markdown, checked against `content.config.ts` |
| `app/` | Pages, components, styles and the browser scripts |
| `server/` | `/cv.txt`, `/cv.json`, the feed, and what the sitemap adds |
| `modules/` | Build steps: social cards, the note in the page source |
| `art/` | The island's buildings, modelled in Python and rendered with Blender |

## The same CV as text

[cv.txt](https://productdevbook.com/cv.txt), [cv.json](https://productdevbook.com/cv.json),
[llms.txt](https://productdevbook.com/llms.txt) and the log's [feed](https://productdevbook.com/log/feed.xml).

## License

[MIT](LICENSE). The fonts keep their own licenses, which sit beside them.
