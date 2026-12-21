import { expect, it } from 'vitest'
import { sampleJourney } from './journey'

const tops = [900, 2600, 3700, 4800]
const sample = (y: number) => sampleJourney(y, 800, tops, 4530)

it('starts at the hero and reaches contact even when the footer is short', () => {
  expect(sample(0).values).toEqual([0, 0, 0, 0])
  expect(sample(900).values).toEqual([1, 0, 0, 0])
  expect(sample(2600).values).toEqual([1, 1, 0, 0])
  expect(sample(3700).values).toEqual([1, 1, 1, 0])
  expect(sample(4530).values).toEqual([1, 1, 1, 1])
})
it('reverses the transition continuously without negative scene weights', () => {
  let prev = sample(4530)
  for (let y = 4520; y >= 0; y -= 10) {
    const current = sample(y)
    current.values.forEach((weight, i) => {
      expect(weight).toBeLessThanOrEqual(prev.values[i])
      expect(weight).toBeLessThanOrEqual(current.values[i - 1] ?? 1)
      expect(weight).toBeGreaterThanOrEqual(0)
    })
    prev = current
  }
  // The hero transition ends at 900 - 0.12 * 800 and spans 0.72 * 800 pixels.
  expect(sample(516).values[0]).toBeCloseTo(0.5, 5)
})
it('updates the transition after expanding a job', () => {
  expect(sampleJourney(3700, 800, [900, 2600, 4400, 5500], 5230).index).toBe(2)
})

it('alternates the robot across the four chapters on both layouts', () => {
  for (const desktop of [true, false]) {
    const positions = [0, 900, 2600, 3700, 4530].map(y => sampleJourney(y, 800, tops, 4530, desktop))
    expect(positions.map(p => p.left)).toEqual([0, 1, 0, 1, 0])
    expect(positions.every(p => p.crossing === 0)).toBe(true)
  }
})

it('crosses at the section boundary and stays within the two columns', () => {
  for (const top of tops.slice(0, 3)) {
    const middle = sampleJourney(top - 800 * 0.51, 800, tops, 4530, true)
    expect(middle.left).toBeCloseTo(0.5)
    expect(middle.crossing).toBe(1)
  }
  for (let y = 0; y <= 4530; y += 10) {
    const { left } = sampleJourney(y, 800, tops, 4530, true)
    expect(left).toBeGreaterThanOrEqual(0)
    expect(left).toBeLessThanOrEqual(1)
  }
})
