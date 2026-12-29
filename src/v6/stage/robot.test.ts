import { expect, it, vi } from 'vitest'
import * as T from 'three'
import { chestEmblem } from '../../v5/emblem'
import type { Kit } from './kit'
import { createRobot } from './robot'
import { moods } from './types'

const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function build(low: boolean) {
  const scene = new T.Scene()
  const kit = {
    scene,
    group,
    paint: new T.MeshStandardMaterial({ color: '#63ffcf' }),
    part(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material) {
      const mesh = new T.Mesh(geometry, material)
      parent.add(mesh)
      return mesh
    },
  } as unknown as Kit
  const emblem = chestEmblem()
  const robot = createRobot(kit, emblem, low)
  scene.updateMatrixWorld(true)
  return { scene, emblem, robot }
}
const meshes = (root: T.Object3D) => {
  const list: T.Mesh[] = []
  root.traverse((o) => {
    if (o instanceof T.Mesh) list.push(o)
  })
  return list
}

it.each([false, true])('honours the joint contract (low: %s)', (low) => {
  const { scene, emblem, robot } = build(low)
  const { root, torso, head, whip, arms, legs, ears, nozzles } = robot
  expect(scene.children).toEqual([root])
  expect(torso.parent).toBe(root)
  expect(head.parent).toBe(torso)
  expect(head.position.toArray()).toEqual([0, 1.02, 0])
  whip.forEach((link, i) => expect(link.parent).toBe(i ? whip[i - 1] : robot.aerial))
  for (const [i, arm] of arms.entries()) {
    expect(arm.shoulder.parent).toBe(torso)
    expect(arm.shoulder.position.x * (i ? 1 : -1)).toBeGreaterThan(0.7)
    expect(arm.wrist.parent).toBe(arm.elbow)
    expect(arm.digits).toHaveLength(4)
  }
  for (const leg of legs) {
    expect(leg.hip.parent).toBe(root)
    expect(leg.ankle.parent).toBe(leg.knee)
  }
  expect([ears, nozzles].map((pair) => pair.length)).toEqual([2, 2])

  const geometry = emblem.geometry
  geometry.computeBoundingBox()
  expect(emblem.position.z + geometry.boundingBox!.min.z).toBeGreaterThan(0.619)
  expect(emblem.scale.toArray()).toEqual([1, 1, 1])

  const feet = new T.Box3().setFromObject(legs[0].ankle, true)
  expect(feet.min.y).toBeCloseTo(-1.98, 1)
  const list = meshes(root)
  expect(list.length).toBeLessThan(91)
  for (const mesh of list) {
    const { position, normal } = mesh.geometry.attributes
    for (const { array } of [position, normal]) {
      expect(array.every((v) => Number.isFinite(v))).toBe(true)
    }
  }
})

it('keeps the crown clear for the cap and the head inside the space helmet', () => {
  const { robot } = build(true)
  const point = new T.Vector3()
  for (const mesh of meshes(robot.head)) {
    let inAntenna = false
    mesh.traverseAncestors((o) => (inAntenna ||= o === robot.aerial))
    if (inAntenna) continue
    const position = mesh.geometry.attributes.position
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
      point.y -= 1.02
      expect(point.y).toBeLessThan(1)
      expect(point.length()).toBeLessThan(1.65)
    }
  }
})

it('survives every mood with zero, huge and backwards time steps', () => {
  const { robot } = build(true)
  const screen = robot.root.getObjectByName('Robot face') as T.Mesh<
    T.BufferGeometry,
    T.ShaderMaterial
  >
  const values = screen.material.uniforms.p.value as Float32Array
  const finite = vi.fn()
  for (const mood of moods) {
    robot.face.mood(mood)
    for (const [t, dt] of [
      [0, 0],
      [900, 0.12],
      [3, 5],
    ]) {
      robot.face.update(t, dt, false)
      robot.update(t, dt, 1, false)
      if (values.every((v) => Number.isFinite(v))) finite()
    }
  }
  expect(finite).toHaveBeenCalledTimes(moods.length * 3)
  robot.face.mood('neutral')
  robot.face.update(0, 0, true)
  const rest = values.slice()
  robot.face.update(50, 1, true)
  expect(values).toEqual(rest)
})
