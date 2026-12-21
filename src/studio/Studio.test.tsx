import { render, screen, fireEvent } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Studio from './Studio'
import { LanguageProvider } from '../i18n/LanguageProvider'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('keeps project links, palette and language controls usable without WebGL', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  localStorage.setItem('pp-lang', 'en')
  const { container } = render(
    <LanguageProvider>
      <Studio />
    </LanguageProvider>,
  )
  expect(container.querySelector('img[src="/bot.svg"]')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Motion off' })).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByRole('link', { name: 'GenFlow Live demo' })).toHaveAttribute(
    'href',
    'https://gen-flow-analyzer.vercel.app',
  )
  expect(screen.getAllByRole('article')).toHaveLength(7)
  for (const name of ['SMEW TestOps', 'Hamlet Together', 'HOKA: Bloodfin Saga']) {
    expect(container.querySelector('#experience')).toHaveTextContent(name)
    expect(container.querySelector('#work')).toHaveTextContent(name)
  }
  const destinations = [...container.querySelectorAll('.smew-card a.cover')].map((a) =>
    a.getAttribute('href'),
  )
  expect(destinations).toEqual([
    '/projects/testops/',
    '/projects/hamlet/index.html',
    '/projects/hoka/index.html',
  ])
  expect(container.querySelector('.smew-card dialog')).toBeNull()
  const color = screen.getByRole('button', { name: 'Change color 2' })
  fireEvent.click(color)
  expect(color).toHaveAttribute('aria-pressed', 'true')
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'vi' } })
  expect(screen.getByRole('link', { name: 'Xem dự án' })).toHaveAttribute('href', '#work')
  expect(screen.getByRole('heading', { name: 'Dự án nổi bật.' })).toBeInTheDocument()
})
