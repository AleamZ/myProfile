import { describe, expect, it } from 'vitest'
import { EXPERIENCE } from '../../data/experience'
import { monthOf, scale, span } from './timeline'

const period = (text: string) => ({ vi: text, en: text, ko: text })
const today = new Date(2026, 11, 1)

describe('job timeline', () => {
  it('reads months', () => {
    expect(monthOf('02/2026') - monthOf('08/2025')).toBe(6)
  })
  it('ends a current job today and a past one on its own date', () => {
    expect(span(period('02/2026 — Present'), today)).toEqual({
      start: monthOf('02/2026'),
      end: monthOf('12/2026'),
      current: true,
    })
    expect(span(period('06/2024 — 08/2025'), today).end).toBe(monthOf('08/2025'))
  })
  it('keeps a bar visible when the clock of the visitor is behind', () => {
    const { start, end } = span(period('02/2026 — Present'), new Date(2020, 0, 1))
    expect(end).toBe(start + 1)
  })
  it('draws the real jobs on one axis, with SMEW beside the full-time jobs', () => {
    const { bars, years } = scale(
      EXPERIENCE.map((job) => job.period),
      today,
    )
    const [now, hilo, smew, first] = bars
    expect(first.left).toBe(0)
    for (const bar of [now, smew]) expect(bar.left + bar.width).toBeCloseTo(100)
    expect(hilo.left + hilo.width).toBeCloseTo(now.left)
    expect(hilo.left).toBeGreaterThan(smew.left)
    expect(first.left + first.width).toBeCloseTo(smew.left)
    expect(years.map((y) => y.year)).toEqual([2025, 2026])
  })
})
