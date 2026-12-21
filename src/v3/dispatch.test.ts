import { it, expect } from 'vitest'
import { frameAt, cycle } from './dispatch'
it('dispatches three tasks before collecting separate results', () => {
  expect(frameAt(0).agents.map((a) => a.position)).toEqual([0, 0, 0])
  expect(frameAt(4).agents.map((a) => a.position)).toEqual([1, 1, 1])
  expect([7, 9.5, 10.3, 11].map((time) => frameAt(time).count)).toEqual([0, 1, 2, 3])
  expect(frameAt(12).agents.every((a) => a.position === 0)).toBe(true)
  expect(frameAt(cycle)).toEqual(frameAt(0))
})
