import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { LanguageProvider } from '../i18n/LanguageProvider'
import type { AppProps } from './kit'
import Desk from './Desk'

// The windows are tested here, not what the apps show in them.
vi.mock('./apps', async (original) => {
  const real = await original<typeof import('./apps')>()
  const Body = ({ mini, shown, go }: AppProps) => (
    <p data-testid="app">{[mini ? 'mini' : 'full', shown ? 'on' : 'off', go?.section].join(' ')}</p>
  )
  return { ...real, APPS: real.APPS.map((app) => ({ ...app, Body, load: async () => ({}) })) }
})
const size = (width: number, height: number) => {
  vi.stubGlobal('innerWidth', width)
  vi.stubGlobal('innerHeight', height)
}
// By label: a minimised window has no accessible name to search for.
const win = (name: string) => document.querySelector<HTMLElement>(`.win[aria-label='${name}']`)!
const says = (name: string) => within(win(name)).getByTestId('app').textContent
const dock = (name: string) =>
  within(document.getElementById('apps')!).getByRole('button', { name, hidden: true })
const mount = (child: ReactNode) => render(<LanguageProvider>{child}</LanguageProvider>)

beforeEach(() => {
  localStorage.setItem('pp-lang', 'en')
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  size(1440, 900)
})
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
  history.replaceState(null, '', '/')
})

it('starts with the introduction in front of three small windows and says it is ready', () => {
  const ready = vi.fn()
  mount(<Desk ready={ready} />)
  expect(ready).toHaveBeenCalled()
  expect(win('About me')).toHaveAttribute('data-front', 'true')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nguyen Tien Dat')
  for (const name of ['HOKA: Bloodfin Saga', 'Sales Management', 'Music Together'])
    expect(says(name)).toBe('mini on ')
  expect(location.hash).toBe('')
})
it('turns a small window into the full app and keeps the address in step', () => {
  mount(<Desk ready={() => {}} />)
  fireEvent.click(dock('Sales Management'))
  expect(says('Sales Management')).toBe('full on ')
  expect(location.hash).toBe('#sales-management')
  fireEvent.click(screen.getByRole('button', { name: 'Minimise Sales Management' }))
  expect(win('Sales Management')).not.toBeVisible()
  expect(says('Sales Management')).toBe('full off ')
  expect(document.activeElement).toBe(dock('Sales Management'))
  fireEvent.click(dock('Sales Management'))
  expect(says('Sales Management')).toBe('full on ')
  fireEvent.click(screen.getByRole('button', { name: 'Close Sales Management' }))
  expect(win('Sales Management')).toBeNull()
})
it('opens a shared link at its app and section, also when the link changes later', () => {
  history.replaceState(null, '', '/#case/genflow')
  mount(<Desk ready={() => {}} />)
  expect(says('GenFlow')).toBe('full on about')
  expect(win('GenFlow')).toHaveAttribute('data-front', 'true')
  act(() => {
    history.replaceState(null, '', '#skills')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(says('Profile')).toBe('full on skills')
})
it('fills a phone with one app and lets Back lead home', () => {
  size(390, 844)
  mount(<Desk ready={() => {}} />)
  expect(screen.queryByTestId('app')).toBeNull()
  fireEvent.click(dock('GUILINK'))
  expect(says('GUILINK')).toBe('full on ')
  expect(location.hash).toBe('#guilink')
  expect(dock('GUILINK').closest('[inert]')).not.toBeNull()
  act(() => {
    history.replaceState(null, '', '/')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(says('GUILINK')).toBe('full off ')
  expect(dock('GUILINK').closest('[inert]')).toBeNull()
})
it('leaves an app as it was when Back returns to it, and keeps an exact link in the address', () => {
  size(390, 844)
  mount(<Desk ready={() => {}} />)
  fireEvent.click(dock('Profile'))
  act(() => {
    history.replaceState({ app: 'profile', from: null }, '', '#experience')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(says('Profile')).toBe('full on ')
  cleanup()
  size(1440, 900)
  history.replaceState(null, '', '/#skills')
  mount(<Desk ready={() => {}} />)
  expect(location.hash).toBe('#skills')
  fireEvent.click(dock('GUILINK'))
  expect(location.hash).toBe('#guilink')
})
it('keeps the window in front when the browser shrinks to a phone width', () => {
  mount(<Desk ready={() => {}} />)
  fireEvent.click(dock('GUILINK'))
  fireEvent.pointerDown(win('HOKA: Bloodfin Saga'))
  act(() => {
    size(390, 844)
    dispatchEvent(new Event('resize'))
  })
  expect(says('HOKA: Bloodfin Saga')).toBe('full on ')
  expect(says('GUILINK')).toBe('full off ')
})
it('keeps opened windows and adds the usual ones when a phone turns into a wide screen', () => {
  size(390, 844)
  mount(<Desk ready={() => {}} />)
  fireEvent.click(dock('HOKA: Bloodfin Saga'))
  act(() => {
    size(1440, 900)
    dispatchEvent(new Event('resize'))
  })
  expect(says('HOKA: Bloodfin Saga')).toBe('full on ')
  expect(says('Music Together')).toBe('mini on ')
  expect(win('About me')).toBeInTheDocument()
})
