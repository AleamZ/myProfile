import { expect, it } from 'vitest'
import { Euler } from 'three'
import { surface } from './globe'
import { album, islands, places } from './places'
it('rotates every landmark onto the front meridian', () => {
  for (const { point } of [...places, ...islands]) {
    const [lon, lat] = point
    const v = surface(point).applyEuler(new Euler((lat * Math.PI) / 180, (-lon * Math.PI) / 180, 0))
    expect(v.x).toBeCloseTo(0)
    expect(v.y).toBeCloseTo(0)
    expect(v.z).toBeCloseTo(1)
  }
})
it('shows all seven marks at each regional focus', () => {
  for (const {
    point: [lon, lat],
  } of places) {
    const rotation = new Euler(
      ((19 + (lat - 19) * 0.32) * Math.PI) / 180,
      (-(112 + (lon - 112) * 0.48) * Math.PI) / 180,
      0,
    )
    for (const { point } of [...places, ...islands]) {
      const v = surface(point).applyEuler(rotation)
      const x = 300 + v.x * 530 * 1.004
      const y = 300 - v.y * 530 * 1.004
      for (const { label: [tx, ty] } of places) {
        if (Math.abs(y - ty) < 38) {
          expect(tx < 300 ? x - tx : tx - x).toBeGreaterThan(12)
        }
      }
      expect(v.z).toBeGreaterThan(0)
      expect(Math.hypot(v.x, v.y) * 530 * 1.004).toBeLessThan(278)
    }
  }
})
it('keeps photos and video in the right album', () => {
  expect(
    album('seoul', {
      './memories/seoul/02.MP4': 'clip',
      './memories/an-giang/a.jpg': 'other',
      './memories/seoul/01.jpg': 'photo',
    }),
  ).toEqual([
    { url: 'photo', video: false },
    { url: 'clip', video: true },
  ])
})
