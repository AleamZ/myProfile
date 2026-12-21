import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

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
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 750 ? 1.5 : 1.8))
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.07
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 40)
  const pm = new T.PMREMGenerator(renderer),
    studio = new RoomEnvironment()
  const env = pm.fromScene(studio, 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.74
  studio.dispose()
  pm.dispose()
  const key = new T.DirectionalLight(0xfffcf4, 2.2),
    rim = new T.DirectionalLight(0xbcd9ff, 3)
  key.position.set(-4, 6, 3)
  rim.position.set(4, 3, -4)
  scene.add(key, rim, new T.HemisphereLight(0xd5e6ff, 0x7180a1, 0.6))
  function mat(color: string, roughness = 0.32, metalness = 0.12) {
    return new T.MeshStandardMaterial({ color, roughness, metalness })
  }
  const shell = mat('#e5eaf3', 0.24, 0.29),
    edge = mat('#9ca9bf', 0.32, 0.69),
    rubber = mat('#10172a', 0.42, 0.32)
  const visor = mat('#060c1b', 0.19, 0.44),
    paint = mat(pose.color, 0.24, 0.33)
  visor.envMapIntensity = 0.16
  const led = new T.MeshBasicMaterial({ color: '#81efff', toneMapped: false })
  const shine = new T.MeshBasicMaterial({ color: '#fff', toneMapped: false })
  const group = (p: T.Object3D, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    p.add(g)
    return g
  }
  function part(p: T.Object3D, g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    p.add(mesh)
    return mesh
  }
  function box(
    p: T.Object3D,
    m: T.Material,
    w: number,
    h: number,
    d: number,
    r: number,
    x: number,
    y: number,
    z: number,
  ) {
    return part(p, new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z)
  }
  function disk(
    p: T.Object3D,
    m: T.Material,
    r: number,
    d: number,
    x: number,
    y: number,
    z: number,
    axis = 'y',
  ) {
    const o = part(p, new T.CylinderGeometry(r, r, d, 48), m, x, y, z)
    if (axis === 'x') o.rotation.z = Math.PI / 2
    if (axis === 'z') o.rotation.x = Math.PI / 2
    return o
  }
  function ball(p: T.Object3D, m: T.Material, r: number, x: number, y: number, z: number) {
    return part(p, new T.SphereGeometry(r, 32, 20), m, x, y, z)
  }
  const root = group(scene),
    head = group(root, 0, 1.02),
    eyes = group(head, 0, 0.03, 1.09)
  const ears: T.Group[] = []
  // Rounded ceramic helmet and recessed glass
  box(head, shell, 2.66, 1.95, 1.95, 0.78, 0, 0, 0)
  box(head, rubber, 2.54, 1.76, 1.4, 0.68, 0, 0, 0.31)
  box(head, visor, 2.49, 1.7, 1.36, 0.66, 0, 0, 0.39)
  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = glowCanvas.height = 128
  const ctx = glowCanvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(glowCanvas)
  const aura = new T.SpriteMaterial({
    map,
    color: 0x00bfff,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const s of [-1, 1]) {
    const glow = new T.Sprite(aura)
    glow.scale.set(0.63, 0.95, 1)
    glow.position.set(s * 0.44, 0, 0.05)
    eyes.add(glow)
    box(eyes, led, 0.174, 0.43, 0.16, 0.08, s * 0.44, 0, -0.055)
    const ear = group(head)
    ears.push(ear)
    for (const [m, r, x, d] of [
      [rubber, 0.55, 1.29, 0.19],
      [edge, 0.5, 1.4, 0.095],
      [paint, 0.465, 1.48, 0.14],
      [shell, 0.34, 1.56, 0.06],
      [paint, 0.24, 1.597, 0.022],
    ] as const)
      disk(ear, m, r, d, s * x, 0, -0.03, 'x')
    for (let i = -1; i <= 1; i++)
      box(ear, shine, 0.016, 0.17 - Math.abs(i) * 0.05, 0.032, 0.008, s * 1.612, 0, i * 0.075 - 0.03)
    for (let i = 0; i < 3; i++)
      box(head, rubber, 0.04, 0.22, 0.08, 0.02, s * 1.22, 0.1, -0.67 + i * 0.105).rotation.x = 0.25
  }
  const smile = new T.QuadraticBezierCurve3(
    new T.Vector3(-0.14, -0.2, 1.08),
    new T.Vector3(0, -0.34, 1.08),
    new T.Vector3(0.14, -0.2, 1.08),
  )
  part(head, new T.TubeGeometry(smile, 20, 0.026, 8, false), led, 0, 0, 0)
  const aerial = group(head, 0.73, 0.83, -0.16)
  aerial.rotation.z = -0.32
  disk(aerial, rubber, 0.12, 0.18, 0, 0.08, 0)
  disk(aerial, edge, 0.042, 0.42, 0, 0.33, 0)
  ball(aerial, paint, 0.124, 0, 0.54, 0)
  // Floating chassis, collar, harness and inset insignia
  disk(root, rubber, 0.43, 0.36, 0, -0.06, 0)
  disk(root, paint, 0.49, 0.08, 0, -0.14, 0)
  box(root, rubber, 1.54, 1.13, 0.62, 0.23, 0, -0.65, -0.49)
  box(root, shell, 1.47, 1.19, 1.16, 0.43, 0, -0.74, 0)
  disk(root, rubber, 0.25, 0.055, 0, -0.68, 0.575, 'z')
  disk(root, paint, 0.204, 0.06, 0, -0.68, 0.584, 'z')
  for (const s of [-1, 1])
    box(root, shine, 0.057, 0.19, 0.025, 0.012, s * 0.054, -0.68, 0.617).rotation.z = -0.41
  for (let i = -1; i <= 1; i++) box(root, edge, 0.06, 0.045, 0.027, 0.012, i * 0.095, -1.025, 0.553)
  const arms: T.Group[] = [],
    legs: T.Group[] = []
  for (const s of [-1, 1]) {
    const arm = group(root, s * 0.76, -0.49)
    arms.push(arm)
    ball(arm, rubber, 0.23, 0, 0, 0)
    box(arm, shell, 0.49, 0.66, 0.59, 0.23, 0, -0.29, 0)
    disk(arm, paint, 0.244, 0.093, 0, -0.5, 0)
    disk(arm, rubber, 0.17, 0.28, 0, -0.645, 0)
    const wrist = group(arm, 0, -0.78, 0.03)
    wrist.rotation.x = -0.37
    box(wrist, rubber, 0.46, 0.4, 0.32, 0.13, 0, -0.07, 0)
    for (let j = -1; j <= 1; j++)
      box(wrist, shell, 0.14, 0.29 - 0.04 * Math.abs(j), 0.23, 0.068, j * 0.16, -0.3, 0).rotation.z =
        j * 0.09
    box(wrist, shell, 0.155, 0.28, 0.18, 0.076, -s * 0.24, -0.11, 0.09).rotation.z = -s * 0.55
    const leg = group(root, s * 0.39, -1.24)
    legs.push(leg)
    disk(leg, rubber, 0.2, 0.38, 0, -0.1, 0)
    box(leg, shell, 0.6, 0.59, 0.67, 0.21, 0, -0.4, 0)
    box(leg, paint, 0.6, 0.23, 0.76, 0.113, 0, -0.59, 0.06)
    box(leg, rubber, 0.52, 0.08, 0.6, 0.039, 0, -0.696, 0.06)
    for (let j = -1; j <= 1; j++) box(leg, edge, 0.06, 0.036, 0.25, 0.018, j * 0.128, -0.733, 0.06)
  }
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
