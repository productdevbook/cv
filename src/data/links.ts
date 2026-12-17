export interface Link {
  date: string
  title: string
  url: string
  kind: 'site' | 'project' | 'account' | 'post'
  note: string
}

const added: Link[] = [
  { date: '2026-10-16', kind: 'project', title: 'upm', url: 'https://upm.sh/npm/vite?platform=linux-x64', note: 'A small npm package manager with no dependencies.' },
  { date: '2026-10-16', kind: 'project', title: 'Furifont', url: 'https://furifont.antfu.me/', note: "A font by Anthony Fu with the furigana built in." },
  { date: '2026-10-16', kind: 'post', title: 'Ghostty is leaving GitHub', url: 'https://mitchellh.com/writing/ghostty-leaving-github', note: 'Ghostty is moving off GitHub.' },
  { date: '2026-10-16', kind: 'site', title: 'Zed 1.0', url: 'https://zed.dev/blog/zed-1-0', note: 'The editor reached 1.0.' },
  { date: '2026-10-16', kind: 'project', title: 'fugleramme', url: 'https://github.com/arnegiacomo/fugleramme', note: 'An e-ink frame that hears birds and draws them as 1800s illustrations.' },
  { date: '2026-10-16', kind: 'site', title: 'Size of Life', url: 'https://neal.fun/size-of-life/', note: 'Every living thing on one scroll, from a virus to a blue whale.' },
  { date: '2026-10-16', kind: 'site', title: 'tonsky.me', url: 'https://tonsky.me/', note: "Nikita Prokopov's blog; the Tahoe icons piece." },
  { date: '2026-10-16', kind: 'post', title: 'What an unprocessed photo looks like', url: 'https://maurycyz.com/misc/raw_photo/', note: 'What the sensor records before a camera makes it look like a photo.' },
  { date: '2026-10-16', kind: 'post', title: 'Git commands I run before reading any code', url: 'https://piechowski.io/post/git-commands-before-reading-code/', note: 'Git commands to run before opening a file.' },
  { date: '2026-10-16', kind: 'site', title: 'Keep Android Open', url: 'https://keepandroidopen.org/', note: 'The campaign against Google requiring developer sign-up to sideload an app.' },
  { date: '2026-10-16', kind: 'project', title: 'longbridge/gpui-kit', url: 'https://github.com/longbridge/gpui-kit', note: 'UI components for desktop apps on GPUI.' },
  { date: '2026-10-16', kind: 'project', title: 'heygen-com/hyperframes', url: 'https://github.com/heygen-com/hyperframes', note: 'Video rendered from HTML.' },
  { date: '2026-10-16', kind: 'project', title: 'mksglu/context-mode', url: 'https://github.com/mksglu/context-mode', note: "Keeps tool output out of a coding agent's context." },
  { date: '2026-10-16', kind: 'account', title: '@mitchellh', url: 'https://github.com/mitchellh', note: 'Mitchell Hashimoto on GitHub.' },
]

export const links: Link[] = [...added].sort((a, b) => b.date.localeCompare(a.date))
