import * as T from 'three'
import type { createMascot } from '../studio/mascot'
import { ease } from '../v3/journey'
export function desk(m: ReturnType<typeof createMascot>) {
  const { group, scene, box, disk, part, ball, rubber, shell } = m
  const g = group(scene),
    monitor = group(g, -0.57, 0.4, 0)
  const ink = new T.MeshStandardMaterial({ color: '#182c47', metalness: 0.52, roughness: 0.34 })
  const strip = new T.MeshBasicMaterial({ color: '#75efee' })
  box(g, ink, 5.5, 0.21, 2.44, 0.1, 0, -1.32, 0.37)
  box(g, strip, 5.26, 0.035, 0.04, 0.01, 0, -1.36, 1.59)
  for (const x of [-2.18, 2.18]) {
    box(g, rubber, 0.22, 1.04, 1.7, 0.08, x, -1.91, 0.32)
    box(g, ink, 0.56, 0.11, 2, 0.05, x, -2.46, 0.4)
  }
  box(g, ink, 0.32, 1.4, 0.23, 0.05, -0.57, -0.51, -0.2)
  box(g, ink, 1.35, 0.11, 0.68, 0.05, -0.57, -1.14, -0.09)
  box(monitor, ink, 3.7, 2.24, 0.2, 0.1, 0, 0, 0)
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
  disk(g, ink, 0.28, 0.66, -2.25, -0.9, 0.77)
  disk(g, strip, 0.28, 0.04, -2.25, -0.58, 0.77)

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
    },
    dispose: () => texture.dispose(),
  }
}
