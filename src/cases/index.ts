import { genflow } from './genflow'
import { guilink } from './guilink'
import { hamlet } from './hamlet'
import { hoka } from './hoka'
import { music } from './music'
import { sales } from './sales'
import { testops } from './testops'
import type { Case } from './types'

export type { Case } from './types'
export const cases: Record<string, Case> = {
  guilink,
  testops,
  hamlet,
  hoka,
  genflow,
  'music-together': music,
  'sales-management': sales,
}
