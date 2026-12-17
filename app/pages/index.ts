import { useData, useHead } from '@hamur/adapter-html'
import { about } from '../components/about.ts'
import { pageHead } from '../components/head.ts'
import { hero } from '../components/hero.ts'
import { libraries } from '../components/libraries.ts'
import { products } from '../components/products.ts'
import { upstream } from '../components/upstream.ts'
import { rootMeta } from '../../src/data/seo.ts'
import { pageScript } from '../../modules/compat.ts'
import home from '../scripts/home.ts?script'

export default function Home(): string {
  pageHead(rootMeta())
  useHead({ script: [pageScript(home)] })
  const { log } = useData<'index'>()
  return `<main id="main">${[hero(), products(), libraries(), upstream(), about(log)].join('\n')}</main>`
}
