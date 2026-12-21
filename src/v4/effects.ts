import * as T from 'three'
import type { createMascot } from '../studio/mascot'
import { clamp, ease } from '../v3/journey'

export function effects(m: ReturnType<typeof createMascot>, low: boolean) {
  const { group, root, scene, head, box, ball, part, disk, map, rubber, paint, led } = m
  const cyan = new T.MeshBasicMaterial({
    color: 0x82fff3,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const glow = new T.SpriteMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    color: '#61eeff',
  })
  const pack = group(root, 0, -0.62, -0.58)
  const jets = [-1, 1].map((sign) => {
    const engine = group(pack, sign * 0.66, 0, 0)
    disk(engine, rubber, 0.225, 0.68, 0, 0, 0)
    disk(engine, paint, 0.236, 0.15, 0, -0.18, 0)
    disk(engine, led, 0.18, 0.06, 0, -0.35, 0)
    const flame = group(engine, 0, -0.38, 0)
    part(flame, new T.ConeGeometry(0.155, 1, 16), cyan, 0, -0.5, 0).rotation.z = Math.PI
    const halo = new T.Sprite(glow)
    halo.scale.set(0.8, 1.8, 1)
    halo.position.y = -0.36
    flame.add(halo)
    return { engine, flame }
  })
  const helmet = group(head)
  const glass = new T.MeshPhysicalMaterial({
    color: 0x85ddff,
    roughness: 0.16,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  })
  ball(helmet, glass, 1.65, 0, 0, 0).scale.y = 0.89
  part(helmet, new T.TorusGeometry(1.44, 0.075, 8, 72), m.shell, 0, 0, 0.58).scale.y = 0.86
  disk(helmet, paint, 1.03, 0.13, 0, -1.05, 0)
  const sleep = part(head, new T.TorusGeometry(0.105, 0.025, 8, 28), led, 0, -0.23, 1.09)
  const smile = head.children.find(
    (c) => c instanceof T.Mesh && c.geometry instanceof T.TubeGeometry && c.material === led,
  )
  const holo = group(scene)
  const pane = new T.MeshBasicMaterial({
    color: 0x38f2ff,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
    side: T.DoubleSide,
  })
  part(holo, new T.PlaneGeometry(2.5, 1.38), pane, 0, 0, 0)
  for (const sign of [-1, 1]) {
    box(holo, cyan, 2.5, 0.017, 0.02, 0.004, 0, 0.69 * sign, 0)
    box(holo, cyan, 0.017, 1.38, 0.02, 0.004, 1.25 * sign, 0, 0)
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.42 - i * 0.28
    ball(holo, cyan, 0.055, -1, y, 0)
    box(holo, cyan, 1.54 - i * 0.16, 0.035, 0.02, 0.006, -0.03 - i * 0.08, y, 0)
  }
  const laser = box(holo, led, 2.58, 0.03, 0.035, 0.009, 0, 0, 0.04)
  const pulse = group(scene)
  for (let i = 0; i < 3; i++) part(pulse, new T.TorusGeometry(0.16, 0.014, 6, 36), cyan, 0, 0, 0)
  const count = low ? 42 : 96
  const trail = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), cyan, count)
  trail.frustumCulled = false
  scene.add(trail)
  const history = Array.from({ length: count }, () => new T.Vector3())
  const dummy = new T.Object3D()
  const previous = new T.Vector3()
  let first = true
  const puff = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 5),
    new T.MeshBasicMaterial({
      color: '#ffd898',
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
    32,
  )
  puff.frustumCulled = false
  scene.add(puff)
  const burstOrigin = new T.Vector3()
  const bubble = new T.InstancedMesh(new T.TorusGeometry(1, 0.09, 6, 20), cyan, 32)
  bubble.frustumCulled = false
  scene.add(bubble)
  const lastSpeed = new T.Vector2()
  const movement = new T.Vector3(),
    nozzle = new T.Vector3(),
    instant = new T.Vector2()
  return (
    t: number,
    dt: number,
    unit: number,
    p: number,
    speed: number,
    age: number,
    landed: number,
    yawn: number,
    still: boolean,
  ) => {
    const space = ease(p - 12)
    helmet.visible = space > 0.01
    helmet.scale.setScalar(space)
    sleep.visible = yawn > 0.1
    sleep.scale.set(0.71 * yawn, yawn, 1)
    if (smile) smile.visible = !sleep.visible
    const power = still ? 0 : clamp(Math.abs(speed) * 0.58)
    const strength = Math.max(power, space * 0.38)
    pack.visible = strength > 0.02
    jets.forEach(({ engine, flame }, i) => {
      engine.rotation.z = (i ? 1 : -1) * 0.13
      flame.scale.set(1, strength * (1.2 + 0.22 * Math.sin(39 * t + i)), 1)
    })
    if (first || dt <= 0 || previous.distanceTo(root.position) > unit * 4) {
      previous.copy(root.position)
      history.forEach((v) => v.copy(previous))
      first = false
    }
    const velocity = movement.copy(root.position).sub(previous)
    previous.copy(root.position)
    lastSpeed.lerp(instant.set(velocity.x, velocity.y).multiplyScalar(1 / Math.max(dt, 0.01)), 0.28)
    trail.visible = !still && strength > 0.012
    if (trail.visible) {
      const move = 1 - Math.exp(-dt * count * 1.8)
      for (let i = count - 1; i >= 0; i--) {
        const v = history[i],
          r = i / count,
          sign = i % 2 ? 1 : -1
        if (i < 2)
          v.copy(root.position).addScaledVector(
            nozzle.set(sign * 0.62, -1, -0.62).applyQuaternion(root.quaternion),
            root.scale.x,
          )
        else v.lerp(history[i - 2], move)
        dummy.position.copy(v)
        dummy.position.y -= r * unit * 0.55
        dummy.position.x += Math.sin(22 * r + t * 7) * r * unit * 0.15
        dummy.scale.setScalar(unit * strength * (1 - r) * (0.025 + 0.085 * (1 - r)))
        dummy.updateMatrix()
        trail.setMatrixAt(i, dummy.matrix)
      }
      trail.instanceMatrix.needsUpdate = true
    } else history.forEach((v) => v.copy(root.position))
    const scan = ease(1 - Math.abs(p - 1) * 3)
    holo.visible = scan > 0.02
    holo.scale.set(unit * scan, unit * scan * (0.84 + 0.16 * Math.sin(2 * t)), unit)
    holo.position.copy(root.position)
    holo.position.y -= unit * 1.42
    holo.position.z += unit * 0.83
    holo.rotation.set(-0.17, 0.17 * Math.sin(t), 0)
    laser.position.y = Math.sin(t * 2.7) * 0.64
    const ai = ease(1 - Math.abs(p - 11) * 4)
    pulse.visible = ai > 0.02
    pulse.position.copy(root.position)
    pulse.children.forEach((ring, i) => {
      const u = (t * 0.73 + i / 3) % 1
      ring.position.x = root.scale.x * (1.1 + u * 4.4)
      ring.scale.setScalar(ai * root.scale.x * 3.1 * Math.sin(Math.PI * u))
      ring.rotation.y = 1.04
    })
    puff.visible = bubble.visible = false
    if (!still && age < 1.22 && (landed === 2 || landed === 3)) {
      const water = landed === 3,
        obj = water ? bubble : puff
      obj.visible = true
      if (age <= dt) burstOrigin.copy(root.position)
      for (let i = 0; i < 32; i++) {
        const a = i * 2.4,
          u = clamp(age * (0.83 + (i % 6) * 0.12)),
          r = (0.3 + u * (1 + (i % 4) * 0.36)) * unit
        dummy.position.copy(burstOrigin)
        dummy.position.x += Math.cos(a) * r
        dummy.position.z += Math.sin(a) * r
        dummy.position.y +=
          unit * (-0.98 + (water ? u * 3.2 : Math.sin(u * Math.PI) * (0.22 + (i % 5) * 0.12)))
        dummy.scale.setScalar(unit * (water ? 0.098 : 0.19) * Math.sin(Math.PI * u))
        dummy.updateMatrix()
        obj.setMatrixAt(i, dummy.matrix)
      }
      obj.instanceMatrix.needsUpdate = true
    }
    return lastSpeed
  }
}
