import { chapter } from '../v3/journey'
import { expect, it } from 'vitest'
import { anchor, fly, idlePose, settle, sides } from './flight'

it.each([false, true])('retraces all 13 flights with no missing robot, mobile=%s', (mobile) => {
  const points = sides.map((_, i) =>
    anchor(i, mobile ? 3.7 : 14, mobile ? 0.4 : 1, mobile, mobile ? -2 : 0),
  )
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1]
    const samples = Array.from({ length: 101 }, (_, j) => fly(a, b, j / 100, i, 1))
    expect(samples[0].x).toBeCloseTo(a.x)
    expect(samples[0]).toMatchObject({ y: a.y, size: a.size, z: 0 })
    expect(samples[100].x).toBeCloseTo(b.x)
    expect(samples[100].y).toBeCloseTo(b.y)
    expect(samples[100].size).toBeCloseTo(b.size)
    expect(samples[50].z).toBeGreaterThan(1)
    for (let j = 100; j > 0; j--) {
      const p = fly(a, b, j / 100, i, 1)
      expect(p).toEqual(samples[j])
      expect(p.size).toBeGreaterThan(0)
      expect(Math.abs(p.x - samples[j - 1].x)).toBeLessThan(0.3)
    }
  }
})
it('settles after a landing and staggers the idle gestures', () => {
  expect(settle(0.08)).toBeGreaterThan(0.4)
  expect(Math.abs(settle(1))).toBeLessThan(0.002)
  expect(idlePose(0)).toEqual({ look: 0, hand: 0, yawn: 0 })
  expect(idlePose(5).look).toBeCloseTo(1)
  expect(idlePose(11.5).hand).toBeCloseTo(1)
  expect(idlePose(18.5).yawn).toBeCloseTo(1)
})

it('spreads the crossing over the scroll window without a mid-flight speed spike', () => {
  const a = anchor(0, 14, 1, false, 0)
  const b = anchor(1, 14, 1, false, 0)
  const positions = Array.from({ length: 101 }, (_, i) => {
    const f = chapter(160 + 6.8 * i, 1000, [0, 1000])
    return (fly(a, b, f, 0, 1).x - a.x) / (b.x - a.x)
  })
  expect(positions[25]).toBeGreaterThan(0.06)
  expect(positions[50]).toBeCloseTo(0.5)
  expect(positions[75]).toBeLessThan(0.94)
  for (let i = 1; i < positions.length; i++) {
    const travel = positions[i] - positions[i - 1]
    expect(travel).toBeGreaterThanOrEqual(0)
    expect(travel).toBeLessThan(0.023)
  }
})
