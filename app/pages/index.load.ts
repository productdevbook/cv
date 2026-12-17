import type { Load } from 'hamur/app'
import { entries } from '../components/log.ts'

export const load = (async () => ({ log: await entries().limit(3).all() })) satisfies Load
