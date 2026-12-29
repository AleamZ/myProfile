import * as T from 'three'
import { expect, it, vi } from 'vitest'
import { createKit } from '../kit'
import type { SetFrame } from '../types'
import { chart } from './chart'
import { graph } from './graph'
import { pipeline } from './pipeline'
import { record } from './record'

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: class {
    debug = {}
  },
}))
vi.mock('../studio', () => ({ studioLight: () => ({ texture: null }) }))

const frame = (over: Partial<SetFrame>): SetFrame => ({
  t: 0,
  dt: 0.016,
  still: false,
  amount: 1,
  travel: 0,
  depth: 0.5,
  follow: 0,
  tint: new T.Color('#44dcff'),
  direct: false,
  ...over,
})
const frames = [
  ...[0, 0.05, 0.3, 0.6, 0.9, 1].map((amount) => frame({ amount, t: 2 })),
  ...[0, 3.6, 8.9, 10.5, 47, 4000].map((t) => frame({ t, dt: 0 })),
  frame({ still: true }),
  frame({ t: 1, travel: -0.5, depth: 0, follow: -1 }),
]

function finite(root: T.Object3D) {
  const bad: string[] = []
  root.updateMatrixWorld(true)
  root.traverse((o) => {
    const { geometry, instanceMatrix } = o as T.InstancedMesh
    const values = [...o.matrixWorld.elements, ...(instanceMatrix?.array ?? [])]
    for (const attribute of Object.values(geometry?.attributes ?? {}))
      for (let i = 0; i < attribute.count; i++) values.push(attribute.getX(i))
    if (values.some((v) => !Number.isFinite(v))) bad.push(o.name || o.type)
  })
  return bad
}

function mount() {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect() {},
  } as unknown as CanvasRenderingContext2D)
  return createKit(document.createElement('canvas'), '#63ffcf')
}

it.each([
  ['TestOps pipeline', pipeline],
  ['Music Together', record],
  ['GenFlow graph', graph],
  ['Sales chart', chart],
])('%s builds and animates without breaking', (name, factory) => {
  const kit = mount()
  for (const low of [false, true]) {
    const set = factory(kit, low)
    expect(set.group.name).toBe(name)
    for (const input of frames) {
      set.update(input)
      expect(set.group.visible).toBe(input.amount > 0)
      expect(finite(set.group)).toEqual([])
    }
  }
})

it('keeps the turntable under the robot and the music set inside its column', () => {
  const set = record(mount(), false)
  for (const t of [0, 3, 8, 30]) {
    set.update(frame({ t }))
    const all = new T.Box3().setFromObject(set.group, true)
    expect(all.max.x).toBeLessThan(2.5)
    expect(all.min.x).toBeGreaterThan(-2.5)
    expect(all.min.y).toBeGreaterThan(-2.75)
    const deck = new T.Box3().setFromObject(set.group.getObjectByName('Turntable')!, true)
    expect(deck.max.y).toBeLessThan(0.1)
  }
})
