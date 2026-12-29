import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { studioLight } from './studio'

// Renderer, lights, shared materials and small modelling helpers used by every stage module.
export function createKit(canvas: HTMLCanvasElement, color: string) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  // Reading the compile logs forces the driver to finish, which blocks the first frame.
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.07
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 60)
  const key = new T.DirectionalLight(0xfffcf4, 1.7),
    rim = new T.DirectionalLight(0xbcd9ff, 3.5),
    fill = new T.HemisphereLight(0xd5e6ff, 0x7180a1, 0.16)
  key.position.set(-4, 7, 6)
  rim.position.set(3, 4, -3)
  // Targets are in the scene so the lights can follow the robot.
  scene.add(key.target, rim.target)
  function mat(color: string, roughness = 0.32, metalness = 0.12) {
    return new T.MeshStandardMaterial({ color, roughness, metalness })
  }
  const shell = mat('#e5eaf3', 0.24, 0.29),
    edge = mat('#9ca9bf', 0.32, 0.69),
    rubber = mat('#10172a', 0.42, 0.32),
    visor = mat('#060c1b', 0.19, 0.44),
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
  function part(p: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) {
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
  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = glowCanvas.height = 128
  const ctx = glowCanvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  // Soft round sprite for points and halos.
  const map = new T.CanvasTexture(glowCanvas)
  return {
    renderer,
    scene,
    camera,
    key,
    rim,
    fill,
    shell,
    edge,
    rubber,
    visor,
    paint,
    shine,
    led,
    map,
    group,
    part,
    box,
    ball,
    disk,
  }
}
export type Kit = ReturnType<typeof createKit>

/** Blocks for most of a second. Start other shader builds first, so they run meanwhile. */
export function lightStage({ renderer, scene }: Kit) {
  const env = studioLight(renderer)
  scene.environment = env.texture
  scene.environmentIntensity = 0.88
  return env
}
