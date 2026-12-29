import { afterEach, expect, it, vi } from 'vitest'
import type * as T from 'three'
import type { Signal } from '../../v5/motion'
import { world } from './world'

// A desktop renderer: float targets and background shader builds, but nothing is drawn.
const gpu = vi.hoisted(() => ({
  shadows: [] as boolean[],
  linear: [] as boolean[],
  resized: vi.fn(),
  drawn: vi.fn(),
}))
vi.mock('three', async (importOriginal) => {
  const original = await importOriginal<typeof import('three')>()
  return {
    ...original,
    WebGLRenderer: class {
      extensions = { has: () => true }
      shadowMap = { enabled: false, type: 0 }
      debug = {}
      autoClear = true
      target: unknown = null
      setPixelRatio() {}
      setSize = gpu.resized
      setScissor() {}
      setScissorTest() {}
      initTexture() {}
      getDrawingBufferSize(size: T.Vector2) {
        return size.set(1440, 900)
      }
      getRenderTarget() {
        return this.target
      }
      setRenderTarget(next: unknown) {
        this.target = next
      }
      compile() {
        gpu.shadows.push(this.shadowMap.enabled)
        gpu.linear.push(this.target !== null)
        return new Set()
      }
      render = gpu.drawn
      dispose() {}
    },
    PMREMGenerator: class {
      fromScene() {
        return { texture: null, dispose() {} }
      }
      dispose() {}
    },
  }
})
vi.mock('../../v5/gameModels', () => ({
  gameModels: () => ({ version: 0, update() {}, dispose() {} }),
}))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  gpu.shadows.length = gpu.linear.length = 0
  gpu.drawn.mockReset()
  gpu.resized.mockReset()
})

function open(quality: number) {
  let next: FrameRequestCallback | undefined,
    observed = () => {}
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    next = fn
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => (next = undefined))
  vi.stubGlobal('innerWidth', 1440)
  vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(8)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(changed: () => void) {
        observed = changed
      }
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect() {},
    beginPath() {},
    arc() {},
    fill() {},
    fillText() {},
  } as unknown as CanvasRenderingContext2D)
  const canvas = document.createElement('canvas')
  Object.defineProperties(canvas, { clientWidth: { value: 1440 }, clientHeight: { value: 900 } })
  const panel = document.createElement('div')
  const signal: Signal = {
    sales: 0,
    guilink: 0,
    workspace: 0,
    quality,
    rgb: 0,
    busy: false,
    hover: false,
    step: 0,
    education: 0,
    arrival: 0,
    progress: 0,
    bases: Array(14).fill(0),
    activity: 0,
    project: false,
    planet: panel,
    board: panel,
    depth: 0.5,
    x: 0,
    y: 0,
    piloting: false,
    spin: 0,
    wave: 0,
    launch: 0,
    zoom: false,
    focus: -1,
    look: -1,
    offset: 0.5,
    still: false,
    angle: 0,
    tiles: Array(11).fill(panel),
    tap: 0,
    near: false,
  }
  const failed = vi.fn()
  const dispose = world(canvas, signal, failed)
  let now = 100
  return {
    signal,
    canvas,
    failed,
    dispose,
    running: () => !!next,
    changeSize: () => observed(),
    async frames(count: number, gap = 16) {
      for (let i = 0; i < count; i++) {
        next?.((now += gap))
        await Promise.resolve()
      }
    },
  }
}
const settled = () => new Promise((done) => setTimeout(done))

it('builds the opening shaders for the saved quality, not for the default one', async () => {
  const low = open(0)
  await settled()
  // The veil always renders into its own float target; everything after it goes to the screen.
  expect(gpu.shadows.slice(1).some(Boolean)).toBe(false)
  expect(gpu.linear.slice(1).some(Boolean)).toBe(false)
  low.dispose()
  gpu.shadows.length = gpu.linear.length = 0
  const high = open(-1)
  await settled()
  expect(gpu.shadows.slice(1).every(Boolean)).toBe(true)
  high.dispose()
}, 20000)

it('prepares every shader before the lowest tier is switched on', async () => {
  const page = open(2)
  await settled()
  await page.frames(60)
  gpu.shadows.length = 0
  page.signal.quality = 0
  await page.frames(1)
  expect(gpu.shadows.length).toBeGreaterThan(3)
  expect(gpu.shadows.some(Boolean)).toBe(false)
  await settled()
  // The rest of the page is queued again for the new output.
  const visible = gpu.shadows.length
  await page.frames(60)
  expect(gpu.shadows.length).toBeGreaterThan(visible + 8)
  page.dispose()
}, 20000)

it('does not start drawing after the context was lost during the build', async () => {
  const page = open(-1)
  page.canvas.dispatchEvent(new Event('webglcontextlost'))
  await settled()
  expect(page.failed).toHaveBeenCalled()
  expect(page.running()).toBe(false)
  expect(gpu.drawn).not.toHaveBeenCalled()
  page.dispose()
}, 20000)

it('keeps the last picture until the next frame when the canvas changes size', async () => {
  const page = open(0)
  await settled()
  await page.frames(3, 40)
  gpu.resized.mockClear()
  gpu.drawn.mockClear()
  // Resizing erases a canvas, and this callback runs after the frame has been drawn.
  page.changeSize()
  expect(gpu.resized).not.toHaveBeenCalled()
  // Too early for a regular frame on this tier, but an erased canvas may not wait.
  await page.frames(1, 5)
  expect(gpu.resized).toHaveBeenCalledTimes(1)
  expect(Math.max(...gpu.drawn.mock.invocationCallOrder)).toBeGreaterThan(
    gpu.resized.mock.invocationCallOrder[0],
  )
  page.dispose()
}, 20000)

it('returns to the full frame rate after a slow spell on the lowest tier', async () => {
  const page = open(0)
  await settled()
  // Long enough for the intro and for everything that is prepared in the background.
  await page.frames(700)
  await settled()
  await page.frames(700)
  const drawn = async (gap: number, count: number) => {
    let total = 0
    for (let i = 0; i < count; i++) {
      page.signal.activity++
      const before = gpu.drawn.mock.calls.length
      await page.frames(1, gap)
      if (gpu.drawn.mock.calls.length > before) total++
    }
    return total
  }
  expect(await drawn(16, 40)).toBe(40)
  await drawn(38, 40)
  expect(await drawn(16, 40)).toBeLessThan(25)
  await drawn(16, 400)
  expect(await drawn(16, 40)).toBe(40)
  page.dispose()
}, 40000)
