import { describe, expect, it } from 'vitest'
import { chapter, sceneSide, sceneProgress } from './journey'

describe('V3 scroll choreography', () => {
  const h = 800
  const tops = [0, 800, 1640, 2480, 3320, 4160, 5000, 5840, 6680, 7520, 8360, 9200]
  it('settles on all twelve scenes and reverses without jumping', () => {
    for (const [i, top] of tops.entries()) {
      expect(chapter(top, h, tops)).toBe(i)
      if (i > 0) expect(chapter(top - h / 2, h, tops)).toBeCloseTo(i - 0.5)
    }
    let last = 11
    for (let y = 9200; y >= 0; y -= 5) {
      const x = chapter(y, h, tops)
      expect(last - x).toBeGreaterThanOrEqual(0)
      expect(last - x).toBeLessThan(0.02)
      last = x
    }
  })
  it('holds the employer scene across expanded details and keeps contact reachable', () => {
    const expanded = tops.map((v, i) => (i > 7 ? v + 1600 : v))
    expect(chapter(7300, h, expanded)).toBe(7)
    expect(chapter(10800, h, expanded)).toBe(11)
  })
})

it('keeps the light and robot on the right from workflow through contact', () => {
  expect(sceneSide(9)).toBe(-1)
  expect(sceneSide(9.5)).toBeCloseTo(0)
  for (const step of [10, 10.5, 10.99999, 11]) expect(sceneSide(step)).toBe(1)
})

it('shows the cap only at education and keeps later chapters aligned', () => {
  expect(sceneProgress(8)).toEqual({ step: 8, education: 0, opacity: 1 })
  expect(sceneProgress(9)).toEqual({ step: 8, education: 1, opacity: 1 })
  expect(sceneProgress(9.5)).toEqual({ step: 8.5, education: 0.5, opacity: 1 })
  for (const n of [10, 11, 12])
    expect(sceneProgress(n)).toEqual({ step: n - 1, education: 0, opacity: 1 })
  expect(sceneProgress(13)).toEqual({ step: 11, education: 0, opacity: 0 })
})
