import * as T from 'three'
import { expect, it, vi } from 'vitest'
import { createOptics } from './optics'

function fakeRenderer(width: number, height: number) {
  let current: T.WebGLRenderTarget | null = null
  const size = { width, height }
  const passes: (T.WebGLRenderTarget | null)[] = []
  const renderer = {
    autoClear: true,
    getDrawingBufferSize: (v: T.Vector2) => v.set(size.width, size.height),
    setRenderTarget: (to: T.WebGLRenderTarget | null) => (current = to),
    render: () => passes.push(current),
  }
  return { renderer: renderer as unknown as T.WebGLRenderer, passes, size }
}
const frame = { t: 1, warp: 0.4, dive: 0, tint: new T.Color('#63ffcf') }

it('renders the scene in HDR, builds the bloom pyramid and ends on the canvas', () => {
  const { renderer, passes } = fakeRenderer(1440, 900)
  const optics = createOptics(renderer, new T.Scene(), new T.PerspectiveCamera())
  optics.render(frame, 2)
  // scene + 6 down + 5 up + grade
  expect(passes).toHaveLength(13)
  expect(passes[0]).toMatchObject({ width: 1440, height: 900, samples: 4 })
  expect(passes[1]).toMatchObject({ width: 720, height: 450, samples: 0 })
  expect(passes[12]).toBeNull()
  expect(renderer.autoClear).toBe(true)
  passes.length = 0
  optics.render(frame, 1)
  expect(passes).toHaveLength(11)
  // The middle tier smooths edges in the final pass instead of multisampling
  expect(passes[0]?.samples).toBe(0)
})

it('only reallocates when the drawing buffer or the tier changes', () => {
  const { renderer, size } = fakeRenderer(800, 600)
  const resize = vi.spyOn(T.WebGLRenderTarget.prototype, 'setSize')
  const optics = createOptics(renderer, new T.Scene(), new T.PerspectiveCamera())
  optics.render(frame, 2)
  const once = resize.mock.calls.length
  optics.render(frame, 2)
  expect(resize.mock.calls.length).toBe(once)
  size.width = 1000
  optics.render(frame, 2)
  expect(resize.mock.calls.length).toBe(once * 2)
  optics.dispose()
  resize.mockRestore()
})
