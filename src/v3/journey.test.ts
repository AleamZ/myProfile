import { describe, expect, it } from 'vitest'
import { chapter } from './journey'

describe('V3 scroll choreography', () => {
  const h = 800
  const tops = [0, 800, 1640, 2480, 3320, 4160, 5000, 5840, 6680, 7520, 8360]
  it('settles on all eleven scenes and reverses without jumping', () => {
    for (const [i, top] of tops.entries()) {
      expect(chapter(top, h, tops)).toBe(i)
      if (i > 0) expect(chapter(top - h / 2, h, tops)).toBeCloseTo(i - 0.5)
    }
    let last = 10
    for (let y = 8360; y >= 0; y -= 5) {
      const x = chapter(y, h, tops)
      expect(last - x).toBeGreaterThanOrEqual(0)
      expect(last - x).toBeLessThan(0.02)
      last = x
    }
  })
  it('holds the employer scene across expanded details and keeps contact reachable', () => {
    const expanded = tops.map((v, i) => (i > 7 ? v + 1600 : v))
    expect(chapter(7300, h, expanded)).toBe(7)
    expect(chapter(9960, h, expanded)).toBe(10)
  })
})
