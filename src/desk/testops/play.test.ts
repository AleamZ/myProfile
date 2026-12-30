import { expect, test } from 'vitest'
import { differs, FEE, first, layerOf, move, play, step } from './play'

const why = (run: ReturnType<typeof play>) => run[run.length - 1].why
const kinds = (run: ReturnType<typeof play>) => run.map((o) => o.step.kind)

test('the ready-made case passes and both sides hold the same order', () => {
  const run = play(first, false)
  expect(kinds(run)).toEqual(['open', 'cart', 'order', 'api', 'record'])
  expect(run.every((o) => !o.why)).toBe(true)
  expect(differs(run[4].world)).toEqual([])
})
test('a wrong saved total passes every layer but the database, and only the total differs', () => {
  const run = play(first, true)
  expect(run.slice(0, 4).every((o) => !o.why)).toBe(true)
  expect(run[4].why).toEqual({ code: 'record', want: 310000, got: 310000 - FEE })
  expect(differs(run[4].world)).toEqual(['total'])
})
test('without the database step the wrong total goes unnoticed', () => {
  expect(why(play(first.slice(0, 4), true))).toBeUndefined()
})
test('the order of the steps matters, and nothing runs after a failure', () => {
  const early = play(move(first, 3, 0), false)
  expect(kinds(early)).toEqual(['api'])
  expect(why(early)).toEqual({ code: 'noOrder' })
  expect(why(play(first.slice(1), false))).toEqual({ code: 'closed' })
  expect(why(play([first[0], first[2]], false))).toEqual({ code: 'empty' })
  expect(why(play([...first, first[2]], false))).toEqual({ code: 'empty' })
})
test('edited values are what the run checks', () => {
  const cart = { ...first[1], product: 'tea', qty: 3 },
    base = [first[0], cart, first[2]]
  const run = play([...base, { ...step(9, 'total'), total: 275000 }], false)
  expect(why(run)).toBeUndefined()
  expect(run[3].world.response).toMatchObject({ product: 'tea', qty: 3, total: 275000 })
  expect(why(play([...base, { ...first[3], status: 200 }], false))).toEqual({
    code: 'status',
    want: 200,
    got: 201,
  })
})
test('moving a step keeps the others in order', () => {
  expect(move([1, 2, 3, 4], 0, 2)).toEqual([2, 3, 1, 4])
  expect(move([1, 2, 3, 4], 3, 1)).toEqual([1, 4, 2, 3])
  expect(layerOf('stock')).toBe('database')
})
