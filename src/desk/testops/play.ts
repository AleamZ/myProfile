import { products } from '../sales/store'

/** What a step can do, grouped by the layer of the shop it touches. */
export const LAYERS = {
  browser: ['open', 'cart', 'order', 'thanks'],
  api: ['api', 'total'],
  database: ['record', 'stock'],
} as const
export type Layer = keyof typeof LAYERS
export type Kind = (typeof LAYERS)[Layer][number]
export type Step = {
  id: number
  kind: Kind
  product: string
  qty: number
  status: number
  total: number
}
export const layerOf = (kind: Kind) =>
  (Object.keys(LAYERS) as Layer[]).find((layer) =>
    (LAYERS[layer] as readonly Kind[]).includes(kind),
  )!

export const FEE = 20000
/** The shop under test keeps its own stock, always enough for one test. */
export const goods = products
  .filter((p) => ['coffee', 'tea', 'honey'].includes(p.id))
  .map((p) => ({ ...p, stock: Math.max(p.stock, 12) }))
const priceOf = (id: string) => goods.find((p) => p.id === id)!.price
const stockOf = (id: string) => goods.find((p) => p.id === id)!.stock

export const step = (id: number, kind: Kind): Step => ({
  id,
  kind,
  product: 'coffee',
  qty: 2,
  status: 201,
  total: 2 * priceOf('coffee') + FEE,
})
export const first = (['open', 'cart', 'order', 'api', 'record'] as Kind[]).map((kind, id) =>
  step(id, kind),
)

export type Order = { code: string; product: string; qty: number; total: number }
export type World = {
  page: 'closed' | 'shop' | 'thanks'
  cart: { product: string; qty: number }
  /** What the shop's API answered, and what its database kept. A step reads them; it cannot change them. */
  response?: Order
  record?: Order
  /** Which of the two the run has looked at so far. */
  seen: { response: boolean; record: boolean }
}
export const start: World = {
  page: 'closed',
  cart: { product: 'coffee', qty: 0 },
  seen: { response: false, record: false },
}
type Early = 'closed' | 'empty' | 'noOrder'
type Unlike = 'status' | 'total' | 'record'
export type Why =
  | { [K in Early]: { code: K } }[Early]
  | { [K in Unlike]: { code: K; want: number; got: number } }[Unlike]
export type Outcome = { step: Step; world: World; why?: Why }

export const FIELDS = ['code', 'product', 'qty', 'total'] as const
export const differs = (w: World) =>
  FIELDS.filter((f) => w.response && w.record && w.response[f] !== w.record[f])

function perform(s: Step, w: World, broken: boolean): Outcome {
  const fine = (world: World): Outcome => ({ step: s, world })
  const fail = (why: Why, world = w): Outcome => ({ step: s, world, why })
  if (s.kind === 'open')
    return fine({ ...w, page: 'shop', cart: { product: w.cart.product, qty: 0 } })
  if (s.kind === 'cart')
    return w.page === 'closed'
      ? fail({ code: 'closed' })
      : fine({ ...w, page: 'shop', cart: { product: s.product, qty: s.qty } })
  if (s.kind === 'order') {
    if (w.page === 'closed') return fail({ code: 'closed' })
    if (w.page === 'thanks' || !w.cart.qty) return fail({ code: 'empty' })
    const order: Order = {
      code: '#1042',
      ...w.cart,
      total: priceOf(w.cart.product) * w.cart.qty + FEE,
    }
    return fine({
      ...w,
      page: 'thanks',
      response: order,
      // The planted bug: the shop forgets the delivery fee when it saves the order.
      record: broken ? { ...order, total: order.total - FEE } : order,
      seen: start.seen,
    })
  }
  if (!w.response || !w.record) return fail({ code: 'noOrder' })
  if (s.kind === 'thanks') return w.page === 'thanks' ? fine(w) : fail({ code: 'noOrder' })
  const looked = {
    ...w,
    seen:
      layerOf(s.kind) === 'api' ? { ...w.seen, response: true } : { response: true, record: true },
  }
  if (s.kind === 'api' && s.status !== 201)
    return fail({ code: 'status', want: s.status, got: 201 }, looked)
  if (s.kind === 'total' && s.total !== w.response.total)
    return fail({ code: 'total', want: s.total, got: w.response.total }, looked)
  if (s.kind === 'record' && differs(w).length)
    return fail({ code: 'record', want: w.response.total, got: w.record.total }, looked)
  return fine(looked)
}
/** Runs the steps in order and stops at the first one that fails. */
export function play(steps: Step[], broken: boolean) {
  const done: Outcome[] = []
  for (const s of steps) {
    const last = done[done.length - 1]
    if (last?.why) break
    done.push(perform(s, last?.world ?? start, broken))
  }
  return done
}
export const move = <T>(list: T[], from: number, to: number) => {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
export const stockAfter = (order: Order) => ({
  before: stockOf(order.product),
  after: stockOf(order.product) - order.qty,
})
