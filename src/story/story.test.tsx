import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { LanguageProvider } from '../i18n/LanguageProvider'
import Journey from '../desk/journey/Journey'
import { flightAt, fold, yearAt } from './flight'
import { draw, mostFrequent } from './pascal'
import { stops } from './stops'
import { chapters } from '../v6/catalog'

// The globe needs a real canvas. Here only the story beside it is tested.
vi.mock('../desk/journey/Globe', () => ({ default: () => <p>globe</p> }))
const files = Object.keys(import.meta.glob('/public/story/*'))
const texts = (value: unknown): Record<string, string>[] =>
  !value || typeof value !== 'object'
    ? []
    : 'vi' in value
      ? [value as Record<string, string>]
      : Object.values(value).flatMap(texts)

beforeEach(() => {
  localStorage.setItem('pp-lang', 'en')
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
})
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

it('is told in order, in three languages, with files that exist', () => {
  const years = stops.map((stop) => stop.year)
  expect(years).toEqual([...years].sort())
  for (const text of texts(stops)) {
    for (const lang of ['vi', 'en', 'ko']) expect(text[lang].trim()).not.toBe('')
    expect(text.en).not.toMatch(/[\u3131-\uD79D]/)
  }
  for (const shot of stops.flatMap((stop) => stop.shots)) {
    expect(files).toContain('/public' + shot.src + '.webp')
    expect(files).toContain('/public' + shot.src + '-s.webp')
    for (const film of [shot.clip, shot.sound]) if (film) expect(files).toContain('/public' + film)
  }
})
it('ends at the present and links only to chapters that exist', () => {
  expect(stops[stops.length - 1].id).toBe('vppos')
  const links = stops.flatMap((s) => [...s.shots, ...(s.cards ?? []), ...(s.links ?? [])])
  for (const { href } of links) if (href) expect(chapters).toContain(href.slice(1))
  for (const stop of stops) expect((stop.cards ?? []).length).toBeLessThanOrEqual(3)
})
it('keeps no picture that the story does not show', () => {
  const used = stops.flatMap((s) => s.shots.flatMap((p) => [p.src + '.webp', p.src + '-s.webp']))
  expect(files.filter((f) => f.endsWith('.webp')).sort()).toEqual(
    [...new Set(used)].map((f) => '/public' + f).sort(),
  )
})
it('rests at each stop and rolls the year between them', () => {
  expect(flightAt(2.2, 8)).toBe(2)
  expect(flightAt(2.8, 8)).toBe(3)
  expect(flightAt(99, 8)).toBe(7)
  expect(yearAt(0.5, [2017, 2021])).toBe(2019)
  expect(yearAt(1, [2017, 2021])).toBe(2021)
})
it('holds the 3D stage still while the story passes over it', () => {
  const cut = { from: 5000, size: 6400 }
  expect(fold(3000, 800, cut)).toBe(3000)
  expect(fold(7000, 800, cut)).toBe(4200)
  expect(fold(12000, 800, cut)).toBe(5600)
  expect(fold(12000, 800, { from: 0, size: 0 })).toBe(12000)
})
it('answers like the 2017 program', () => {
  expect(mostFrequent([1, 2, 2, 3, 2])).toBe('so2 xuat hien nhieu nhat 3 lan')
  const row = draw(10, () => 0.999)
  expect(row).toEqual(new Array(10).fill(10))
})
it('goes from the years to the map and back in the desktop style', () => {
  const props = { shown: true, open: vi.fn(), go: { section: 'korea' } }
  render(
    <LanguageProvider>
      <Journey {...(props as unknown as Parameters<typeof Journey>[0])} />
    </LanguageProvider>,
  )
  const korea = { name: stops.find((stop) => stop.id === 'korea')!.title.en }
  expect(screen.getByRole('heading', korea)).toBeVisible()
  const views = within(screen.getByRole('banner'))
  fireEvent.click(views.getByRole('button', { name: 'Map' }))
  expect(screen.getByText('globe')).toBeVisible()
  fireEvent.click(views.getByRole('button', { name: 'Story' }))
  expect(screen.getByRole('heading', korea)).toBeVisible()
})
