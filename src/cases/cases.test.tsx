import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { works } from '../v5/catalog'
import { cases } from '.'
import CaseStory from './CaseStory'

// Only the file names are read: the build has no Node types.
const files = Object.keys(import.meta.glob('/public/work/cases/*'))
afterEach(() => window.localStorage.clear())
const texts = (value: unknown): Record<string, string>[] =>
  !value || typeof value !== 'object'
    ? []
    : 'vi' in value
      ? [value as Record<string, string>]
      : Object.values(value).flatMap(texts)

it('tells the story of every project and of nothing else', () => {
  expect(Object.keys(cases).sort()).toEqual(works.map((p) => p.id).sort())
})
it.each(Object.entries(cases))('%s is complete in three languages', (_, study) => {
  expect(study.decisions.length).toBeGreaterThanOrEqual(4)
  for (const text of texts(study)) {
    for (const lang of ['vi', 'en', 'ko']) expect(text[lang].trim()).not.toBe('')
    expect(text.en).not.toMatch(/[\u3131-\uD79D]/)
  }
  for (const { table } of study.decisions)
    for (const row of table?.rows ?? []) expect(row).toHaveLength(table!.head.length)
  const pictures = [...study.decisions.map((d) => d.picture), ...(study.tour ?? [])]
  for (const src of pictures.flatMap((p) => p?.src ?? []))
    for (const file of typeof src === 'string' ? [src] : Object.values(src))
      expect(files).toContain('/public' + file)
})
it('names its table and keeps the column heading on every cell for narrow screens', () => {
  window.localStorage.setItem('pp-lang', 'en')
  render(
    <LanguageProvider>
      <CaseStory id="guilink" />
    </LanguageProvider>,
  )
  const table = within(screen.getByRole('table', { name: /Failed/ }))
  expect(table.getAllByRole('row')).toHaveLength(4)
  expect(table.getByText('Safe to run again')).toHaveAttribute('data-head', 'What happens next')
})
it('opens the long study with its groups, whose work it is and pictures in the reader’s language', () => {
  window.localStorage.setItem('pp-lang', 'vi')
  HTMLElement.prototype.scrollIntoView = () => {}
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(
    <LanguageProvider>
      <CaseStory id="testops" />
    </LanguageProvider>,
  )
  const groups = within(screen.getByRole('navigation', { name: 'Nội dung' })).getAllByRole('button')
  expect(groups).toHaveLength(4)
  fireEvent.click(groups[1])
  expect(document.activeElement).toHaveTextContent('Làm việc với điện thoại thật')
  expect(document.querySelectorAll('.case-plan [data-share="mine"]')).toHaveLength(2)
  expect(document.querySelector('img[src$="testops-canvas-vi.webp"]')).not.toBeNull()
  vi.unstubAllGlobals()
})
