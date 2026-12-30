import { describe, expect, it } from 'vitest'
import { art, breed, ELEMENTS, found, keyOf, relation, type Parts } from './genes'

const files = Object.keys(import.meta.glob('/public/projects/hoka/assets/**/*.webp'))
const all = ELEMENTS.map((_, i) => i)
const looks = (a: number, b: number) =>
  Array.from({ length: 16 }, (_, mask) => [8, 4, 2, 1].map((bit) => (mask & bit ? b : a)) as Parts)

describe('elements', () => {
  it('follows the two cycles of the landing page in either order', () => {
    expect(relation(0, 2)).toEqual({ kind: 'feeds', from: 0, to: 2 })
    expect(relation(2, 0)).toEqual({ kind: 'feeds', from: 0, to: 2 })
    expect(relation(0, 1)).toEqual({ kind: 'beats', from: 0, to: 1 })
    expect(relation(3, 0)).toEqual({ kind: 'beats', from: 3, to: 0 })
    expect(relation(4, 4).kind).toBe('same')
  })
  it('gives every element two partners it feeds with and two it fights', () => {
    for (const a of all) {
      const kinds = all.filter((b) => b !== a).map((b) => relation(a, b).kind)
      expect(kinds.filter((kind) => kind === 'feeds')).toHaveLength(2)
      expect(kinds.filter((kind) => kind === 'beats')).toHaveLength(2)
    }
  })
})
describe('breeding', () => {
  it('takes each part from one of the parents', () => {
    const rolls = [0.1, 0.9, 0.49, 0.5]
    expect(breed(0, 3, () => rolls.shift()!)).toEqual([0, 3, 0, 3])
    expect(breed(2, 2, Math.random)).toEqual([2, 2, 2, 2])
  })
  it('has a real picture for every fish that can hatch', () => {
    for (const a of all)
      for (const b of all)
        for (const parts of looks(a, b)) expect(files).toContain('/public' + art(parts))
  })
  it('counts the looks found for one pair only', () => {
    const list: Parts[] = [
      [0, 0, 3, 3],
      [0, 0, 0, 0],
      [1, 1, 3, 3],
    ]
    expect(found(list, 0, 3)).toBe(2)
    expect(found(list, 1, 3)).toBe(1)
    expect(keyOf(list[0])).toBe('KimKimHoaHoa')
  })
})
