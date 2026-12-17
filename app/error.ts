import { useError, useHead } from '@hamur/adapter-html'
import { profile } from '../src/data/cv.ts'
import { scene } from './components/scene.ts'
import { shell } from './components/shell.ts'

export default function ErrorPage(): string {
  const status = useError()?.status ?? 500
  const text = status === 404 ? 'Nothing stands here.' : 'Something broke.'
  useHead({ title: `${status} — ${profile.name}`, meta: [{ name: 'robots', content: 'noindex' }] })
  return shell(
    '',
    `<main id="main" class="wrap adrift"><div><h1>${status}</h1><p>${text}</p></div>${scene('adrift', { eager: true })}</main>`,
  )
}
