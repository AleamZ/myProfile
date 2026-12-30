import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import page from '../../index.html?raw'
import { switchLook } from './look'

const script = /<script id="pick">([\s\S]*?)<\/script>/.exec(page)![1]
type Device = { saveData?: boolean; memory?: number; cores?: number; still?: boolean; gl?: boolean }
function visit(url = '/', { saveData, memory, cores = 8, still = false, gl = true }: Device = {}) {
  history.replaceState(null, '', url)
  vi.stubGlobal('matchMedia', () => ({ matches: still }))
  vi.stubGlobal('navigator', {
    language: 'en',
    deviceMemory: memory,
    hardwareConcurrency: cores,
    connection: { saveData },
  })
  vi.stubGlobal('WebGL2RenderingContext', gl ? class {} : undefined)
  new Function(script)()
  return document.documentElement.dataset.look
}
const luck = (n: number) => vi.spyOn(Math, 'random').mockReturnValue(n)
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
  history.replaceState(null, '', '/')
})

it('draws one of the two styles', () => {
  luck(0.2)
  expect(visit()).toBe('universe')
  localStorage.clear()
  luck(0.7)
  expect(visit()).toBe('desk')
})
it('keeps a recent draw, also in a new tab, and draws again after half an hour', () => {
  vi.useFakeTimers({ now: 1e12 })
  luck(0.7)
  visit()
  luck(0.2)
  sessionStorage.clear()
  vi.setSystemTime(1e12 + 29 * 60e3)
  expect(visit('/#hamlet')).toBe('desk')
  vi.setSystemTime(1e12 + 29 * 60e3 + 31 * 60e3)
  expect(visit()).toBe('universe')
})
it('prefers the visitor’s own pick to the draw and to a weak device', () => {
  luck(0.7)
  localStorage.setItem('pp-style', 'universe')
  expect(visit('/', { memory: 1, still: true })).toBe('universe')
  localStorage.setItem('pp-style', 'nonsense')
  expect(visit()).toBe('desk')
})
it('lets a link force a style for this tab and cleans the address', () => {
  localStorage.setItem('pp-style', 'universe')
  expect(visit('/?style=desk&ref=cv#case/guilink')).toBe('desk')
  expect(location.search + location.hash).toBe('?ref=cv#case/guilink')
  expect(visit('/')).toBe('desk')
  sessionStorage.clear()
  expect(visit('/')).toBe('universe')
  luck(0.7)
  localStorage.clear()
  expect(visit('/?style=unknown')).toBe('desk')
})
it.each<Device>([{ saveData: true }, { memory: 2 }, { cores: 2 }, { still: true }, { gl: false }])(
  'gives the desktop style to %o',
  (device) => {
    luck(0.1)
    expect(visit('/', device)).toBe('desk')
  },
)
it('never draws for the recruiter page', () => {
  localStorage.setItem('pp-style', 'desk')
  expect(visit('/?mode=recruiter')).toBe('recruiter')
})
it('works when the browser blocks storage', () => {
  const blocked = () => {
    throw new Error('blocked')
  }
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
  vi.stubGlobal('sessionStorage', { getItem: blocked, setItem: blocked })
  luck(0.2)
  expect(visit()).toBe('universe')
  // With nowhere to remember it, the choice has to stay in the address.
  expect(visit('/?style=desk#skills')).toBe('desk')
  expect(location.search).toBe('?style=desk')
  const go = vi.fn()
  switchLook('universe', 'skills', go)
  expect(go).toHaveBeenCalledWith('/?style=universe#skills')
})
it('remembers the switch and keeps the chapter', () => {
  history.replaceState(null, '', '/?ref=cv#home')
  const go = vi.fn()
  switchLook('desk', 'case/guilink', go)
  expect(localStorage.getItem('pp-style')).toBe('desk')
  expect(go).toHaveBeenCalledWith('/?ref=cv&style=desk#case/guilink')
})
