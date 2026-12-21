import { expect, it } from 'vitest'
import { compassRelief } from './greenwich'

it('builds the eight compass points and sixteen inner rays as a centered relief', () => {
  const geometry = compassRelief()
  expect(geometry.parameters.shapes).toHaveLength(24)
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  expect(min.x).toBeCloseTo(-1, 1)
  expect(max.x).toBeCloseTo(1, 1)
  expect(min.y).toBeCloseTo(-1, 1)
  expect(max.y).toBeCloseTo(1, 1)
  expect(max.z - min.z).toBeGreaterThan(0.05)
  geometry.dispose()
})
