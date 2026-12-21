import * as T from 'three'
import { frameAt } from './dispatch'

export function drawBoard(board: HTMLDivElement) {
  const canvas = board.querySelector('canvas')!
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-50, 50, 50, -50, 0.1, 400)
  camera.position.z = 180
  const key = new T.DirectionalLight('#f6ffff', 2.6)
  key.position.set(-6, 7, 3)
  scene.add(key, new T.HemisphereLight('#d6f4ff', '#659bff', 1.6))
  const palette = ['#ff9761', '#6dffd3', '#b1a2ff', '#58caff']
  function solid(parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, y = 0) {
    const o = new T.Mesh(geo, mat)
    o.position.y = y
    parent.add(o)
    return o
  }
  const radial = document.createElement('canvas')
  radial.width = radial.height = 96
  const c = radial.getContext('2d')!
  const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
  g.addColorStop(0, 'white')
  g.addColorStop(0.32, '#ffffff60')
  g.addColorStop(1, '#ffffff00')
  c.fillStyle = g
  c.fillRect(0, 0, 96, 96)
  const tex = new T.CanvasTexture(radial)
  function halo(parent: T.Object3D, color: string, size: number) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    sprite.scale.setScalar(size)
    parent.add(sprite)
    return sprite
  }
  const dark = new T.MeshStandardMaterial({ color: '#192f42', roughness: 0.36, metalness: 0.54 })
  const nodes = palette.map((color, i) => {
    const group = new T.Group()
    scene.add(group)
    const base = new T.Group()
    group.add(base)
    base.rotation.x = 0.39
    const lit = new T.MeshBasicMaterial({ color })
    const steel = new T.MeshStandardMaterial({
      color,
      metalness: 0.32,
      roughness: 0.27,
      emissive: color,
      emissiveIntensity: 0.23,
    })
    for (const [y, r, mat] of [
      [-1.25, 7.1, dark],
      [-0.58, 6.86, lit],
      [0, 6.8, dark],
    ] as const) {
      solid(base, new T.CylinderGeometry(r, r * 0.955, 0.61, 48), mat, y)
    }
    for (const r of [4.45, 6.6])
      solid(base, new T.TorusGeometry(r, 0.095, 6, 64), lit, 0.37).rotation.x = Math.PI / 2
    const core = new T.Group()
    group.add(core)
    const shapes = [
      () => new T.IcosahedronGeometry(3.36),
      () => new T.BoxGeometry(4.3, 4.3, 4.3),
      () => new T.OctahedronGeometry(3.7),
      () => new T.TorusKnotGeometry(2.05, 0.72, 72, 10),
    ]
    const shape = shapes[i]()
    solid(core, shape, steel)
    core.add(
      new T.LineSegments(
        new T.EdgesGeometry(shape, 30),
        new T.LineBasicMaterial({ color: '#e2fffc', transparent: true, opacity: 0.6 }),
      ),
    )
    const glow = halo(core, color, 19)
    const band = solid(group, new T.TorusGeometry(5.1, 0.08, 8, 72), lit, 4)
    const pulse = solid(base, new T.TorusGeometry(7, 0.1, 5, 64), lit, 0.3)
    pulse.rotation.x = Math.PI / 2
    return { group, core, band, pulse, glow, steel }
  })
  const lanes = palette.slice(1).map((color) => {
    const line = new T.Line(
      new T.BufferGeometry(),
      new T.LineBasicMaterial({ color, transparent: true, opacity: 0.68 }),
    )
    scene.add(line)
    const packet = new T.Group()
    scene.add(packet)
    const tint = new T.MeshBasicMaterial({ color })
    const arrow = solid(packet, new T.ConeGeometry(0.92, 2.65, 8), tint)
    halo(arrow, color, 8)
    const tail = Array.from({ length: 12 }, (_, i) =>
      solid(packet, new T.SphereGeometry(0.42 - i * 0.029, 8, 6), tint),
    )
    return { line, packet, arrow, tail, tint, curve: new T.CubicBezierCurve3() }
  })
  let oldTime = 0,
    oldIndex = -1
  const up = new T.Vector3(0, 1, 0)
  function draw(time: number, selected: number) {
    oldTime = time
    oldIndex = selected
    const { agents, phase, count } = frameAt(time)
    nodes.forEach(({ group, core, band, pulse, glow, steel }, i) => {
      const chosen = selected === i - 1
      const busy = i === 0 ? phase === 0 || phase === 3 : phase === 1
      const done = i > 0 && agents[i - 1].received === 1
      const size = (i === 0 ? 1.03 : 0.91) * (chosen ? 1.12 : 1)
      group.scale.setScalar(size)
      core.position.y = 4.55 + 0.45 * Math.sin(time * 2.4 + i)
      core.rotation.set(0.48 + time * 0.32, time * 0.73 + i, 0.18 * time)
      band.rotation.set(1.15, 0.1, 0.47 * Math.sin(time * 1.22 + i), 'ZXY')
      glow.material.opacity = busy ? 0.57 : 0.23
      steel.emissiveIntensity = busy ? 0.45 + 0.19 * Math.sin(time * 5) : 0.15
      pulse.visible = busy || chosen || done
      pulse.scale.setScalar(1 + 0.105 * (1 + Math.sin(time * 4 + i)))
      if (i === 0) pulse.scale.multiplyScalar(1 + 0.033 * count)
    })
    lanes.forEach(({ curve, line, packet, arrow, tail, tint }, i) => {
      const a = agents[i],
        back = phase >= 2
      const p = a.position
      line.material.opacity = selected === i ? 0.95 : 0.56
      packet.visible = p > 0 && p < 1
      if (!packet.visible) return
      tint.color.set(back ? palette[i + 1] : palette[0])
      curve.getPoint(p, arrow.position)
      arrow.quaternion.setFromUnitVectors(up, curve.getTangent(p).multiplyScalar(back ? -1 : 1))
      tail.forEach((dot, j) => {
        const t = p + (back ? 1 : -1) * (j + 1) * 0.014
        dot.visible = t > 0 && t < 1
        if (dot.visible) curve.getPoint(t, dot.position)
      })
    })
    renderer.render(scene, camera)
  }
  function resize() {
    const w = board.clientWidth,
      h = board.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const width = (100 * w) / h
    camera.left = -width / 2
    camera.right = width / 2
    camera.updateProjectionMatrix()
    nodes[0].group.position.set(0, 34, 0)
    lanes.forEach(({ line, curve }, i) => {
      const x = (i - 1) * width * 0.34
      nodes[i + 1].group.position.set(x, -21, 0)
      curve.v0.set(0, 17, 0)
      curve.v1.set(0, 3, 14)
      curve.v2.set(x, 10, 6)
      curve.v3.set(x, -15, 0)
      line.geometry.setFromPoints(curve.getPoints(60))
      line.geometry.computeBoundingSphere()
    })
    draw(oldTime, oldIndex)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(board)
  resize()
  return {
    draw,
    dispose() {
      ro.disconnect()
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Sprite) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      tex.dispose()
      renderer.dispose()
    },
  }
}
