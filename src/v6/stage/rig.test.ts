import * as T from 'three'
import { expect, it } from 'vitest'
import { ease } from '../../v3/journey'
import { createEffects } from './effects'
import { createRig } from './rig'
import type { Actor, Arm, Leg, Mood, RigInput, RigPose, Robot, Trick } from './types'

function skeleton() {
  const group = (p: T.Object3D | null, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    p?.add(g)
    return g
  }
  const root = group(null),
    torso = group(root),
    head = group(torso, 0, 1.02)
  const aerial = group(head, 0.73, 0.83, -0.16)
  aerial.rotation.z = -0.32
  const base = group(aerial, 0, 0.05),
    middle = group(base, 0, 0.18),
    whip = [base, middle, group(middle, 0, 0.18)]
  const arms = [-1, 1].map((s): Arm => {
    const shoulder = group(torso, s * 0.78, -0.45),
      elbow = group(shoulder, 0, -0.42),
      wrist = group(elbow, 0, -0.5)
    const digits = [-1, 0, 1].map((j) => group(wrist, j * 0.14, -0.24))
    return { shoulder, elbow, wrist, digits: [...digits, group(wrist, -s * 0.2, -0.08)] }
  }) as [Arm, Arm]
  const legs = [-1, 1].map((s): Leg => {
    const hip = group(root, s * 0.39, -1.24),
      knee = group(hip, 0, -0.24)
    return { hip, knee, ankle: group(knee, 0, -0.32) }
  }) as [Leg, Leg]
  const seen = new Set<Mood>()
  const eyes = { x: 0, y: 0, lid: 0 }
  const robot: Robot = {
    root,
    torso,
    head,
    aerial,
    whip,
    ears: [group(head), group(head)],
    arms,
    legs,
    nozzles: [],
    face: {
      mood: (next) => void seen.add(next),
      look: (x, y) => void Object.assign(eyes, { x, y }),
      blink: (v) => void (eyes.lid = v),
      boot() {},
      update() {},
    },
    update() {},
    dispose() {},
  }
  const joints = [
    torso,
    head,
    aerial,
    ...whip,
    ...arms.flatMap((a) => [a.shoulder, a.elbow, a.wrist, ...a.digits]),
    ...legs.flatMap((l) => [l.hip, l.knee, l.ankle]),
  ]
  return { robot, joints, seen, eyes }
}

const calm: RigInput = {
  t: 0,
  dt: 1 / 60,
  still: false,
  mobile: false,
  progress: 0,
  workspace: 0,
  guilink: 0,
  sales: 0,
  education: 0,
  arch: 0,
  travel: 0,
  lean: 0,
  speed: 0,
  dive: 0,
  guide: 0,
  steer: { x: 0, y: 0 },
  gaze: { x: 0, y: 0 },
  gazing: false,
  side: 1,
  reading: false,
  hover: false,
  greet: Infinity,
  landed: Infinity,
  idle: 0,
}
// What the world feeds the rig while the visitor scrolls at `speed` chapters per second.
function scroll(progress: number, speed: number): Partial<RigInput> {
  const f = progress - Math.floor(progress)
  const dive = progress > 6 && progress < 8 ? ease(Math.min(f, 1 - f) / 0.25) : 0
  const arch = 4 * f * (1 - f),
    travel = Math.tanh(speed * 2.8),
    out = Math.floor(progress) % 2 ? 1 : -1
  return {
    progress,
    speed,
    dive,
    arch,
    travel,
    lean: arch * travel * out,
    side: Math.round(progress) % 2 ? -1 : 1,
    steer: { x: Math.sin(progress * 9) * dive, y: Math.cos(progress * 7) * dive },
  }
}

class Watch {
  worst = 0
  private last: T.Quaternion[] = []
  constructor(private readonly joints: T.Object3D[]) {}
  frame() {
    this.joints.forEach((joint, i) => {
      const values = [...joint.quaternion.toArray(), ...joint.position, ...joint.scale]
      expect(values.every(Number.isFinite)).toBe(true)
      if (this.last[i]) this.worst = Math.max(this.worst, this.last[i].angleTo(joint.quaternion))
      this.last[i] = joint.quaternion.clone()
    })
  }
}
const flat = (pose: RigPose) => [pose.lift, pose.pitch, pose.yaw, pose.roll, pose.energy]

it('scrubs through every chapter and back without a joint snapping', () => {
  const { robot, joints, seen } = skeleton()
  const rig = createRig(robot),
    watch = new Watch(joints)
  const dt = 1 / 30,
    speed = 1.3
  const body = new T.Euler(0, 0, 0, 'YZX'),
    facing = new T.Quaternion(),
    before = new T.Quaternion()
  let t = 0,
    turned = 0
  const play = (progress: number, v: number) => {
    t += dt
    const presence = (at: number) => ease(1 - Math.abs(progress - at) * 4)
    const pose = rig.update({
      ...calm,
      t,
      dt,
      ...scroll(progress, v),
      workspace: presence(0.5),
      guilink: presence(5.35),
      sales: presence(5.75),
      education: ease(1 - Math.abs(progress - 9)),
    })
    expect(flat(pose).every(Number.isFinite)).toBe(true)
    expect(pose.energy).toBeGreaterThanOrEqual(0)
    expect(pose.energy).toBeLessThanOrEqual(1)
    before.copy(facing)
    facing.setFromEuler(body.set(pose.pitch, pose.yaw, pose.roll))
    if (t > dt) turned = Math.max(turned, before.angleTo(facing))
    watch.frame()
  }
  for (let p = 0; p < 13; p += speed * dt) play(p, speed)
  for (let i = 0; i < 60; i++) play(13, 0)
  for (let p = 13; p > 0; p -= speed * dt) play(p, -speed)
  expect(watch.worst).toBeLessThan(0.65)
  expect(turned).toBeLessThan(0.35)
  expect(seen).toContain('determined')
  expect(seen.size).toBeGreaterThan(4)
})

it('survives stalls, frozen clocks and teleports', () => {
  const { robot, joints } = skeleton()
  const rig = createRig(robot),
    watch = new Watch(joints)
  rig.update({ ...calm, t: 5, dt: 0 })
  watch.frame()
  const held = joints.map((j) => j.quaternion.clone())
  rig.update({ ...calm, t: 5, dt: 0 })
  joints.forEach((j, i) => expect(held[i].angleTo(j.quaternion)).toBeLessThan(1e-3))
  for (let i = 0; i < 200; i++) {
    const p = (i * 7.3) % 13
    rig.update({ ...calm, t: i * 40, dt: 0.12, ...scroll(p, i % 2 ? 5 : -5), landed: i % 9 })
    watch.frame()
  }
  // Converges to the same chapter pose no matter what happened before.
  const fresh = skeleton(),
    other = createRig(fresh.robot)
  for (let i = 0; i < 400; i++) {
    const input = { ...calm, t: 9000 + i / 60, progress: 9 }
    rig.update(input)
    other.update(input)
  }
  expect(
    robot.arms[1].shoulder.quaternion.angleTo(fresh.robot.arms[1].shoulder.quaternion),
  ).toBeLessThan(0.02)
})

it('looks the same at 30 and 120 frames per second', () => {
  const [slow, fast] = [30, 120].map((rate) => {
    const { robot } = skeleton()
    const rig = createRig(robot)
    for (let i = 0; i <= rate * 1.2; i++)
      rig.update({ ...calm, t: i / rate, dt: 1 / rate, progress: 0, greet: i / rate })
    return robot
  })
  expect(slow.head.quaternion.angleTo(fast.head.quaternion)).toBeLessThan(0.05)
  expect(slow.arms[1].shoulder.quaternion.angleTo(fast.arms[1].shoulder.quaternion)).toBeLessThan(
    0.2,
  )
})

it.each<Trick>(['flip', 'spin', 'dance', 'cheer'])('%s hands the body back at rest', (trick) => {
  const { robot, joints } = skeleton(),
    twin = skeleton()
  const rig = createRig(robot),
    reference = createRig(twin.robot),
    watch = new Watch(joints)
  const input = { ...calm, progress: 7 }
  let t = 0,
    last: RigPose = { lift: 0, pitch: 0, yaw: 0, roll: 0, energy: 0 },
    peak = 0
  for (let i = 0; i < 300; i++) {
    t += 1 / 60
    if (i === 60) {
      rig.play(trick)
      expect(rig.busy).toBe(true)
    }
    last = { ...rig.update({ ...input, t }) }
    reference.update({ ...input, t })
    if (i > 60) peak = Math.max(peak, last.energy)
    watch.frame()
  }
  expect(rig.busy).toBe(false)
  expect(peak).toBeGreaterThan(0.11)
  expect(watch.worst).toBeLessThan(0.45)
  const calmPose = reference.update({ ...input, t, dt: 0 })
  expect(last.pitch).toBeCloseTo(calmPose.pitch, 1)
  expect(last.yaw).toBeCloseTo(calmPose.yaw, 1)
  expect(last.lift).toBeCloseTo(calmPose.lift, 1)
  joints.forEach((j, i) =>
    expect(j.quaternion.angleTo(twin.joints[i].quaternion)).toBeLessThan(0.06),
  )
})

it('refuses tricks in the tunnel and in reduced motion', () => {
  const rig = createRig(skeleton().robot)
  rig.play('flip')
  expect(rig.busy).toBe(false)
  rig.update({ ...calm, dive: 1, progress: 6.5 })
  rig.play('flip')
  expect(rig.busy).toBe(false)
  rig.update({ ...calm, still: true })
  rig.play('dance')
  expect(rig.busy).toBe(false)
})

it('holds one timeless pose per chapter in reduced motion', () => {
  const { robot, joints, eyes } = skeleton()
  const rig = createRig(robot)
  const poses = new Set<string>()
  for (let progress = 0; progress <= 13; progress++) {
    const shot = (t: number) => {
      const pose = rig.update({ ...calm, still: true, t, progress, idle: t, greet: t, landed: t })
      return [
        ...flat(pose),
        eyes.x,
        eyes.y,
        eyes.lid,
        ...joints.flatMap((j) => j.quaternion.toArray()),
      ]
        .map((v) => v.toFixed(5))
        .join()
    }
    const first = shot(0.4)
    rig.update({ ...calm, still: true, t: 3, progress: (progress + 5) % 13 })
    expect(shot(77.7)).toBe(first)
    poses.add(first)
  }
  expect(poses.size).toBe(14)
})

it('yawns when ignored and wakes at once', () => {
  const { robot, seen, eyes } = skeleton()
  const rig = createRig(robot)
  for (let i = 0; i < 60 * 20; i++) rig.update({ ...calm, t: i / 60, idle: i / 60 })
  expect(seen).toContain('sleepy')
  expect(eyes.lid).toBeGreaterThan(0.3)
  seen.clear()
  rig.update({ ...calm, t: 20, idle: 0 })
  expect([...seen]).toEqual(['surprised'])
})

it('shows nothing but the hover glow at rest and cleans up after itself', () => {
  const { robot } = skeleton(),
    scene = new T.Scene(),
    skin = new T.MeshBasicMaterial()
  scene.add(robot.root)
  const kit = { scene, shell: skin, rubber: skin, paint: skin }
  const effects = createEffects({ ...kit, ...robot } as unknown as Actor, false)
  const lit = () => scene.children.filter((o) => o !== robot.root && o.visible).length
  const tint = new T.Color('#fff')
  const link = { at: new T.Vector3(), arm: 1 as const, power: 0, tint }
  const frame = { still: false, unit: 1, dive: 0, tint, link, dt: 1 / 60 }
  let t = 0
  const run = (seconds: number, progress: number, energy: number, landed = 60) => {
    for (let u = 0; u < seconds; u += 1 / 60) {
      t += 1 / 60
      robot.root.position.x += energy * 0.03
      const chapter = Math.round(progress)
      effects.update({
        ...frame,
        t,
        progress,
        energy,
        speed: energy > 0.5 ? 1 : 0,
        landed: landed + u,
        chapter,
      })
    }
    return lit()
  }
  expect(run(2, 0, 0)).toBe(0)
  expect(run(1, 0, 0.12)).toBe(1)
  expect(run(0.5, 2.5, 1)).toBe(3)
  expect(run(0.2, 3, 0.12, 0)).toBeGreaterThan(3)
  expect(run(3, 3, 0.12, 0)).toBe(1)
  expect(run(0.5, 11, 0.12)).toBe(2)
  expect(run(0.5, 13, 0.12)).toBe(1)
  expect(robot.head.children[robot.head.children.length - 1].visible).toBe(true)
  effects.dispose()
  expect(scene.children).toEqual([robot.root])
})
