# Working on this site

A personal site: a CV at `/`, a log at `/log`, saved links at `/links`. TypeScript on
[Hamur](https://server.hamur.dev) with its `html` adapter: a page is a function that returns a string, and
the build writes files. Cloudflare Pages serves `.output/public/`.
Read this before writing prose or code here, because both have a voice already and
the fastest way to make this site worse is to write around it.

## The voice

It is in the code comments. That is where to look when in doubt:

> Private mode. The choice simply will not survive the session.

> Trails rather than tracks: it should feel like something following, not a second pointer.

> Deliberately silent: the label changing is the feedback.

> A detent reads as mechanical only if it is noise; a pure tone reads as a beep.

> Someone else's site: give it its own tab rather than taking this one.

What those have in common:

- **Short.** One sentence, usually. Fragments are fine. `Private mode.` is a sentence here.
- **One reason, then stop.** State why the thing is the way it is and move on. Do not
  take a second lap to make sure the reader got it.
- **Concrete.** Cells, tabs, octets, beeps. Not "considerations" or "approaches".
- **Dry, with an angle.** Never a joke. Never chatty. But never neutral either.
- **Present tense, declarative.** The thing does this. Because of that.

## Tells to cut

These creep in, especially in longer prose. Cut them on sight:

- **The escalating triple.** "X, which meant Y, which meant Z." One clause is enough.
- **Aphorism at the end of a section.** If a paragraph has earned a conclusion, the
  reader already has it. Writing it out loud is the tell.
- **Balanced antithesis.** "Not a trophy. A liability." "Older and quieter than any of
  them." It scans as written rather than thought.
- **A lesson in every paragraph.** Most paragraphs should just report what happened.
- **Em-dash rhythm.** One or two per piece. Not one per paragraph.
- **Throat-clearing.** "It is worth noting", "The interesting part is", "What this means is".
- **Symmetry.** If two sentences in a row have the same shape, break one.

Prose here should read ragged in places. Uniform music is the giveaway.

## The log

Entries are markdown in `content/log/`; the file name is the URL. `content.config.ts` holds the
schema: title, description, date (`YYYY-MM-DD`), tags, and optionally `drawing` and `draft`. The build
fails on a field it does not know. `@hamur/content` parses and highlights them while it builds, and
works out the reading time; the browser gets finished HTML. The sitemap, `/log/feed.xml`, `/llms.txt`,
the Markdown copy at `/log/<slug>.md` and the social card follow from the file.

Markdown maps onto the site's vocabulary, so use it that way. `## $ journalctl -b -1 -e`
for a section, because headings here are shell prompts; the build takes the `$ ` off and the
stylesheet draws it, so it is in no id and no contents list. A fenced block is terminal
output; tag it `bash` when it is a command and leave it bare when it is raw output.
A blockquote is an aside. A two-column table with an empty header is a timeline.
`app/styles/log.css` styles all of it; add markdown, not components.

Every entry has a drawing: a small scene on sixteen tiles, named in its frontmatter, drawn as SVG in
`app/components/drawing.ts`. An entry that names none gets `plot`, four pegs and a string. To add one,
write it there from `block`, `onLeft`, `onRight`, `lying`, `shadows`, `bush` and `fence`: units are
tiles, `x` runs down and to the right, `y` down and to the left, `z` up, and what is further back is drawn
first. `thing` is also shown on one tile, in lists and on the island at `/log`, so it has to read
at 80 pixels; `yard` is only in the large one. What is lit goes in `light`, which night does not dim.
Stand it next to the house on `/` before calling it done.

An entry is a technical write-up, not a narrative. Structure it as symptom,
diagnosis, root cause, fix, verification, prevention, and let the section headings
say so. Do not write the sequence of what was tried in the order it was tried, do
not build to a reveal, and do not put the author in it any more than the facts
require. Someone arrives from a search engine with the same symptom; they need the
cause and the commands.

A wrong turn earns its place only when it is technically useful on its own — a
timeout that carries no information because of a firewall rule is worth a section,
because the next person will read the same timeout the same wrong way. Write it as
a fact about the system, not as something that happened to you.

Separate what is proven from what is inferred, explicitly. Logs that show a
component acted are proof. Logs that show a component was installed and a plausible
interval elapsed are not, and the entry says which it has. If nothing recorded the
cause, say that nothing recorded it.

Quote logs verbatim. Real output, not a reconstruction. Check every number against
the thing it came from before it goes in; a figure that was true at one moment
during an incident is not a figure about the incident. Prefer intervals that mean
something mechanically over wall-clock durations that only describe how long it
took someone to notice.

## Dependencies

The CV says, out loud, that these libraries ship with no transitive dependencies. The
line to hold is what reaches the browser, not what sits in `package.json`. Build-time
tooling is free: Hamur, its modules, valibot and resvg run during the build and none of them is
in the page. A runtime dependency has to earn its bytes, and "it would look
slightly better" does not — write the twenty lines instead.

Nothing hydrates. The scripts in `app/scripts/` are small, each page names its own, and every page
reads and links without them. If you add something, check `bun run build` before and after and know the number.

Hamur is pinned to an exact version. Its docs and types for that version are in `node_modules`; read
those, not memory. `modules/compat.ts` works around a fault in it; delete it when an upgrade lets the build pass without.

## Colour

Sea and shore. The tokens live in `app/styles/tokens.css`, day and night in one `light-dark()` each:
`sea`, `cell`, `deep`, `foam` and `soft` on the water, `shore`, `ink`, `muted` and `line` on land, the
greens `t0` to `t4`, `lit` and `shade` for tiles. `lamp` is the one warm colour and is rationed: the
button that asks for work, the glow at night, a lit screen. No other stylesheet names a new hue, syntax
highlighting included. The drawings carry their own paint, matched to the rendered buildings, and
night dims both with the same filter. Both schemes are real; check both.

## Code

Comments say why, never what. `esc` does not need a comment; a magic number does.
Prefer a plain function over a dependency, a design token over a hex value, and one file
per idea. `app/pages/` is the routes, with what a page loads in the `.load.ts` beside it; `app/components/`
returns HTML strings, so anything from data goes through `esc`; `src/data/` is the copy and the facts.
`server/` answers the text files, the feed and the sitemap, once, at build time. `modules/` is build steps.
Section ids in an entry are public addresses. Do not rename them.
