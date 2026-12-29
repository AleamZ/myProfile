import * as T from 'three'
import { expect, it, vi } from 'vitest'
import { createWarmer, prepare } from './warm'

type Program = { program?: object; isReady(): boolean }
function stage() {
  const scene = new T.Scene()
  const drawn: T.Object3D[][] = []
  const programs = new Map<T.Object3D, Program & { ready: boolean }>()
  const renderer = {
    getRenderTarget: () => null,
    setRenderTarget() {},
    initTexture() {},
    compile: vi.fn((root: T.Object3D) => {
      const program = {
        program: {} as object | undefined,
        ready: false,
        isReady: () => program.ready,
      }
      programs.set(root, program)
      return new Set([root])
    }),
    properties: {
      get: (root: T.Object3D) => ({ programs: new Map([['key', programs.get(root)]]) }),
    },
    render: () => drawn.push(scene.children.filter((o) => o.visible)),
  }
  const gl = renderer as unknown as T.WebGLRenderer
  const warmer = createWarmer(gl, scene, new T.PerspectiveCamera(), () => true)
  const steps = (count: number) => {
    for (let i = 0; i < count; i++) warmer.step(true)
  }
  return { scene, renderer, gl, warmer, drawn, programs, steps }
}
const poll = () => new Promise((done) => setTimeout(done, 25))

it('shows a late model only after it was built and drawn off screen', async () => {
  const { scene, renderer, warmer, drawn, programs, steps } = stage()
  const old = new T.Group(),
    model = new T.Group(),
    copy = new T.Group()
  scene.add(old, model, copy)
  warmer.add(old)
  warmer.admit(model, copy)
  expect([model.visible, copy.visible]).toEqual([false, false])
  steps(20)
  // The model goes first, since the visitor may be waiting for it.
  expect(renderer.compile.mock.calls.map(([root]) => root)).toEqual([model, old])
  await poll()
  steps(1)
  expect(model.visible).toBe(false)
  programs.get(model)!.ready = true
  await poll()
  steps(1)
  expect(drawn).toEqual([[model]])
  expect([model.visible, copy.visible]).toEqual([true, true])
  expect(warmer.waiting(old)).toBe(true)
  warmer.dispose()
})

it('forgets a model that was released before its turn', () => {
  const { scene, renderer, warmer, steps } = stage()
  const model = new T.Group()
  scene.add(model)
  warmer.admit(model)
  scene.remove(model)
  steps(10)
  expect(renderer.compile).not.toHaveBeenCalled()
  expect(warmer.idle).toBe(true)
  warmer.dispose()
})

it('stops waiting for shaders that were freed while they were still building', async () => {
  const { gl, programs } = stage()
  const root = new T.Group()
  const done = vi.fn()
  prepare(gl, root, new T.PerspectiveCamera()).then(done)
  await poll()
  expect(done).not.toHaveBeenCalled()
  programs.get(root)!.program = undefined
  await poll()
  expect(done).toHaveBeenCalled()
})
