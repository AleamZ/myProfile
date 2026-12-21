import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function createMascot(canvas: HTMLCanvasElement, color: string, emblem?: T.Mesh) {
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
    paint = mat(color, 0.24, 0.33)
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
  if (emblem) {
    disk(root, rubber, 0.303, 0.055, 0, -0.68, 0.575, 'z')
    disk(root, paint, 0.282, 0.04, 0, -0.68, 0.592, 'z')
    disk(root, visor, 0.255, 0.032, 0, -0.68, 0.603, 'z')
    emblem.position.set(0, -0.68, 0.635)
    root.add(emblem)
  } else {
    disk(root, rubber, 0.25, 0.055, 0, -0.68, 0.575, 'z')
    disk(root, paint, 0.204, 0.06, 0, -0.68, 0.584, 'z')
    for (const s of [-1, 1])
      box(root, shine, 0.057, 0.19, 0.025, 0.012, s * 0.054, -0.68, 0.617).rotation.z = -0.41
  }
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
  return {
    renderer,
    scene,
    camera,
    env,
    key,
    rim,
    shell,
    edge,
    rubber,
    paint,
    shine,
    led,
    group,
    part,
    box,
    ball,
    disk,
    root,
    head,
    eyes,
    aerial,
    arms,
    legs,
    ears,
    map,
    aura,
  }
}
