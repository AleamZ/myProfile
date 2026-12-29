import * as T from 'three'
import type { Kit } from '../v6/stage/kit'
import { ease } from '../v3/journey'
type Parts = Pick<
  Kit,
  'group' | 'scene' | 'box' | 'disk' | 'ball' | 'rubber' | 'shell' | 'edge' | 'map'
> & {
  part(
    p: T.Object3D,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ): T.Mesh<T.BufferGeometry, T.Material>
}
export function desk(m: Parts) {
  const { group, scene, box, disk, part, ball, rubber, shell, edge, map } = m
  const g = group(scene),
    monitor = group(g, -0.57, 0.4, 0)
  const ink = new T.MeshStandardMaterial({ color: '#12213a', metalness: 0.58, roughness: 0.36 })
  const top = new T.MeshPhysicalMaterial({
    color: '#22324c',
    metalness: 0.25,
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
  })
  const felt = new T.MeshStandardMaterial({ color: '#0b1526', roughness: 0.94 })
  const strip = new T.MeshBasicMaterial({ color: '#75efee' })
  box(g, top, 5.5, 0.17, 2.44, 0.08, 0, -1.3, 0.37)
  box(g, ink, 5.36, 0.1, 2.3, 0.04, 0, -1.41, 0.37)
  box(g, felt, 3.72, 0.022, 1.22, 0.01, -0.12, -1.205, 0.92)
  box(g, strip, 5.26, 0.035, 0.04, 0.01, 0, -1.36, 1.59)
  for (const x of [-2.18, 2.18]) {
    box(g, rubber, 0.22, 1.04, 1.7, 0.08, x, -1.91, 0.32)
    box(g, ink, 0.56, 0.11, 2, 0.05, x, -2.46, 0.4)
  }
  box(g, ink, 0.32, 1.4, 0.23, 0.05, -0.57, -0.51, -0.2)
  box(g, ink, 1.35, 0.11, 0.68, 0.05, -0.57, -1.14, -0.09)
  box(monitor, ink, 3.7, 2.24, 0.16, 0.075, 0, 0, 0)
  box(monitor, rubber, 2.5, 1.3, 0.22, 0.1, 0, 0, -0.12)
  box(monitor, edge, 1.5, 0.05, 0.2, 0.024, 0, 1.15, 0.05)
  // Bias light: the panel washes the space behind it with the keyboard's colour.
  const wash = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  wash.scale.set(6.4, 4.6, 1)
  wash.position.z = -0.6
  monitor.add(wash)
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 428
  const ctx = canvas.getContext('2d')!
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const surface = new T.MeshBasicMaterial({ map: texture, toneMapped: false })
  part(monitor, new T.PlaneGeometry(3.52, 2.02), surface, 0, 0.03, 0.11)
  const code = [
    'const developer = {',
    "  name: 'Nguyen Tien Dat',",
    "  stack: ['React', 'TypeScript'],",
    "  location: 'Ho Chi Minh City'",
    '}',
    '',
    'render(<Universe {...developer} />)',
  ]
  let prev = -1
  function paint(t: number, still: boolean) {
    const frame = still ? 200 : Math.floor(t * 16) % 244
    if (frame === prev) return
    prev = frame
    ctx.fillStyle = '#041423'
    ctx.fillRect(0, 0, 768, 428)
    ctx.fillStyle = '#132c43'
    ctx.fillRect(0, 0, 768, 54)
    ;['#ff857c', '#ffda80', '#65f2c4'].forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(29 + 27 * i, 27, 8, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.font = '23px Consolas, monospace'
    ctx.fillStyle = '#c2d6fc'
    ctx.fillText('universe.tsx', 301, 35)
    let left = frame
    code.forEach((line, i) => {
      ctx.fillStyle = '#6583a1'
      ctx.fillText(String(i + 1), 22, 102 + i * 39)
      ctx.fillStyle = i === 0 ? '#c69fff' : i === 6 ? '#76d4ff' : '#88fbd2'
      const text = line.slice(0, Math.max(0, left))
      ctx.fillText(text + (left >= 0 && left < line.length ? '▌' : ''), 72, 102 + i * 39)
      left -= line.length
    })
    ctx.fillStyle = '#71ffda'
    ctx.fillText('❯  Open terminal  ↵', 40, 404)
    texture.needsUpdate = true
  }
  const keyboard = group(g, -0.53, -1.08, 1.02)
  keyboard.rotation.x = 0.21
  box(keyboard, rubber, 2.55, 0.14, 0.85, 0.06, 0, 0, 0)
  const keys = Array.from({ length: 12 }, (_, i) => {
    const material = new T.MeshStandardMaterial({ color: 0x263858, emissiveIntensity: 0.78 })
    for (let j = 0; j < 4; j++)
      box(
        keyboard,
        material,
        0.166,
        0.075,
        0.154,
        0.022,
        (i - 5.5) * 0.201,
        0.092,
        j * 0.186 - 0.28,
      )
    return material
  })
  ball(g, shell, 0.21, 1.13, -1.1, 1).scale.set(1, 0.54, 1.36)
  // Mug: open lathe profile, handle and a rising wisp of steam.
  const mug = group(g, -2.52, -1.21, 0.77)
  const profile = [
    [0, 0],
    [0.23, 0],
    [0.26, 0.03],
    [0.28, 0.56],
    [0.265, 0.59],
    [0.245, 0.56],
    [0.23, 0.08],
    [0, 0.06],
  ].map(([x, y]) => new T.Vector2(x, y))
  part(mug, new T.LatheGeometry(profile, 40), shell, 0, 0, 0)
  const handle = new T.TorusGeometry(0.15, 0.036, 10, 28, Math.PI * 1.15)
  part(mug, handle, shell, -0.27, 0.3, 0).rotation.z = Math.PI * 0.44
  const coffee = new T.MeshStandardMaterial({ color: '#2a130a', roughness: 0.2 })
  disk(mug, coffee, 0.24, 0.01, 0, 0.47, 0)
  part(mug, new T.TorusGeometry(0.274, 0.014, 8, 48), strip, 0, 0.13, 0).rotation.x = Math.PI / 2
  const steam = [0, 1, 2].map((i) => {
    const puff = new T.Sprite(
      new T.SpriteMaterial({ map, transparent: true, depthWrite: false, color: '#cfe6ff' }),
    )
    puff.userData.phase = i / 3
    mug.add(puff)
    return puff
  })
  // A small plant keeps the far corner from reading as pure hardware.
  const pot = group(g, 2.4, -1.21, -0.34)
  part(pot, new T.CylinderGeometry(0.25, 0.19, 0.36, 28), shell, 0, 0.18, 0)
  const leaf = new T.MeshStandardMaterial({ color: '#2f9d74', roughness: 0.55, side: T.DoubleSide })
  const blade = new T.SphereGeometry(0.5, 12, 8)
  blade.scale(0.17, 0.62, 0.035)
  blade.translate(0, 0.31, 0)
  const fronds = Array.from({ length: 9 }, (_, i) => {
    const stem = part(pot, blade, leaf, 0, 0.32, 0)
    stem.rotation.set(0, i * 2.4, 0.26 + (i % 3) * 0.25, 'YXZ')
    stem.scale.setScalar(0.72 + (i % 4) * 0.13)
    return stem
  })
  g.traverse((o) => {
    if (!(o instanceof T.Mesh) || o.material instanceof T.MeshBasicMaterial) return
    o.castShadow = o.receiveShadow = true
  })

  const hits = Array.from(document.querySelectorAll<HTMLElement>('.desk-hit button'))
  const center = new T.Vector3()
  return {
    project(camera: T.Camera, w: number, h: number) {
      if (!hits.length) return
      hits.forEach((button, index) => {
        const active = g.visible && g.userData.active
        button.style.visibility = active ? 'visible' : 'hidden'
        if (!active) return
        const model = index ? keyboard : monitor
        model.getWorldPosition(center).project(camera)
        const span = (g.scale.x * h) / 8
        const width = (index ? 2.95 : 3.7) * span,
          height = (index ? 0.83 : 2.24) * span
        button.style.width = width + 'px'
        button.style.height = height + 'px'
        button.style.transform =
          'translate3d(' +
          (((1 + center.x) * w) / 2 - width / 2) +
          'px,' +
          (((1 - center.y) * h) / 2 - height / 2) +
          'px,0)'
      })
    },
    update(
      t: number,
      amount: number,
      x: number,
      y: number,
      unit: number,
      rgb: number,
      still: boolean,
      yaw: number,
    ) {
      g.visible = amount > 0.002
      g.userData.active = amount > 0.8
      if (!g.visible) return
      g.position.set(x, y, 0)
      g.scale.setScalar(unit * amount)
      g.rotation.set(0.17, yaw * 0.18 - 0.1, 0.02 * (1 - amount))
      const arrival = ease(amount)
      monitor.rotation.x = -(1 - arrival) * 0.8
      paint(t, still)
      keys.forEach((mat, i) =>
        mat.emissive.setHSL((rgb * 0.28 + i * 0.038 + (still ? 0 : t * 0.09)) % 1, 0.89, 0.45),
      )
      strip.color.copy(keys[3].emissive)
      wash.material.color.copy(strip.color)
      strip.color.multiplyScalar(1.7)
      fronds.forEach(
        (stem, i) => (stem.rotation.x = still ? 0 : 0.045 * Math.sin(t * 1.1 + i * 1.7)),
      )
      for (const puff of steam) {
        const phase = puff.userData.phase
        const u = still ? phase * 0.8 + 0.1 : (t * 0.24 + phase) % 1
        puff.position.set(0.07 * Math.sin(u * 5 + phase * 9), 0.55 + u * 0.75, 0)
        puff.scale.set(0.1 + u * 0.12, 0.3 + u * 0.4, 1)
        puff.material.opacity = 0.1 * Math.sin(Math.PI * u)
      }
    },
    dispose: () => texture.dispose(),
  }
}
