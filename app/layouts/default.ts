import type { HtmlProps } from '@hamur/adapter-html'
import { shell } from '../components/shell.ts'

export default function DefaultLayout({ route, children }: HtmlProps): string {
  return shell(route.path.replace(/(.)\/$/, '$1'), `${children ?? ''}`)
}
