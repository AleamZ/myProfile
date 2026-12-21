import { expect, it } from 'vitest'
import { exploreEase, exploreScroll } from './explore'

it('starts and lands gently, with no overshoot or speed spike in the middle', () => {
  const samples = Array.from({ length: 101 }, (_, i) => exploreEase(i / 100))
  expect(samples[0]).toBe(0)
  expect(samples[100]).toBe(1)
  expect(samples[1]).toBeLessThan(0.0001)
  for (let i = 1; i <= 100; i++) {
    expect(samples[i] + samples[100 - i]).toBeCloseTo(1)
    expect(samples[i]).toBeGreaterThan(samples[i - 1])
    expect(samples[i] - samples[i - 1]).toBeLessThan(0.014)
  }
})

it('budgets more time for tunnels and shortens partial hops', () => {
  expect(exploreScroll(900, 900).duration).toBeCloseTo(1.8)
  expect(exploreScroll(2450, 1000).duration).toBeCloseTo(3.76)
  expect(exploreScroll(250, 1000).duration).toBeLessThan(1)
  expect(exploreScroll(9000, 900).duration).toBe(4.8)
})
