import { expect, it } from 'vitest'
import { chapter } from '../v3/journey'
import { flightChapter, passage } from './passage'

it('holds a full-screen flight for over one viewport between both employers, in either direction', () => {
  const tops = Array.from(
    { length: 12 },
    (_, i) => i * 1000 + 1400 * Math.min(2, Math.max(0, i - 7)),
  )
  const ends = tops.map((t) => t + 1000)
  for (const i of [7, 8]) {
    const start = ends[i] - 840
    const steps = Array.from({ length: 209 }, (_, k) =>
      flightChapter(start + k * 10, 1000, tops, ends),
    )
    expect(steps[0]).toBe(i)
    expect(steps[208]).toBe(i + 1)
    expect(steps.filter((v) => passage(v - 1) === 1).length).toBeGreaterThan(100)
    steps.forEach((v, k) => {
      if (k) expect(v).toBeGreaterThan(steps[k - 1])
      expect(steps[208 - k] + v).toBeCloseTo(2 * i + 1)
    })
  }
  for (const y of [1000, 6500, 12900, 13200])
    expect(flightChapter(y, 1000, tops, ends)).toBe(chapter(y, 1000, tops))
})
it('keeps standard scroll timing without WebGL or with reduced motion', () => {
  const tops = Array.from({ length: 12 }, (_, i) => i * 800)
  for (let y = 0; y < 8800; y += 50)
    expect(
      flightChapter(
        y,
        800,
        tops,
        tops.map((t) => t + 800),
      ),
    ).toBe(chapter(y, 800, tops))
})
