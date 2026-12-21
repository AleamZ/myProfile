import { placeLabels } from './globeLabels'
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

const sizes = [132, 206, 102, 182, 94, 100, 115].map((width, i) => ({
  width,
  height: i < 5 ? 58 : 26,
}))
function project(angle: number, radius: number) {
  const rotation = new Euler(0.31, (-angle * Math.PI) / 180, 0)
  return [...places, ...islands].map(({ point }) => {
    const v = surface(point).applyEuler(rotation)
    return {
      x: 300 + v.x * radius,
      y: 300 - v.y * radius,
      visible: v.z >= 0 && Math.hypot(v.x, v.y) * radius <= 278,
    }
  })
}
it('moves names with the projected points in both globe and close views', () => {
  for (const r of [261, 530]) {
    const before = project(112, r),
      after = project(115, r)
    const a = placeLabels(before, sizes),
      b = placeLabels(after, sizes)
    a.forEach((box, i) => {
      const movement = b[i].left - box.left
      const delta = after[i].x - before[i].x
      expect(Math.sign(movement)).toBe(Math.sign(delta))
      if (b[i].left >= 38 && box.right <= 562) expect(movement).toBeCloseTo(delta)
    })
  }
})
it('keeps visible names inside the viewport and separated through a full spin', () => {
  for (const r of [261, 530])
    for (let angle = 0; angle < 360; angle += 3) {
      const pins = project(angle, r)
      const boxes = placeLabels(pins, sizes).filter((b) => b.visible)
      for (const a of boxes) {
        expect(
          a.left >= 0 && a.right <= 600 && a.y >= a.height / 2 && a.y <= 600 - a.height / 2,
        ).toBe(true)
        for (const b of boxes) {
          if (a.i === b.i) continue
          expect(
            a.left >= b.right ||
              a.right <= b.left ||
              Math.abs(a.y - b.y) >= (a.height + b.height) / 2,
          ).toBe(true)
        }
      }
    }
})
