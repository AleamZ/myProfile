import { describe, expect, it } from 'vitest'
import { along, papers, received, wire, work, type Leg, type Stage } from './flow'

describe('one task through the agents', () => {
  it('gives Opus the brief before Opus gives work to anyone', () => {
    const early = papers(1, 0.2),
      late = papers(1, 0.7)
    expect(early[0]).not.toBeNull()
    expect(early.slice(1)).toEqual([null, null, null])
    expect(late[0]).toBeNull()
    expect(late.slice(1).every((at) => at !== null)).toBe(true)
  })
  it('moves work away from Opus and results back to it', () => {
    expect(papers(1, 0.7)[1]!).toBeGreaterThan(papers(1, 0.5)[1]!)
    expect(papers(3, 0.5)[3]!).toBeLessThan(papers(3, 0.2)[3]!)
    expect(papers(4, 0.9)[0]!).toBeLessThan(papers(4, 0.5)[0]!)
  })
  it('lets the agents work at the same time and finish one by one', () => {
    expect(work(1, 1)).toEqual([0, 0, 0])
    const half = work(2, 0.5)
    expect(half.every((at) => at > 0)).toBe(true)
    expect(half[2]).toBeGreaterThan(half[0])
    expect(work(2, 1)).toEqual([1, 1, 1])
  })
  it('counts a result only once its paper has arrived', () => {
    for (let p = 0; p <= 1; p += 0.05) {
      const travelling = papers(3, p).filter((at) => at !== null).length
      expect(received(3, p) + travelling).toBeLessThanOrEqual(3)
    }
    expect([2, 3, 4].map((stage) => received(stage as Stage, 1))).toEqual([0, 3, 3])
  })
  it('keeps papers on the drawn line', () => {
    const leg: Leg = { from: [0, 0], to: [100, 40], across: true }
    expect(wire(leg)).toBe('M0,0 C50,0 50,40 100,40')
    expect(along(leg, 0)).toEqual([0, 0])
    expect(along(leg, 0.5)).toEqual([50, 20])
    expect(along(leg, 1)).toEqual([100, 40])
  })
})
