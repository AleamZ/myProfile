// What happens to an order, with no screen attached: the cart, the approval, one queue per browser
// profile, and the check that stops the same listing from being bought twice.
// It knows no language: names and sentences are in text.ts.
export type OfferId = 'new' | 'used'
export type Offer = { id: OfferId; price: number }
export type ProductId = 'camera' | 'teapot' | 'keyboard' | 'vase' | 'headphones' | 'clock'
export type Product = { id: ProductId; offers: Offer[] }
const item = (id: ProductId, fresh: number, used: number): Product => ({
  id,
  offers: [
    { id: 'new', price: fresh },
    { id: 'used', price: used },
  ],
})
export const products = [
  item('camera', 32800, 18500),
  item('teapot', 9600, 5200),
  item('keyboard', 14200, 8900),
  item('vase', 7400, 4100),
  item('headphones', 21500, 12700),
  item('clock', 4800, 2600),
]
export const productOf = (id: ProductId) => products.find((p) => p.id === id)!
export const priceOf = (line: Pick<Line, 'product' | 'offer'>) =>
  productOf(line.product).offers.find((o) => o.id === line.offer)!.price
export const linkOf = (line: Line) => `shop.example/${line.product}/${line.offer}`
export const yen = (n: number) => '¥' + n.toLocaleString('en-US')

export type Line = { product: ProductId; offer: OfferId; qty: number }
export type Status = 'review' | 'queued' | 'running' | 'check' | 'done' | 'rejected' | 'stopped'
/** One line of an order's history. `other` is the order that shares its listing. */
export type Entry =
  | {
      what: 'sent' | 'started' | 'soldout' | 'paid' | 'dropped' | 'reported' | 'resent'
    }
  | { what: 'rejected' | 'kept'; other: string }
  | { what: 'queued'; profile: number }
export type Order = Line & {
  id: string
  status: Status
  profile?: number
  step: number
  bought: boolean
  ran?: number
  log: Entry[]
}
export type Case = 'normal' | 'soldout' | 'offline'
export type Shop = {
  cart: Line[]
  orders: Order[]
  next: number
  runs: number
  sent: string[]
  test: Case
}

/** Two browser profiles, each with its own queue. */
export const profiles = [0, 1]
export const first: Shop = {
  cart: [],
  orders: [
    {
      id: 'GL-001',
      product: 'vase',
      offer: 'new',
      qty: 1,
      status: 'review',
      step: 0,
      bought: false,
      log: [{ what: 'sent' }],
    },
  ],
  next: 2,
  runs: 0,
  sent: [],
  test: 'normal',
}
export type Act =
  | { do: 'add'; line: Line }
  | { do: 'qty'; line: Line; by: number }
  | { do: 'submit' }
  | { do: 'again' }
  | { do: 'more' }
  | { do: 'approve'; id: string }
  | { do: 'tick' }
  | { do: 'resend'; id: string }
  | { do: 'test'; test: Case }

const same = (a: Line, b: Line) => a.product === b.product && a.offer === b.offer
// Bought but not reported counts as active too: that is exactly when a second purchase would hurt.
export const active = (o: Order) =>
  o.status === 'queued' || o.status === 'running' || o.status === 'check'
/** The order still at work on the same listing, and the ones for it that nobody has reviewed yet. */
export const twinOf = (s: Shop, order: Order) =>
  s.orders.find((o) => o !== order && active(o) && same(o, order))
export const waitingTwin = (s: Shop, order: Order) =>
  s.orders.find((o) => o !== order && o.status === 'review' && same(o, order))
/** What a browser shows: the order it is on, or else the one it ran last. */
export const shownOn = (s: Shop, profile: number) =>
  s.orders.filter((o) => o.profile === profile && o.ran).sort((a, b) => b.ran! - a.ran!)[0] as
    Order | undefined
/** A saved cart may be old or damaged: keep only lines the shop can still sell. */
export function readCart(saved: string | null): Line[] {
  try {
    const lines = JSON.parse(saved ?? '[]') as Line[]
    return lines.reduce<Line[]>((cart, l) => {
      const known =
        productOf(l?.product)?.offers.some((o) => o.id === l.offer) &&
        Number.isInteger(l.qty) &&
        l.qty > 0 &&
        l.qty < 10
      return known && !cart.some((x) => same(x, l))
        ? [...cart, { product: l.product, offer: l.offer, qty: l.qty }]
        : cart
    }, [])
  } catch {
    return []
  }
}
const note = (o: Order, entry: Entry, change: Partial<Order> = {}): Order => ({
  ...o,
  ...change,
  log: [...o.log, entry],
})

function send(s: Shop, lines: Line[]): Shop {
  const made = lines.map((line, i): Order => ({
    product: line.product,
    offer: line.offer,
    qty: line.qty,
    id: 'GL-' + String(s.next + i).padStart(3, '0'),
    status: 'review',
    step: 0,
    bought: false,
    log: [{ what: 'sent' }],
  }))
  return {
    ...s,
    orders: [...s.orders, ...made],
    next: s.next + made.length,
    sent: made.map((o) => o.id),
  }
}

export function shop(s: Shop, a: Act): Shop {
  const edit = (id: string, change: (o: Order) => Order) => ({
    ...s,
    orders: s.orders.map((o) => (o.id === id ? change(o) : o)),
  })
  switch (a.do) {
    case 'add': {
      // Quantities are joined only when both the product and the offer match.
      const known = s.cart.some((l) => same(l, a.line))
      return {
        ...s,
        sent: [],
        cart: known
          ? s.cart.map((l) =>
              same(l, a.line) ? { ...l, qty: Math.min(9, l.qty + a.line.qty) } : l,
            )
          : [...s.cart, a.line],
      }
    }
    case 'qty':
      return {
        ...s,
        cart: s.cart
          .map((l) => (same(l, a.line) ? { ...l, qty: Math.min(9, l.qty + a.by) } : l))
          .filter((l) => l.qty > 0),
      }
    case 'submit':
      return s.cart.length ? { ...send(s, s.cart), cart: [] } : s
    case 'again':
      return send(
        s,
        s.orders.filter((o) => s.sent.includes(o.id)),
      )
    case 'more':
      return { ...s, sent: [] }
    case 'approve': {
      const order = s.orders.find((o) => o.id === a.id)
      if (order?.status !== 'review') return s
      const twin = twinOf(s, order)
      if (twin)
        return {
          ...s,
          orders: s.orders.map((o) =>
            o === order
              ? note(
                  o,
                  { what: 'rejected', other: twin.id },
                  {
                    status: 'rejected',
                  },
                )
              : o === twin
                ? note(o, { what: 'kept', other: order.id })
                : o,
          ),
        }
      const load = profiles.map((i) => s.orders.filter((o) => active(o) && o.profile === i).length)
      const profile = load[1] < load[0] ? 1 : 0
      return edit(a.id, (o) => note(o, { what: 'queued', profile }, { status: 'queued', profile }))
    }
    case 'tick': {
      let runs = s.runs
      const orders = s.orders.map((o) => {
        if (o.status === 'queued') {
          const ahead = s.orders.find(
            (x) => x.profile === o.profile && (x.status === 'running' || x.status === 'queued'),
          )
          return ahead === o &&
            !s.orders.some((x) => x.profile === o.profile && x.status === 'running')
            ? note(o, { what: 'started' }, { status: 'running', step: 0, ran: ++runs })
            : o
        }
        if (o.status !== 'running') return o
        if (o.step === 2 && s.test === 'soldout')
          return note(o, { what: 'soldout' }, { status: 'stopped' })
        if (o.step === 3) return note(o, { what: 'paid' }, { step: 4, bought: true })
        if (o.step === 4)
          return s.test === 'offline'
            ? note(o, { what: 'dropped' }, { status: 'check' })
            : note(o, { what: 'reported' }, { status: 'done', step: 5 })
        return { ...o, step: o.step + 1 }
      })
      return { ...s, orders, runs }
    }
    case 'resend':
      return edit(a.id, (o) =>
        o.status === 'check'
          ? note(
              o,
              { what: 'resent' },
              {
                status: 'done',
                step: 5,
              },
            )
          : o,
      )
    case 'test':
      return { ...s, test: a.test }
  }
}
