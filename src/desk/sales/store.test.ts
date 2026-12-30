import { expect, test } from 'vitest'
import { best, find, first, products, revenue, shop, TODAY, type Shop } from './store'

const honey = products.find((p) => p.id === 'honey')!
const sell = (s: Shop, id: string, times = 1): Shop =>
  times ? sell(shop(s, { do: 'sell', id }), id, times - 1) : s

test('a sale takes one from stock and adds its price to today only', () => {
  const after = sell(first, 'honey')
  expect(after.stock.honey).toBe(first.stock.honey - 1)
  expect(revenue(after, 1, TODAY) - revenue(first, 1, TODAY)).toBe(honey.price)
  expect(after.orders[13]).toBe(first.orders[13] + 1)
  expect(after.mine).toBe(honey.price)
  for (const day of [0, 1, 2, 3, 4, 5]) expect(revenue(after, 1, day)).toBe(revenue(first, 1, day))
  expect(revenue(after, 0, TODAY)).toBe(revenue(first, 0, TODAY))
})
test('an empty shelf sells nothing until it is filled again', () => {
  const empty = sell(first, 'honey', honey.stock)
  expect(empty.stock.honey).toBe(0)
  expect(sell(empty, 'honey')).toBe(empty)
  expect(sell(shop(empty, { do: 'restock', id: 'honey' }), 'honey').stock.honey).toBe(9)
})
test('best sellers are ordered by pieces sold and follow new sales', () => {
  const top = best(first, 1, TODAY)
  expect(top).toHaveLength(3)
  expect(top[0].count).toBeGreaterThanOrEqual(top[1].count)
  expect(top[0].p.id).toBe('noodles')
  expect(best(sell(first, 'milk', 5), 1, TODAY)[0].p.id).toBe('milk')
})
test('search ignores accents, reads codes and works with the running low filter', () => {
  expect(find(first, 'mat ong', 'vi', false).map((p) => p.id)).toEqual(['honey'])
  expect(find(first, honey.code, 'ko', false).map((p) => p.id)).toEqual(['honey'])
  expect(find(first, '', 'en', true).map((p) => p.id)).toEqual(['milk', 'honey'])
  expect(find(first, 'coffee', 'en', true)).toEqual([])
})
