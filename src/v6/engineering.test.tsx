import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { render, fireEvent, screen, within } from '@testing-library/react'
import { LanguageProvider } from '../i18n/LanguageProvider'
import Recruiter from './Recruiter'
import Universe from './Universe'
import Study from './Study'
import { works, chapters } from './catalog'
import type { ReactNode } from 'react'
vi.mock('../v5/motion', () => ({ motion: () => () => {} }))
beforeEach(() => {
  localStorage.setItem('pp-lang', 'en')
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLElement.prototype.scrollTo = () => {}
  HTMLElement.prototype.scrollIntoView = () => {}
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
  history.replaceState(null, '', '/')
})
function mount(child: ReactNode) {
  return render(<LanguageProvider>{child}</LanguageProvider>)
}
it('keeps the chapter map, V6 product links and interactive AI approval', () => {
  mount(<Universe ready={vi.fn()} />)
  expect(
    Array.from(document.querySelectorAll('main > section, main > #story'), (el) => el.id),
  ).toEqual(chapters)
  expect(screen.getByLabelText('Recruiter mode')).toHaveAttribute('href', '?mode=recruiter')
  expect(document.querySelector('a[href^="/v4/"]')).toBeNull()
  expect(screen.getByText(/Skip tunnels/)).toHaveAttribute('href', '#education')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nguyen Tien Dat.')
  for (const p of works) {
    const launch = document.querySelector('#' + p.id + ' .launch')
    if (p.href) expect(launch).toHaveAttribute('href', p.href)
    else expect(launch).toBeNull()
  }
  // GenFlow has no hosted demo, so its card must not offer one but still links the repository.
  expect(within(document.getElementById('genflow')!).getByText('GitHub ↗')).toHaveAttribute(
    'href',
    'https://github.com/AleamZ/GenFlow',
  )
  const project = within(document.getElementById('guilink')!)
  fireEvent.click(project.getByText('Try it'))
  expect(project.getByText('Back to 3D')).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(project.getByText('Back to 3D'))
  const ai = within(document.getElementById('ai-workflow')!)
  fireEvent.click(ai.getByText('Duplicate orders'))
  fireEvent.click(ai.getByText('Run in parallel'))
  expect(ai.getByText(/double tap/)).toBeVisible()
  fireEvent.click(ai.getByText('Combine'))
  fireEvent.click(ai.getByText('Approve result'))
  expect(ai.getByText(/Simulation approved/)).toBeDisabled()
  fireEvent.click(ai.getByText('Replay'))
  expect(ai.queryByText(/Simulation approved/)).toBeNull()
})
it('moves keyboard focus for the skip link, the chapter list and an opened demo', () => {
  const scrolled = vi.fn()
  HTMLElement.prototype.scrollIntoView = scrolled
  mount(<Universe ready={vi.fn()} />)
  fireEvent.click(screen.getByText('Skip to content'))
  expect(document.getElementById('home')).toHaveFocus()

  const toggle = screen.getByLabelText('Navigation and graphics', { selector: 'button' })
  fireEvent.click(toggle)
  expect(screen.getByRole('complementary', { name: 'Navigation and graphics' })).toBeVisible()
  expect(document.querySelector('.jump-list a[aria-current]')).toHaveFocus()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(document.querySelector('.jump-list')).toBeNull()
  expect(toggle).toHaveFocus()

  // A chapter that is not at its resting position is scrolled there when its demo opens.
  const section = document.getElementById('guilink')!
  section.getBoundingClientRect = () => ({ top: -170 }) as DOMRect
  fireEvent.click(within(section).getByText('Try it'))
  expect(scrolled).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  expect(scrolled.mock.contexts[0]).toBe(section)
})
it.each(['vi', 'en', 'ko'])('presents a lightweight resume in %s', (lang) => {
  localStorage.setItem('pp-lang', lang)
  const ready = vi.fn()
  mount(<Recruiter ready={ready} />)
  expect(ready).toHaveBeenCalled()
  expect(document.querySelectorAll('.employment')).toHaveLength(4)
  expect(document.querySelector('.identity img')).toHaveAttribute('src', '/portrait.png')
  expect(screen.getByText('2020 – 2024')).toBeVisible()
  expect(screen.getByText('StreamCargo / GUILINK')).toHaveAttribute('href', '#case/guilink')
  expect(screen.getByText('Trippick')).toBeVisible()
  expect(document.querySelectorAll('.brief-project')).toHaveLength(7)
  expect(document.querySelectorAll('canvas')).toHaveLength(0)
  expect(document.querySelector('a[download]')).toHaveAttribute('href', '/Nguyen-Tien-Dat-CV.pdf')
})
it.each(works)('exercises the $id showcase', (p) => {
  mount(<Study index={works.indexOf(p)} close={vi.fn()} />)
  const steps = document.querySelectorAll('.flow-select button')
  expect(steps).toHaveLength(4)
  fireEvent.click(steps[2])
  expect(steps[2]).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('Outcome')).toBeVisible()
  switch (p.id) {
    case 'guilink':
      fireEvent.click(screen.getByText('CRM'))
      expect(screen.getByText('My contributions to the CRM')).toBeVisible()
      fireEvent.click(screen.getByText('Submit order'))
      fireEvent.click(screen.getByText('Try a duplicate'))
      expect(screen.getByText(/Duplicate stopped/)).toBeVisible()
      break
    case 'hamlet':
    case 'hoka':
      expect(document.querySelector('video')).toBeNull()
      fireEvent.click(document.querySelector('.movie')!)
      expect(document.querySelector('video')?.src).toContain('/projects/' + p.id + '/')
      break
    case 'testops':
      fireEvent.click(screen.getByText('Run suite'))
      expect(screen.getByText('Run suite')).toBeDisabled()
      break
    case 'sales-management':
      fireEvent.click(screen.getByText(/This week/))
      expect(screen.getByText(/Last week/)).toBeVisible()
      break
    case 'music-together':
      fireEvent.click(screen.getByLabelText('Next track'))
      expect(screen.getByText('Paper Moon')).toBeVisible()
      break
    case 'genflow':
      fireEvent.click(screen.getByText('api.ts'))
      expect(screen.getByText(/export const api/)).toBeVisible()
      break
  }
})
