import { chestEmblem } from './emblem'
import { dodgeGame } from './dodge'
import { passage } from './passage'
import { buildLogo } from './logos'
import { desk } from './desk'
import { anchor, fly, idlePose, settle } from '../v4/flight'
import { effects } from '../v4/effects'
import { greenwichMedallion } from '../v3/greenwich'
import { graduation } from '../v3/graduation'
import * as T from 'three'
import { createMascot } from '../studio/mascot'
import type { Signal } from './motion'
import { ease, sceneSide } from '../v3/journey'
import { scenery } from './scenes'
import { atmosphere, optics } from './sky'

const colors = [
  '#63ffcf',
  '#44dcff',
  '#c3f674',
  '#4ae2ff',
  '#fe8ac6',
  '#b7a0ff',
  '#51bfff',
  '#b18aff',
  '#ffac56',
  '#74f8d8',
  '#55b7eb',
  '#67f7db',
]
export function world(
  canvas: HTMLCanvasElement,
  s: Signal,
  failed: () => void,
  firstFrame?: () => void,
) {
  const m = createMascot(canvas, colors[0], chestEmblem())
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
    const budget = [1800000, 3000000, 5200000][quality]
    const minRatio = quality === 0 && s.quality === 0 ? 0.8 : 1
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        [1.5, 1.8, 2.25][quality],
        Math.max(minRatio, Math.sqrt(budget / (w * h))),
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

  const workspace = desk(m)
  const chart = m.group(scene)
  chart.name = 'Sales chart'
  const mint = new T.MeshStandardMaterial({
    color: '#4bffcd',
    emissive: '#108469',
    metalness: 0.23,
    roughness: 0.25,
  })
  const blue = new T.MeshStandardMaterial({ color: '#539aff', emissive: '#143c90', roughness: 0.3 })
  m.box(chart, m.rubber, 3.32, 0.15, 1.05, 0.065, 0, 0, 0)
  m.box(chart, mint, 3.04, 0.028, 0.02, 0.008, 0, 0, 0.53)
  const bars = [0.5, 0.98, 0.72, 1.38, 1.12, 1.82].map((height, i) => {
    const bar = m.group(chart, (i - 2.5) * 0.5, 0.075, 0)
    m.box(bar, i === 5 || i === 3 ? mint : blue, 0.36, height, 0.54, 0.055, 0, height / 2, 0)
    return bar
  })
  const parcel = m.group(scene)
  const kraft = new T.MeshStandardMaterial({ color: '#ffb34d', roughness: 0.76 })
  const tape = new T.MeshStandardMaterial({ color: '#f14529' })
  m.box(parcel, kraft, 2.45, 1.55, 1.82, 0.08, 0, 0, 0)
  m.box(parcel, tape, 0.38, 1.57, 1.84, 0.024, -0.22, 0, 0)
  m.box(parcel, m.shell, 0.8, 0.44, 0.02, 0.01, 0.56, 0.24, 0.92)
  for (let n = 0; n < 10; n++)
    m.box(parcel, m.rubber, n % 3 ? 0.022 : 0.052, 0.23, 0.01, 0.002, 0.27 + n * 0.063, 0.24, 0.94)
  let preference = -2,
    greeted = false
  const satellites = s.tiles.map((button) => ({
    button,
    mark: button.querySelector('.skill-mark') ?? button,
    node: null as ReturnType<typeof buildLogo> | null,
  }))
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
  const dodge = dodgeGame(scene)
  const fx = effects(m, low)
  let previousProgress = s.progress,
    speed = 0,
    lastActivity = 0,
    activity = -1,
    landed = -1,
    landingTime = -20,
    previousDistance = 0,
    lookAtProject = 0,
    orbitPhase = 0
  const updateCap = graduation(m)
  const updateBadge = greenwichMedallion(m)
  const axes = colors.map((v) => new T.Color(v))
  const initial = s.still || scrollY > 30
  let last = 0,
    frame = 0,
    t = initial ? 3 : 0,
    yaw = 0,
    pitch = 0,
    steerX = 0,
    steerY = 0,
    followX = 0,
    followY = 0,
    spin = 0,
    wave = 0,
    at = initial ? (s.progress === 12 && !s.still ? 3 : -10) : 1.2,
    launch = 0,
    sent = -10,
    zoom = 0,
    turn = -0.34,
    old = ''
  const gestureLight = (time: number) => Math.sin(Math.PI * ease(time / 1.5))
  const blend = (a: number, b: number, k: number) => a + (b - a) * k
  function render(now: number) {
    frame = requestAnimationFrame(render)
    if (document.hidden || s.busy || !w || !h) return
    if (preference !== s.quality) {
      preference = s.quality
      quality = preference < 0 ? (low ? 0 : 2) : preference
      slow = 0
      resize()
    }
    sky.prepare(s.step)
    const input = [
      s.workspace,
      s.guilink,
      s.sales,
      s.rgb,
      s.still,
      s.quality,
      w,
      h,
      s.step,
      s.progress,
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
    if (preference < 0 && slow > 14 && quality > 0) {
      quality--
      slow = 0
      resize()
    }
    const dt = Math.min(0.12, elapsed / 1000),
      k = s.still ? 1 : 1 - Math.exp(-dt * 7)
    if (!s.still) t += dt
    else t = Math.max(1.6, t)
    if (!s.still && s.hover && !greeted) at = t
    greeted = s.hover
    if (s.wave !== wave) {
      wave = s.wave
      at = t
    }
    if (s.launch !== launch) {
      launch = s.launch
      sent = t
    }
    const p = s.progress
    const delta = p - previousProgress
    previousProgress = p
    speed = blend(
      speed,
      s.still ? 0 : T.MathUtils.clamp(delta / Math.max(0.01, dt), -5, 5),
      1 - Math.exp(-dt * 12),
    )
    if (activity !== s.activity || Math.abs(delta) > 0.00001) {
      activity = s.activity
      lastActivity = t
    }
    const dive = passage(s.step)
    if (dive > 0) lastActivity = t
    const idle = idlePose(s.still ? 0 : t - lastActivity)
    const nearest = Math.round(p),
      distance = Math.abs(nearest - p)
    if (!s.still && distance <= 0.105 && previousDistance > 0.105) {
      landed = nearest
      landingTime = t
      if (nearest === 12) at = t
    }
    previousDistance = distance
    const age = t - landingTime
    const bounce = nearest === landed ? settle(age) : 0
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
    const space = ease(p - 12)
    const ai = ease(1 - Math.abs(p - 11))
    lookAtProject = blend(lookAtProject, s.project && !s.still ? 1 : 0, k)
    const target = s.look >= 0 ? s.look : s.focus
    const angle = ((target - 1) * Math.PI) / 5 + s.angle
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
    const leg = Math.min(12, Math.floor(p)),
      fraction = p - leg
    const base = blend(s.bases[leg], s.bases[leg + 1], ease(fraction))
    const lane = mobile
      ? width * 0.09 * side * (1 - start) * (1 - skill) * (1 - s.education)
      : width * (0.24 + 0.012 * start) * side
    const x = lane * (1 - dive)
    const arc = Math.sin((step - 6) * Math.PI * 2) * dive
    const y = base * (1 - dive)
    const contact = end * (1 - space)
    if (!s.still) orbitPhase += dt * 0.37 * space
    function dock(index: number) {
      const location = anchor(index, width, unit, mobile, s.bases[index])
      if (index === 11 || index === 13) {
        const board = index === 11
        const r = (board ? s.board : s.planet).getBoundingClientRect()
        const a = orbitPhase - 0.85
        const xx = board ? 0.135 : 0.5 + 0.493 * Math.cos(a)
        const yy = board ? 0.12 : 0.5 + 0.475 * Math.sin(a)
        location.x = T.MathUtils.clamp(
          ((r.left + xx * r.width) / w - 0.5) * width,
          -width * 0.46,
          width * 0.46,
        )
        location.y = T.MathUtils.clamp((0.5 - (r.top + yy * r.height) / h) * 8, -3.5, 3.5)
        location.size = Math.min(unit * 0.34, ((board ? 0.046 : 0.037) * 8 * r.width) / h)
      }
      return location
    }
    const route = fly(dock(leg), dock(leg + 1), fraction, leg, unit)

    const cargo = ease(s.guilink)
    const sales = ease(s.sales)
    const showcase = Math.min(1, cargo + sales)
    const cargoX = mobile ? 0 : width * 0.24
    chart.visible = sales > 0.001
    chart.position.set(-cargoX, y - 2.05 * unit, 0)
    chart.scale.setScalar(unit * sales)
    chart.rotation.set(0.18, 0.24 + 0.12 * Math.sin(t * 0.7), 0)
    bars.forEach((bar, n) => {
      bar.scale.y = s.still ? 1 : 0.92 + 0.08 * Math.sin(t * 1.6 + n)
    })
    parcel.visible = cargo > 0.001
    parcel.scale.setScalar(unit * cargo)
    parcel.position.set(cargoX, y - 1.23 * unit, 0)
    parcel.rotation.set(0.26, 0.45 + t * 0.19, 0.045)
    const deskMix = s.workspace
    workspace.update(t, deskMix, x, y, unit, s.rgb, s.still, yaw)
    route.x = blend(route.x, x + 1.69 * unit, deskMix)
    route.y =
      blend(route.y, y - 0.49 * unit, deskMix) +
      Math.sin(deskMix * Math.PI) * unit * 0.63 -
      1.32 * unit * skill
    route.size = blend(blend(route.size, 0.399 * unit, deskMix), 0.215 * unit, skill)
    route.z = blend(route.z, 0.72 * unit, deskMix)
    route.x = route.x * (1 - showcase) + cargoX * (cargo - sales)
    route.y = blend(route.y, y + 0.76 * unit, showcase)
    route.size = blend(route.size, 0.56 * unit, showcase)
    // The robot responds first. The chase camera catches up more slowly.
    const control = s.piloting && !s.still && dive > 0
    const response = 1 - Math.exp(-dt * 10)
    const lag = 1 - Math.exp(-dt * 5)
    steerX = blend(steerX, control ? T.MathUtils.clamp(s.x * 2, -1, 1) : 0, response)
    steerY = blend(steerY, control ? T.MathUtils.clamp(-s.y * 2, -1, 1) : 0, response)
    followX = blend(followX, steerX, lag)
    followY = blend(followY, steerY, lag)
    const horizontal = Math.min(width * 0.28, 2.55)
    const camX = followX * horizontal * dive
    const camY = followY * 1.78 * dive
    if (dive > 0) {
      route.x = blend(route.x, x + arc * 0.52 * unit + steerX * horizontal, dive)
      route.y = blend(route.y, y - 0.56 * unit + steerY * 1.78, dive)
      route.z = blend(route.z, -9.5 + arc * 0.65, dive)
      route.size *= 1 - 0.1 * dive
    }
    const direction = Math.tanh(speed * 2.8)
    const tracking = route.arch * direction
    const bank = route.lean * direction
    const chase = dive * Math.sin(t * 1.48) * 0.16
    const lens = chase + 1.36 * zoom + 0.57 * route.arch + 0.4 * contact + dive * 8.3 - arc * 0.65
    camera.position.set(
      (yaw * 0.4 + route.x * 0.055 * route.arch) * (1 - dive) + camX * 0.22,
      (-pitch * 0.38 + route.arch * 0.19) * (1 - dive) + camY * 0.16,
      cameraZ - lens,
    )
    camera.lookAt(
      route.x * 0.044 * route.arch + camX * 0.36,
      route.y * 0.055 * route.arch + camY * 0.34,
      -9.5 * dive,
    )
    camera.rotateZ(-bank * 0.033 + arc * 0.13 - followX * dive * 0.16)
    stage.position.set(x, y, -6 * dive)
    stage.scale.setScalar(
      unit * (1 - showcase) * (1 - deskMix) * (1 - s.education * 0.98) * (1 - space),
    )
    stage.visible = showcase < 0.998 && deskMix < 0.998 && s.education < 0.995 && space < 0.998
    const floating = s.still ? 0 : Math.sin(t * 1.85) * (0.062 + 0.048 * dive)
    root.position.set(route.x, route.y + unit * (floating * (1 - deskMix) - 0.35 * bounce), route.z)
    root.scale.setScalar(route.size)
    dodge(dt, s.still ? 0 : dive, step, root, unit, horizontal, arc)
    const anticipation = route.anticipate * direction
    turn = blend(turn, (-side * 0.31 + yaw * 0.48) * (1 - space) + ai * 0.68 + bank * 0.77, k)
    root.rotation.set(
      0.04 * Math.sin(t * 1.2) +
        tracking * 0.42 * (1 - dive) -
        0.09 * bounce +
        steerY * dive * 0.27,
      turn * (1 - dive) + spin + dive * Math.PI - arc * 0.16 - steerX * dive * 0.33,
      0.075 * side -
        0.47 * bank * (1 - dive) +
        steerX * dive * 0.48 +
        0.033 * Math.cos(t) +
        space * 0.32 * Math.cos(orbitPhase),
    )
    head.rotation.set(
      pitch +
        0.066 * Math.sin(t * 1.4) +
        idle.hand * 0.38 -
        idle.yawn * 0.29 +
        lookAtProject * (mobile ? -0.49 : -0.11),
      yaw * 0.49 +
        0.12 * Math.sin(t * 1.26) +
        anticipation * 0.59 +
        idle.look * 0.54 -
        idle.hand * 0.53 -
        side * lookAtProject * 0.68,
      0.05 * Math.cos(t * 1.4) - idle.hand * 0.19 + idle.yawn * 0.14,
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
    if (s.hover && !s.still) {
      head.rotation.z += 0.19 * gestureLight(t - at)
      eyes.scale.y *= 1 - 0.85 * gestureLight((t - at) * 4)
    }
    eyes.scale.y *= 1 - 0.89 * idle.yawn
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
    arms[0].rotation.x -= idle.hand * 1.74 + idle.yawn * 1.32 + skill * 0.54
    arms[0].rotation.z += idle.hand * 0.49
    arms[1].rotation.z += ai * 0.88 + skill * 0.45 + idle.yawn * 0.71
    legs[0].rotation.x += tracking * 0.75 + bounce * 0.8
    legs[1].rotation.x += tracking * 0.58 + bounce * 0.69
    for (const limb of legs) limb.rotation.x = blend(limb.rotation.x, -1.35, deskMix)
    fx(t, dt, unit, p, speed, age, landed, idle.yawn, s.still)
    u.clock.value = t
    // Keep the light continuous when the mobile anchor switches between sections.
    const lightY = mobile ? blend(y, 0, cross) : y
    u.point.value.set(
      0.5 + blend(x, route.x, route.arch + space * (1 - route.arch)) / width,
      0.5 + lightY / 8,
    )
    u.chapterIndex.value = step
    u.tint.value.copy(axes[a]).lerp(axes[b], f)
    paint.color.copy(u.tint.value).multiplyScalar(0.64)
    rim.color.copy(u.tint.value)
    led.color.set('#8effee').multiplyScalar(1.6 * boot)
    decor.dust.position.x = yaw * 1.3 - route.x * 0.14
    decor.dust.position.y = -pitch * 1.2 - route.y * 0.13
    decor.update(t, step, s.depth, t - sent, width, Math.tanh(speed) + yaw, s.education)
    camera.updateMatrixWorld()
    workspace.project(camera, w, h)
    satellites.forEach((entry, idx) => {
      const { button, mark } = entry
      if (!entry.node && step > 7.6 && step < 10.2) {
        entry.node = buildLogo(idx)
        scene.add(entry.node)
      }
      const node = entry.node
      if (!node) return
      node.visible = i === 9 && button.style.visibility !== 'hidden'
      if (!node.visible) return
      const r = mark.getBoundingClientRect()
      const distance = camera.position.z - 1
      const ratio = (2 * distance * Math.tan(T.MathUtils.degToRad(camera.fov / 2))) / h
      projected.set(
        (r.x + r.width / 2 - w / 2) * ratio,
        (h / 2 - r.y - r.height / 2) * ratio,
        -distance,
      )
      node.position.copy(projected).applyMatrix4(camera.matrixWorld)
      node.quaternion.copy(camera.quaternion)
      const active = idx === s.focus || idx === s.look
      const angle = s.still ? 0.15 : 0.18 + 0.24 * Math.sin(0.84 * t + idx)
      node.rotateY(active ? angle * 0.45 : angle)
      node.rotateX(s.still ? 0 : 0.12 * Math.cos(t + idx))
      node.scale.setScalar(r.width * ratio * (active ? 1.08 : 1))
      const dim = button.dataset.dim === 'true' && !active
      node.material.color.setScalar(dim ? 0.24 : 1)
      node.material.emissiveIntensity = dim ? 0.02 : active ? 0.25 : 0.09
    })
    if (quality === 2 && post) post.render()
    else renderer.render(scene, camera)
    if (firstFrame) {
      firstFrame()
      firstFrame = undefined
    }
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
    workspace.dispose()
    post?.dispose()
    sky.dispose()
    decor.dispose()
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
        if (o instanceof T.InstancedMesh) o.dispose()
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
