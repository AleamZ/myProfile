import { greenwichMedallion } from './greenwich'
import { graduation } from './graduation'
import * as T from 'three'
import { createMascot } from '../studio/mascot'
import type { Signal } from './motion'
import { ease, sceneSide } from './journey'
import { scenery } from './scenes'
import { atmosphere, optics } from './sky'

const colors = [
  '#63ffcf',
  '#44dcff',
  '#c3f674',
  '#4ae2ff',
  '#fe8ac6',
  '#b7a0ff',
  '#6fc3ff',
  '#82ffe5',
  '#ffbf82',
  '#74f8d8',
  '#55b7eb',
  '#67f7db',
]
export function world(canvas: HTMLCanvasElement, s: Signal, failed: () => void) {
  const m = createMascot(canvas, colors[0])
  const {
    scene,
    root,
    renderer,
    head,
    arms,
    legs,
    aerial,
    eyes,
    paint,
    led,
    camera,
    env,
    map,
    aura,
    key,
    rim,
  } = m
  const low =
    innerWidth < 900 ||
    navigator.hardwareConcurrency <= 4 ||
    !renderer.extensions.has('EXT_color_buffer_float')
  const sky = atmosphere(scene),
    { u } = sky
  const decor = scenery(m, low),
    stage = decor.studio
  const post = low ? null : optics(renderer, scene, camera)
  let quality = low ? 0 : 2,
    slow = 0,
    w = 0,
    h = 0
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        quality === 0 ? 1 : 1.45,
        Math.sqrt((quality === 2 ? 1900000 : 1100000) / (w * h)),
      ),
    )
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    u.aspect.value = w / h
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  key.position.set(-4, 7, 6)
  rim.position.set(3, 4, -3)
  rim.intensity = 5
  // Project the keyboard-accessible labels onto beveled meshes in camera space.
  const satellites = s.tiles.map((button, index) => {
    const node = m.group(scene)
    const panel = new T.MeshStandardMaterial({ color: '#103034', metalness: 0.48, roughness: 0.28 })
    const bevel = new T.MeshStandardMaterial({
      color: ['#48c4ec', '#378ded', '#efefef', '#bcb8fe', '#77ebba', '#95eb37'][index],
    })
    m.box(node, bevel, 1, 0.99, 0.22, 0.096, 0, -0.045, -0.05)
    m.box(node, panel, 1, 1, 0.22, 0.098, 0, 0, 0.01)
    return { node, panel, button }
  })
  const projected = new T.Vector3()
  const components: { obj: T.Object3D; home: T.Vector3; delta: T.Vector3; delay: number }[] = []
  let n = 0
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const a = n++ * 2.4
    components.push({
      obj,
      home: obj.position.clone(),
      delta: new T.Vector3(3.4 * Math.cos(a), 2.7 * Math.sin(a), Math.cos(7 * a) * 2),
      delay: (n % 8) * 0.058,
    })
  })
  const updateCap = graduation(m)
  const updateBadge = greenwichMedallion(m)
  const axes = colors.map((v) => new T.Color(v))
  const initial = s.still || scrollY > 30
  let last = 0,
    frame = 0,
    t = initial ? 3 : 0,
    yaw = 0,
    pitch = 0,
    spin = 0,
    wave = 0,
    at = initial ? -10 : 1.2,
    launch = 0,
    sent = -10,
    zoom = 0,
    turn = -0.34,
    old = ''
  const blend = (a: number, b: number, k: number) => a + (b - a) * k
  function render(now: number) {
    frame = requestAnimationFrame(render)
    if (document.hidden) return
    const input = [
      w,
      h,
      s.step,
      s.education,
      s.arrival,
      s.offset,
      s.focus,
      s.zoom,
      s.spin,
      s.depth,
      u.village.value.version,
      u.sea.value.version,
      decor.version,
    ].join()
    if (s.still && old === input) return
    if (!s.still && now - last < (quality === 0 ? 30 : 14)) return
    const elapsed = last ? now - last : 16
    last = now
    old = input
    if (elapsed > 37 && elapsed < 300) slow++
    else slow = Math.max(0, slow - 1)
    if (slow > 14 && quality > 0) {
      quality--
      slow = 0
      resize()
    }
    const dt = Math.min(0.12, elapsed / 1000),
      k = s.still ? 1 : 1 - Math.exp(-dt * 7)
    if (!s.still) t += dt
    if (s.wave !== wave) {
      wave = s.wave
      at = t
    }
    if (s.launch !== launch) {
      launch = s.launch
      sent = t
    }
    const step = s.step,
      i = Math.round(step),
      f = step % 1,
      cross = Math.max(s.arrival, Math.sin(f * Math.PI) ** 2)
    const a = Math.floor(step),
      b = Math.min(a + 1, 11),
      mobile = w <= 760
    const approach = (idx: number) => ease(1 - Math.abs(idx - step))
    const start = approach(0),
      end = approach(11),
      skill = approach(9)
    const side = sceneSide(step)
    const target = s.look >= 0 ? s.look : s.focus
    const angle = (target * Math.PI) / 3 + s.angle
    const watch = i === 9 && target >= 0
    yaw = blend(
      yaw,
      watch ? (s.focus === target ? 0 : Math.cos(angle) * 0.66) : s.still ? 0 : s.x * 0.73,
      k,
    )
    pitch = blend(
      pitch,
      watch ? (s.focus === target ? 0.38 : Math.sin(angle) * 0.46) : s.still ? 0 : s.y * 0.52,
      k,
    )
    spin = blend(spin, s.spin * start, k)
    zoom = blend(zoom, s.zoom ? 1 : 0, k)
    const width = (8 * w) / h
    const unit = mobile ? Math.min(0.416, width / 7.1) : Math.min(1, width * 0.075)
    const cameraZ = 4 / Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    camera.position.set(yaw * 0.48, -pitch * 0.52, cameraZ - 1.36 * zoom + 0.7 * cross)
    camera.lookAt(0, 0, 0)
    const x = mobile
      ? width * 0.09 * side * (1 - start) * (1 - skill) * (1 - s.education)
      : width * (0.24 + 0.012 * start) * side
    const y = mobile ? (0.5 - s.offset) * 8 : cross * 0.16 - 0.12 * start
    stage.position.set(x, y, 0)
    stage.scale.setScalar(unit * (1 - s.education * 0.98))
    stage.visible = s.education < 0.995
    // The robot recedes when changing lanes. Each tableau can settle at a different height.
    const sizes = [1.07, 0.68, 0.51, 0.57, 0.51, 0.57, 0.75, 0.75, 0.75, 0.62, 0, 0.76]
    const lifts = [0.04, 0.84, 1.05, 0, 1.34, 0.12, 0, 0, 0, 0, 0, -0.12]
    const size =
      unit *
      blend(blend(sizes[a], sizes[b], f), 0.43, s.education) *
      (1 - (mobile ? 1 : 0.54) * cross)
    const float = (s.still ? 0 : Math.sin(t * 1.85) * 0.071) * (1 - end)
    root.position.set(x, y + unit * (blend(lifts[a], lifts[b], f) + float + 1.28 * s.education), 0)
    root.visible = size > 0.001
    root.scale.setScalar(Math.max(0.001, size))
    turn = blend(turn, -side * 0.34 + yaw * 0.68, k)
    root.rotation.set(
      0.04 * Math.sin(t * 1.2),
      turn + spin,
      0.095 * side + 0.24 * Math.sin(step * Math.PI) + 0.03 * Math.cos(t),
    )
    head.rotation.set(
      pitch + 0.08 * Math.sin(t * 1.4),
      yaw * 0.51 + 0.12 * Math.sin(t * 1.26),
      0.057 * Math.cos(t * 1.4),
    )
    if (!initial && t < 1.68) {
      components.forEach(({ obj, home, delta, delay }) => {
        const loose = 1 - ease((t - delay) / 1.01)
        obj.position.copy(home).addScaledVector(delta, loose)
        obj.scale.setScalar(1 - 0.71 * loose)
      })
    }
    const boot = ease((t - 0.79) / 0.47)
    eyes.scale.y =
      boot * (s.still ? 1 : 1 - 0.96 * Math.pow(Math.max(0, Math.cos(1.81 * t + 2)), 145))
    updateCap(s.education, t)
    updateBadge(s.education, t, x, y, unit, yaw, pitch)
    aerial.rotation.z = -0.32 + 0.07 * Math.sin(2.7 * t)
    const hello = t - at,
      gesture = hello < 0 ? 0 : Math.sin(Math.PI * ease(hello / 1.83))
    arms[0].rotation.set(
      -0.44 - approach(1) * 0.75 - end * 0.68,
      0,
      -0.39 - skill * 0.73 - end * 0.06,
    )
    arms[1].rotation.set(
      -0.58 - end * 0.6,
      0,
      0.73 + 0.14 * Math.sin(2 * t) + gesture * (1.55 + 0.29 * Math.sin(t * 14)) + 0.48 * skill,
    )
    legs[0].rotation.set((-0.52 + 0.12 * Math.sin(t * 1.72)) * (1 - end), 0, -0.17)
    legs[1].rotation.set((0.29 - 0.1 * Math.sin(t * 1.72)) * (1 - end), 0, 0.16)
    u.clock.value = t
    // Keep the light continuous when the mobile anchor switches between sections.
    const lightY = mobile ? blend(y, 0, cross) : y
    u.point.value.set(0.5 + x / width, 0.5 + lightY / 8)
    u.step.value = step
    u.tint.value.copy(axes[a]).lerp(axes[b], f)
    paint.color.copy(u.tint.value).multiplyScalar(0.64)
    rim.color.copy(u.tint.value)
    led.color.set('#8effee').multiplyScalar(1.6 * boot)
    decor.dust.position.x = yaw * 1.3
    decor.dust.position.y = -pitch * 1.2
    decor.update(t, step, s.depth, t - sent, width)
    camera.updateMatrixWorld()
    satellites.forEach(({ node, panel, button }, idx) => {
      node.visible = i === 9
      if (!node.visible) return
      const r = button.getBoundingClientRect()
      const distance =
        camera.position.z -
        (s.focus === idx ? 3.4 : 0.6 + Math.sin((idx * Math.PI) / 3 + s.angle) * 0.34)
      const ratio = (2 * distance * Math.tan(T.MathUtils.degToRad(camera.fov / 2))) / h
      projected.set(
        (r.x + r.width / 2 - w / 2) * ratio,
        (h / 2 - r.y - r.height / 2) * ratio,
        -distance,
      )
      node.position.copy(projected).applyMatrix4(camera.matrixWorld)
      node.quaternion.copy(camera.quaternion)
      node.rotateY(0.14 * Math.cos((idx * Math.PI) / 3 + s.angle))
      node.scale.set(r.width * ratio, r.height * ratio, Math.min(0.97, r.height * ratio))
      panel.color.set(s.focus === idx ? '#62dbbe' : '#0a2027')
    })
    if (quality === 2 && post) post.render()
    else renderer.render(scene, camera)
  }
  const onLoss = () => {
    cancelAnimationFrame(frame)
    failed()
  }
  canvas.addEventListener('webglcontextlost', onLoss)
  frame = requestAnimationFrame(render)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    canvas.removeEventListener('webglcontextlost', onLoss)
    post?.dispose()
    sky.dispose()
    decor.dispose()
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    aura.dispose()
    map.dispose()
    env.dispose()
    renderer.dispose()
  }
}
