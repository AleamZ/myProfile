import { expect, test } from 'vitest'
import { first, readCart, shop, shownOn, type Act, type OfferId, type Shop } from './shop'
import { found } from './text'
const play = (s: Shop, ...acts: Act[]) => acts.reduce(shop, s)
const add = (offer: OfferId, qty = 1): Act => ({
  do: 'add',
  line: { product: 'camera', offer, qty },
})
const ticks = (n: number): Act[] => Array.from({ length: n }, () => ({ do: 'tick' }))
const of = (s: Shop, id: string) => s.orders.find((o) => o.id === id)!
const sent = play(first, add('new'), { do: 'submit' })

test('the cart joins only the same product and offer', () => {
  expect(play(first, add('new'), add('new'), add('used')).cart.map((l) => l.qty)).toEqual([2, 1])
  expect(
    play(first, add('new'), {
      do: 'qty',
      line: { product: 'camera', offer: 'new', qty: 1 },
      by: -1,
    }).cart,
  ).toEqual([])
  expect(play(first, { do: 'submit' })).toBe(first)
})
test('a second order for the same listing stops before buying and both histories say why', () => {
  for (const wait of [0, 1, 3]) {
    const s = play(
      sent,
      { do: 'approve', id: 'GL-002' },
      ...ticks(wait),
      { do: 'again' },
      { do: 'approve', id: 'GL-003' },
    )
    expect(of(s, 'GL-003')).toMatchObject({ status: 'rejected', bought: false })
    expect(of(s, 'GL-003').log.slice(-1)).toEqual([{ what: 'rejected', other: 'GL-002' }])
    expect(of(s, 'GL-002').log.slice(-1)).toEqual([{ what: 'kept', other: 'GL-003' }])
    const end = play(s, ...ticks(10))
    expect(end.orders.filter((o) => o.bought).map((o) => o.id)).toEqual(['GL-002'])
  }
})
test('bought but not reported still blocks a duplicate, and resending never buys again', () => {
  const s = play(
    sent,
    { do: 'test', test: 'offline' },
    { do: 'approve', id: 'GL-002' },
    ...ticks(10),
  )
  expect(of(s, 'GL-002')).toMatchObject({ status: 'check', bought: true })
  expect(of(play(s, { do: 'again' }, { do: 'approve', id: 'GL-003' }), 'GL-003').status).toBe(
    'rejected',
  )
  const done = play(s, { do: 'resend', id: 'GL-002' })
  expect(of(done, 'GL-002').status).toBe('done')
  const log = of(done, 'GL-002').log.map((l) => l.what)
  expect(log).toEqual(['sent', 'queued', 'started', 'paid', 'dropped', 'resent'])
})
test('sold out stops before paying', () => {
  const s = play(
    sent,
    { do: 'test', test: 'soldout' },
    { do: 'approve', id: 'GL-002' },
    ...ticks(10),
  )
  expect(of(s, 'GL-002')).toMatchObject({ status: 'stopped', bought: false })
  expect(of(s, 'GL-002').log.slice(-1)).toEqual([{ what: 'soldout' }])
})
test('one profile runs one order at a time, in order', () => {
  let s = play(
    first,
    add('new'),
    add('used'),
    { do: 'add', line: { product: 'clock', offer: 'new', qty: 1 } },
    { do: 'submit' },
  )
  for (const o of s.orders) s = shop(s, { do: 'approve', id: o.id })
  expect(s.orders.map((o) => o.profile)).toEqual([0, 1, 0, 1])
  for (let i = 0; i < 20; i++) {
    s = shop(s, { do: 'tick' })
    for (const p of [0, 1])
      expect(s.orders.filter((o) => o.profile === p && o.status === 'running').length).toBeLessThan(
        2,
      )
  }
  expect(s.orders.every((o) => o.status === 'done')).toBe(true)
})
test('approving twice changes nothing', () => {
  const s = play(sent, { do: 'approve', id: 'GL-002' })
  expect(shop(s, { do: 'approve', id: 'GL-002' })).toBe(s)
})
test('a browser keeps showing the order it ran last, whatever its number', () => {
  const s = play(
    sent,
    { do: 'approve', id: 'GL-002' },
    ...ticks(10),
    { do: 'test', test: 'offline' },
    { do: 'approve', id: 'GL-001' },
    ...ticks(10),
  )
  expect(shownOn(s, 0)).toMatchObject({ id: 'GL-001', status: 'check' })
})
test('a damaged saved cart is cleaned instead of breaking the page', () => {
  const ok = { product: 'camera', offer: 'new', qty: 2 }
  expect(
    readCart(
      JSON.stringify([
        ok,
        ok,
        { ...ok, offer: 'x' },
        { ...ok, product: 'y' },
        { ...ok, offer: 'used', qty: 1.5 },
        null,
      ]),
    ),
  ).toEqual([ok])
  for (const bad of ['{', '3', 'null', null]) expect(readCart(bad)).toEqual([])
})

test('a product is found by its name in any language, with or without marks and spaces', () => {
  for (const name of ['Bộ ấm trà', 'am tra', 'TEAPOT', 'cast iron', '찻주전자', ' 주철찻주전자 '])
    expect(found(name).map((p) => p.id)).toEqual(['teapot'])
  expect(found('dong ho').map((p) => p.id)).toEqual(['clock'])
  expect(found('')).toHaveLength(6)
  expect(found('xe đạp')).toEqual([])
})
