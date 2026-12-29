import * as T from 'three'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createKit, type Kit } from '../kit'
import type { SetFrame, StageSet } from '../types'
import { core } from './core'
import { dock, paperPlane } from './dock'
import { islandAndReef } from './island'
import { orbits } from './orbits'
import { parcel } from './parcel'

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: class {
    extensions = { has: () => false }
    debug = {}
    render() {}
    setRenderTarget() {}
  },
  PMREMGenerator: class {
    fromScene = () => ({ texture: null, dispose() {} })
    dispose() {}
  },
}))
const games = vi.hoisted(() => ({ created: 0, disposed: 0, steps: [] as number[] }))
vi.mock('../../../v5/gameModels', () => ({
  gameModels: () => {
    games.created++
    return {
      version: 3,
      update: (_t: number, step: number) => games.steps.push(step),
      dispose: () => games.disposed++,
    }
  },
}))

let kit: Kit
beforeEach(() => {
  Object.assign(games, { created: 0, disposed: 0, steps: [] })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect() {},
  } as unknown as CanvasRenderingContext2D)
  kit = createKit(document.createElement('canvas'), '#63ffcf')
})
afterEach(() => vi.restoreAllMocks())

const frame = (more: Partial<SetFrame>): SetFrame => ({
  t: 2,
  dt: 0.016,
  still: false,
  amount: 1,
  travel: 0,
  depth: 0.5,
  follow: 0,
  tint: new T.Color('#63ffcf'),
  direct: false,
  ...more,
})
function check(root: T.Object3D) {
  root.updateMatrixWorld(true)
  root.traverse((o) => {
    const at = o.name || o.type
    expect(o.matrixWorld.elements.every(Number.isFinite), at).toBe(true)
    if (o instanceof T.InstancedMesh)
      expect(o.instanceMatrix.array.every(Number.isFinite), at).toBe(true)
    if (o instanceof T.Mesh)
      for (const a of Object.values<T.BufferAttribute>(o.geometry.attributes))
        expect(a.array.every(Number.isFinite), at).toBe(true)
  })
}

it.each([false, true])('builds and scrubs every decor (low: %s)', (low) => {
  const { island, reef } = islandAndReef(kit, low)
  const sets: StageSet[] = [
    orbits(kit, low),
    parcel(kit, low),
    core(kit, low),
    dock(kit, low),
    island,
    reef,
  ]
  for (const set of sets) {
    check(set.group)
    for (const more of [
      { amount: 0.004, travel: -0.49 },
      { amount: 0.5, t: 900.5, travel: 0.25 },
      { amount: 0.2, t: 1, dt: 0, follow: -1 },
      { amount: 1, t: 0 },
      { still: true },
    ]) {
      set.update(frame(more))
      expect(set.group.visible).toBe(true)
      check(set.group)
    }
    set.update(frame({ amount: 0 }))
    expect(set.group.visible).toBe(false)
  }
})

it('holds one frame in reduced motion', () => {
  const set = dock(kit, false)
  const pose = (t: number) => {
    set.update(frame({ still: true, t }))
    set.group.updateMatrixWorld(true)
    const all: number[] = []
    set.group.traverse((o) => all.push(...o.matrixWorld.elements))
    return all
  }
  expect(pose(4)).toEqual(pose(77))
})

it('loads the shared game models near their chapters and frees them once', () => {
  const pair = islandAndReef(kit, true)
  pair.track(0, 0.2, 0)
  expect(games.created).toBe(0)
  pair.track(0, 1.1, 0)
  pair.track(0, 3, 0)
  expect(games).toMatchObject({ created: 1, steps: [1.1, 3] })
  expect(pair.island.version).toBe(3)
  pair.track(0, 5.4, 0)
  pair.dispose()
  pair.island.dispose?.()
  expect(games.disposed).toBe(1)
  // Scrolling back starts over, and the version never repeats.
  pair.track(0, 3, 0)
  expect(pair.island.version).toBe(6)
})

it('flies the paper plane up and to the left, then hides it', () => {
  const plane = paperPlane(kit)
  const origin = new T.Vector3(3, 0, 0)
  const craft = plane.group.children[0]
  plane.update(-1, origin, 12.8)
  expect(plane.group.visible).toBe(false)
  for (const flight of [0, 0.3, 0.8]) {
    plane.update(flight, origin, 12.8)
    expect(plane.group.visible).toBe(true)
    check(plane.group)
  }
  expect(craft.position.x).toBeLessThan(-6)
  expect(craft.position.y).toBeGreaterThan(1)
  plane.update(1.31, origin, 12.8)
  expect(plane.group.visible).toBe(false)
  plane.update(Infinity, origin, 12.8)
  expect(plane.group.visible).toBe(false)
})
