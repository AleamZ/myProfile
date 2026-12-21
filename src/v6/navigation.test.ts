import { it, expect, vi } from 'vitest'
import { motion } from '../v5/motion'
const { scroll } = vi.hoisted(() => ({ scroll: vi.fn() }))
vi.mock('lenis', () => ({
  default: class {
    on() {}
    resize() {}
    raf() {}
    destroy() {}
    scrollTo = scroll
  },
}))
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: { refresh() {}, update() {} } }))
vi.mock('gsap', () => ({
  default: {
    registerPlugin() {},
    context: () => ({ revert() {} }),
    set() {},
    fromTo() {},
    killTweensOf() {},
    ticker: { add() {}, remove() {} },
  },
}))
it('lets the browser handle new tabs and skips the tunnel immediately without WebGL', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  document.body.innerHTML =
    '<canvas></canvas><main><section id="home"><div class="drag"></div><div class="orbit"></div></section><section id="education"></section></main><div class="cursor"></div><div class="wipe"></div><div class="atlas-stage"></div><div class="flow-board"></div><div class="edu-track"></div><div class="flight-pad"></div><a class="launch" target="_blank" href="https://guilink.vn"></a><a data-skip href="#education"></a>'
  const ready = vi.fn()
  const dispose = motion(
    document.querySelector('canvas')!,
    { current: { still: false, quality: -1, rgb: 0, hover: false, busy: false } },
    vi.fn(),
    vi.fn(),
    ready,
  )
  try {
    expect(ready).toHaveBeenCalled()
    const browser = vi.fn((e: MouseEvent) => {
      expect(e.defaultPrevented).toBe(false)
      e.preventDefault()
    })
    window.addEventListener('click', browser, { once: true })
    document.querySelector<HTMLAnchorElement>('.launch')!.click()
    expect(browser).toHaveBeenCalled()
    document.querySelector<HTMLAnchorElement>('[data-skip]')!.click()
    expect(scroll).toHaveBeenCalledWith(document.getElementById('education'), {
      immediate: true,
      force: true,
    })
  } finally {
    dispose()
    document.body.replaceChildren()
    document.documentElement.classList.remove('no-gl')
    history.replaceState(null, '', '/')
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
