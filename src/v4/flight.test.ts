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
