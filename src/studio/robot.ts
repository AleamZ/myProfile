import * as T from 'three'
import { createMascot } from './mascot'

export interface Pose {
  steps: number[]
  local: number
  yaw: number
  pitch: number
  color: string
  wave: number
  paused: boolean
  dragging: boolean
  exploded: boolean
}

export function mountRobot(canvas: HTMLCanvasElement, pose: Pose, failed: () => void) {
  const { renderer, scene, camera, env, edge, rubber, paint, shine, group, part, box, ball, root, head, eyes, aerial, arms, legs, ears, map, aura } = createMascot(canvas, pose.color)
  // Props live in camera space so turning the character doesn't rotate the entire stage.
  const laptop = group(scene, 0, -0.97, 1.1)
  box(laptop, edge, 2.38, 0.115, 1.22, 0.054, 0, 0, 0)
  const lid = group(laptop, 0, 0, 0.55)
  box(lid, rubber, 2.32, 1.26, 0.1, 0.05, 0, 0.62, 0)
  box(lid, paint, 2.26, 1.19, 0.052, 0.025, 0, 0.625, 0.048)
  for (const sign of [-1, 1])
    box(lid, shine, 0.105, 0.38, 0.025, 0.012, sign * 0.119, 0.63, 0.08).rotation.z = -0.42

  const clock = group(scene, 0, 0.25, -0.55)
  function ring(parent: T.Object3D, r: number, thickness: number, m: T.Material) {
    return part(parent, new T.TorusGeometry(r, thickness, 8, 96), m, 0, 0, 0)
  }
  ring(clock, 2.35, 0.045, paint)
  for (let i = 0; i < 48; i++) {
    const pivot = group(clock)
    pivot.rotation.z = (i * Math.PI) / 24
    box(
      pivot,
      i % 4 === 0 ? paint : edge,
      i % 4 === 0 ? 0.074 : 0.033,
      i % 4 === 0 ? 0.25 : 0.11,
      0.045,
      0.015,
      0,
      2.14,
      0,
    )
  }
  const hand = group(clock)
  box(hand, paint, 0.084, 2.13, 0.08, 0.035, 0, 1.065, 0.08)
  ball(hand, paint, 0.13, 0, 2.35, 0.08)

  const atom = group(scene, 0, 0.2, 0)
  const tokens: T.Group[] = []
  const labels: T.CanvasTexture[] = []
  for (const [i, text] of ['TS', 'JS', 'CSS', '3D', 'UI', '</>'].entries()) {
    const track = group(atom)
    track.rotation.set(0.46, 0, -0.32, 'ZXY')
    if (i === 0) ring(track, 2.14, 0.017, edge)
    const token = group(track)
    box(token, i % 2 ? rubber : paint, 0.65, 0.65, 0.4, 0.11, 0, 0, 0)
    const face = document.createElement('canvas')
    face.width = face.height = 128
    const pen = face.getContext('2d')!
    pen.font = 'bold ' + (text.length === 3 ? 48 : 64) + 'px Arial'
    pen.fillStyle = 'white'
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText(text, 64, 68)
    const texture = new T.CanvasTexture(face)
    labels.push(texture)
    part(
      token,
      new T.PlaneGeometry(0.58, 0.58),
      new T.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }),
      0,
      0,
      0.205,
    )
    tokens.push(token)
  }
  const plane = group(scene)
  const paper = new T.MeshStandardMaterial({ color: 0xeef5ff, side: T.DoubleSide })
  const fold = new T.MeshStandardMaterial({ color: 0x75a8ff, side: T.DoubleSide })
  for (const s of [-1, 1]) {
    const tip = [-0.92, 0, 0],
      crease = [0.52, -0.04, s * 0.12]
    for (const [m, v] of [
      [paper, [0.76, 0.06, s * 0.68]],
      [fold, [0.52, -0.39, 0]],
    ] as const) {
      const tri = new T.BufferGeometry()
      tri.setAttribute('position', new T.Float32BufferAttribute([...tip, ...crease, ...v], 3))
      tri.computeVertexNormals()
      part(plane, tri, m, 0, 0, 0)
    }
  }
  const trail = Array.from({ length: 10 }, (_, i) => ball(scene, shine, 0.048 - i * 0.003, 0, 0, 0))
  const props = [laptop, clock, atom, plane]
  const resized = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    camera.aspect = w / h
    camera.position.set(0, 0.25, Math.max(9.65, 9.8 / camera.aspect))
    camera.lookAt(0, 0.18, 0)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    dirty = true
  })
  let split = 0,
    visible = true,
    dirty = true,
    frame = 0,
    last = 0,
    t = 0,
    previous = '',
    waveStart = 0,
    waveId = 0
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
  })
  resized.observe(canvas)
  observer.observe(canvas)
  function render(ms: number) {
    frame = requestAnimationFrame(render)
    if (!visible || document.hidden) return
    const input = [
      pose.color,
      pose.yaw,
      pose.pitch,
      pose.paused,
      pose.wave,
      pose.exploded,
      ...pose.steps,
    ].join()
    if (pose.paused && !dirty && input === previous) return
    if (!dirty && ms - last < (innerWidth < 750 ? 30 : 15)) return
    const dt = Math.min((ms - last) / 1000, 0.05)
    last = ms
    if (!pose.paused) t += dt
    if (pose.wave !== waveId) {
      waveStart = t
      waveId = pose.wave
    }
    const k = pose.paused ? 1 : 1 - Math.exp(-dt * 7)
    const wave = pose.paused ? 0 : Math.max(0, 1 - (t - waveStart) / 2)
    const [dock, second, third, lastStep] = pose.steps
    const work = dock - second,
      history = second - third,
      skills = third - lastStep,
      contact = lastStep
    const phase = pose.local * Math.PI
    const bank = Math.sin((dock + second + third + lastStep) * Math.PI)
    const weights = [work, history, skills, contact].map(weight =>
      T.MathUtils.smoothstep(weight, 0.45, 1),
    )
    props.forEach((prop, i) => {
      prop.visible = weights[i] > 0.002
      prop.scale.setScalar(Math.max(0.001, weights[i]))
    })
    laptop.scale.multiplyScalar(0.88)
    laptop.rotation.y = 0.46 + 0.045 * Math.cos(t)
    laptop.rotation.z = 0.04 * Math.sin(t * 1.6)
    laptop.position.set(0.26, -1.14 - 0.48 * (1 - weights[0]) + 0.04 * Math.sin(t * 1.8), 1.1)
    lid.rotation.x = 1.48 - (1.69 + 0.11 * Math.sin(phase)) * work
    clock.rotation.y = -0.32 + 0.22 * Math.sin(phase)
    clock.rotation.x = 0.13
    hand.rotation.z = -phase * 2 - t * 0.29
    if (atom.visible)
      tokens.forEach((token, i) => {
        const a = t * 0.5 + phase * 2 + (i * Math.PI) / 3
        token.position.set(2.14 * Math.cos(a), 2.14 * Math.sin(a), 0)
        token.quaternion.copy(token.parent!.quaternion).invert()
        token.rotateY(0.35 * Math.cos(a))
      })
    function flight(o: T.Object3D, u: number) {
      o.position.set(
        1.79 * Math.cos(u),
        0.13 + 1.47 * Math.cos(u) - 0.92 * Math.sin(u),
        1.42 * Math.sin(u),
      )
    }
    const angle = t * 0.92 + contact * Math.PI
    flight(plane, angle)
    plane.scale.multiplyScalar(0.72)
    plane.rotation.set(0.44, angle - Math.PI / 2, -0.37)
    trail.forEach((o, i) => {
      o.visible = plane.visible
      o.scale.setScalar(weights[3])
      flight(o, angle - (i + 3) * 0.092)
    })
    paint.color.set(pose.color)
    split += ((pose.exploded ? 1 - dock : 0) - split) * k
    root.scale.setScalar((1 - 0.19 * split) * (1 - 0.32 * dock - 0.13 * skills + 0.06 * work))
    head.position.y = 1.02 + 0.39 * split
    eyes.position.z = 1.09 + 0.34 * split
    aerial.position.y = 0.83 + 0.2 * split
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1
      ears[i].position.x = side * split * 0.66
      arms[i].position.x = side * (0.76 + 0.62 * split)
      legs[i].position.y = -1.24 - 0.39 * split
    }
    root.position.x = -0.13 * work
    root.position.y = Math.sin(t * 1.8) * 0.056 + 0.34 * work + 0.08 * history + 0.05 * skills
    root.rotation.y +=
      (-0.37 -
        0.25 * split +
        pose.yaw * 0.86 +
        0.31 * bank +
        0.85 * work +
        0.2 * history +
        0.66 * skills +
        0.17 * contact -
        root.rotation.y) *
      k
    root.rotation.z = 0.07 - 0.09 * work - 0.16 * bank + 0.036 * Math.sin(t * 1.37)
    head.rotation.y += (Math.sin(pose.yaw) * 0.32 - head.rotation.y) * k
    head.rotation.x += (pose.pitch * (0.34 - 0.2 * dock) + work * 0.23 + 0.044 * Math.sin(t * 2) - head.rotation.x) * k
    head.rotation.z = 0.065 - 0.09 * work + 0.04 * Math.cos(t * 1.43)
    eyes.scale.y = pose.paused ? 1 : 1 - 0.92 * Math.pow(Math.max(0, Math.cos(1.7 * t + 2)), 160)
    arms[0].rotation.z = -0.42 + 0.12 * Math.sin(t * 1.5)
    arms[1].rotation.z = 1.02 + wave * (1.11 + 0.21 * Math.sin(t * 12)) + 0.13 * Math.cos(2 * t)
    arms[1].rotation.x = -0.72
    arms[0].rotation.x = -0.22
    legs[0].rotation.x = -0.58 + 0.17 * Math.sin(t * 1.8)
    legs[1].rotation.x = 0.33 - 0.12 * Math.sin(t * 1.8)
    legs[0].rotation.z = -0.25
    legs[1].rotation.z = 0.15

    arms[0].rotation.x -= work * (0.85 + 0.075 * Math.sin(t * 9))
    arms[1].rotation.x -= work * (0.37 - 0.075 * Math.sin(t * 9))
    arms[1].rotation.z += contact * (1.09 + 0.28 * Math.sin(t * 6)) + skills * 0.45 - work * 0.76
    arms[0].rotation.z -= history * (0.87 + 0.44 * Math.sin(phase)) + skills * 0.91
    legs[0].rotation.x -= work * 0.46
    legs[1].rotation.x -= work * 1.19
    renderer.render(scene, camera)
    dirty = false
    previous = input
    canvas.style.opacity = '1'
  }
  canvas.addEventListener('webglcontextlost', failed)
  frame = requestAnimationFrame(render)
  return () => {
    cancelAnimationFrame(frame)
    resized.disconnect()
    observer.disconnect()
    canvas.removeEventListener('webglcontextlost', failed)
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    labels.forEach((label) => label.dispose())
    map.dispose()
    aura.dispose()
    env.dispose()
    renderer.dispose()
  }
}
