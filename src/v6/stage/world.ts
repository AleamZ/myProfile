import * as T from 'three'
import { ease, sceneSide } from '../../v3/journey'
import { graduation } from '../../v3/graduation'
import { greenwichMedallion } from '../../v3/greenwich'
import { anchor, fly } from '../../v4/flight'
import { desk } from '../../v5/desk'
import { dodgeGame } from '../../v5/dodge'
import { chestEmblem } from '../../v5/emblem'
import { buildLogo } from '../../v5/logos'
import type { Signal } from '../../v5/motion'
import { passage } from '../../v5/passage'
import { quantumTunnel } from '../../v5/quantum'
import { guide } from '../../story/guide'
import { stops } from '../../story/stops'
import { createCutout, ROBOT } from './cutout'
import { createEffects } from './effects'
import { assembly } from './intro'
import { createKit, lightStage } from './kit'
import { createOptics } from './optics'
import { createRig } from './rig'
import { createRobot } from './robot'
import { chart } from './sets/chart'
import { core } from './sets/core'
import { dock, paperPlane } from './sets/dock'
import { graph } from './sets/graph'
import { islandAndReef } from './sets/island'
import { orbits } from './sets/orbits'
import { parcel } from './sets/parcel'
import { pipeline } from './sets/pipeline'
import { record } from './sets/record'
import { createSky } from './sky'
import type { StageSet, Trick } from './types'
import { createWarmer } from './warm'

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
const tricks: Trick[] = ['flip', 'dance', 'spin', 'cheer']
const FOV = 33

export function world(
  canvas: HTMLCanvasElement,
  s: Signal,
  failed: () => void,
  firstFrame?: () => void,
) {
  const kit = createKit(canvas, colors[0])
  const { scene, renderer, camera, key, rim, paint, led } = kit
  const low =
    innerWidth < 900 ||
    navigator.hardwareConcurrency <= 4 ||
    !renderer.extensions.has('EXT_color_buffer_float')
  const sky = createSky(scene, kit, low)
  const optics = low ? null : createOptics(renderer, scene, camera)
  const automatic = low ? 0 : 2
  let quality = s.quality < 0 ? automatic : s.quality,
    preference = s.quality,
    pace = 16,
    calmUntil = 0,
    patience = 5000,
    pending = false,
    resized = false,
    trim = 1,
    w = 0,
    h = 0
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    const budget = [1800000, 1500000, 5200000][quality]
    const minRatio = quality === 1 || (quality === 0 && s.quality === 0) ? 0.8 : 1
    renderer.setPixelRatio(
      trim *
        Math.min(
          devicePixelRatio,
          [1.5, 1.8, 2.25][quality],
          Math.max(minRatio, Math.sqrt(budget / (w * h))),
        ),
    )
    renderer.setSize(w, h, false)
    camera.aspect = w / h
  }
  resize()
  // Resizing erases the canvas. Observers run after the frame was drawn, so doing it here would
  // put an empty canvas on screen until the next one.
  const observer = new ResizeObserver(() => (resized = true))
  observer.observe(canvas)

  // The veil is by far the slowest shader to build. Lighting the studio blocks the page for most of
  // a second, which the driver can spend on it.
  const hdr = () => quality > 0 && !!optics
  const warmer = createWarmer(renderer, scene, camera, hdr)
  const veil = warmer.able ? sky.compile() : []
  const env = lightStage(kit)
  const robot = createRobot(kit, chestEmblem())
  const { root, head, face } = robot
  const actor = { ...kit, ...robot }

  scene.add(key, rim, kit.fill)
  renderer.shadowMap.type = T.PCFShadowMap
  key.shadow.mapSize.setScalar(low ? 512 : 1536)
  key.shadow.radius = 5
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.028
  key.shadow.camera.near = 1
  key.shadow.camera.far = 24

  const intro = assembly(root)
  const workspace = desk(actor)
  const updateCap = graduation(actor)
  const updateBadge = greenwichMedallion(actor, true)
  const glory = new T.Sprite(
    new T.SpriteMaterial({
      map: kit.map,
      color: '#ff9d3c',
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  glory.renderOrder = -1
  scene.add(glory)
  const dodge = dodgeGame(scene)
  const effects = createEffects(actor, low)
  const rig = createRig(robot)
  const cutout = createCutout(renderer, scene, camera)

  // Sets share the column opposite the copy. Chart and parcel keep their own columns because
  // both are partly visible while the robot crosses the screen.
  const studio = kit.group(scene),
    cargoColumn = kit.group(scene),
    salesColumn = kit.group(scene),
    throat = kit.group(scene)
  const waters = islandAndReef(kit, low, warmer.admit)
  const chapters: [number, StageSet][] = [
    [0, orbits(kit, low)],
    [1, pipeline(kit, low)],
    [2, waters.island],
    [3, waters.reef],
    [4, record(kit, low)],
    [5, graph(kit, low)],
    [9, core(kit, low)],
    [11, dock(kit, low)],
  ]
  for (const [, set] of chapters) studio.add(set.group)
  const cargoSet = parcel(kit, low),
    salesSet = chart(kit, low)
  cargoColumn.add(cargoSet.group)
  salesColumn.add(salesSet.group)
  const sets = [...chapters.map(([, set]) => set), cargoSet, salesSet]
  const letter = chapters[7][1].group.userData.letter as T.Object3D | undefined
  const tunnel = quantumTunnel(throat, low)
  const plane = paperPlane(kit)
  scene.add(plane.group)

  const satellites = s.tiles.map((button) => ({
    button,
    mark: button.querySelector('.skill-mark') ?? button,
    node: null as ReturnType<typeof buildLogo> | null,
  }))

  // Everything the visitor has not reached yet, nearest chapter first.
  const order = [...chapters].sort(
    ([a], [b]) => Math.abs(a - s.step) - Math.abs(b - s.step) || a - b,
  )
  const known = new Set<T.Object3D>([studio, cargoColumn, salesColumn, key, rim, kit.fill])
  let warmed = false
  let fetched = false,
    logos = 0
  const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData
  function logo(idx: number) {
    const entry = satellites[idx]
    if (entry.node) return
    entry.node = buildLogo(idx)
    entry.node.visible = false
    // Polished enough for the studio lights to travel over the edges.
    Object.assign(entry.node.material, { metalness: 0.45, roughness: 0.22, envMapIntensity: 1.3 })
    scene.add(entry.node)
    warmer.add(entry.node)
  }
  function prewarm() {
    warmed = true
    const extras = scene.children.filter((o) => !known.has(o) && !(o as T.Light).isLight)
    warmer.add(...extras, ...order.map(([, set]) => set.group), cargoSet.group, salesSet.group)
    if (warmer.able && hdr()) cutout.compile()
  }

  const axes = colors.map((v) => new T.Color(v))
  // Three projects share one beat. Each still gets its own light.
  const cargoTint = new T.Color('#ff9f7a'),
    salesTint = new T.Color('#3fe0a4')
  const link = { at: new T.Vector3(), arm: 1 as 0 | 1, power: 0, tint: new T.Color() }
  const tint = new T.Color()
  const projected = new T.Vector3(),
    onScreen = new T.Vector3()
  const gaze = { x: 0, y: 0 },
    steer = { x: 0, y: 0 }
  const frameInput = {
    t: 0,
    dt: 0,
    still: false,
    amount: 0,
    travel: 0,
    depth: 0,
    follow: 0,
    tint,
    direct: false,
  }
  const skyInput = {
    t: 0,
    dt: 0,
    still: false,
    aspect: 1,
    step: 0,
    progress: 0,
    point: new T.Vector2(),
    tint,
    warp: 0,
    dive: 0,
    pan: new T.Vector2(),
  }
  const opticsInput = { t: 0, warp: 0, dive: 0, tint }
  // Leading through the story: the stop it stands at, and what it does on arriving there.
  const lead = {
    share: 0,
    stop: -1,
    arrived: true,
    heading: 1,
    cap: 0,
    tint: new T.Color(),
    berth: new T.Vector3(),
    far: new T.Vector3(),
  }
  const initial = s.still || scrollY > 30
  let frame = 0,
    last = 0,
    old = '',
    t = initial ? 6 : 0
  let previousProgress = s.progress,
    speed = 0,
    rush = 0,
    lastActivity = 0,
    activity = -1,
    moved = -10,
    moving = s.activity,
    dockedAt = initial ? Math.round(s.progress) : 0,
    landingTime = initial ? -20 : intro.length,
    previousDistance = 0
  let yaw = 0,
    pitch = 0,
    followX = 0,
    followY = 0,
    spin = 0,
    zoom = 0,
    turn = -0.34,
    orbitPhase = 0
  let greeted = false,
    wave = s.wave,
    greetedAt = initial ? -Infinity : intro.length + 0.35,
    launch = s.launch,
    sent = -10,
    tap = s.tap,
    trick = 0,
    pointerX = 0,
    pointerY = 0,
    pointerTime = -10
  const blend = (a: number, b: number, k: number) => a + (b - a) * k
  const clamp = T.MathUtils.clamp

  let closed = false,
    change = 0
  // Crossing the lowest tier swaps every shader. Prepare the visible ones first; doing it on the
  // next frame would freeze the page for seconds.
  function switchTo(next: number) {
    const turn = ++change,
      crossing = next > 0 !== quality > 0
    const apply = () => {
      if (closed || turn !== change) return
      quality = next
      pending = false
      calmUntil = 0
      patience = 5000
      pace = 16
      trim = 1
      old = ''
      if (crossing) warmed = false
      resized = true
    }
    if (!warmer.able || !crossing) return apply()
    pending = true
    const parents: T.Object3D[] = [studio, cargoColumn, salesColumn]
    const visible = [
      ...scene.children.filter((o) => o.visible && !parents.includes(o) && !(o as T.Light).isLight),
      ...sets.filter((set) => set.group.visible).map((set) => set.group),
    ]
    const { enabled } = renderer.shadowMap
    renderer.shadowMap.enabled = key.castShadow = next > 0
    const jobs: Promise<unknown>[] = visible.map((o) => warmer.build(o, next > 0 && !!optics))
    if (next > 0 && optics) jobs.push(...optics.compile())
    renderer.shadowMap.enabled = key.castShadow = enabled
    const limit = setTimeout(apply, 6000)
    Promise.allSettled(jobs).then(() => {
      clearTimeout(limit)
      apply()
    })
  }

  function render(now: number) {
    frame = requestAnimationFrame(render)
    if (document.hidden || s.busy) return
    const erased = resized
    if (erased) {
      resized = false
      resize()
    }
    if (!w || !h) return
    if (preference !== s.quality) {
      preference = s.quality
      switchTo(preference < 0 ? automatic : preference)
    }
    // Self-shadowing is what gives the ceramic its volume, so only the lowest tier drops it.
    const shaded = quality > 0
    if (renderer.shadowMap.enabled !== shaded) {
      renderer.shadowMap.enabled = key.castShadow = shaded
    }
    const leading = guide.on > 0 && !!guide.canvas,
      alone = leading && guide.alone
    if (!alone) sky.prepare(s.step)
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
      s.look,
      s.tiles.map((tile) => tile.dataset.dim).join(),
      s.zoom,
      s.spin,
      s.depth,
      sky.version,
      guide.on,
      guide.stop,
      guide.x,
      guide.y,
      ...sets.map((set) => set.version ?? 0),
    ].join()
    if (s.still && !erased && old === input && warmer.idle) return
    // The scene follows the page, so on a phone half the frame rate shows as a shaking robot while
    // scrolling. At rest the lowest tier still saves the battery.
    const swift =
      quality > 0 ||
      (now >= calmUntil &&
        (t < intro.length + 1 ||
          (s.piloting && passage(s.step) > 0) ||
          moving !== s.activity ||
          t - moved < 1 ||
          (leading && guide.flight > 0)))
    // 9 ms keeps 75 and 100 Hz screens at full rate and halves 120 Hz and above.
    if (!s.still && !erased && now - last < (swift ? 9 : 30)) return
    if (moving !== s.activity) {
      moving = s.activity
      moved = t
    }
    const elapsed = last ? now - last : 16
    last = now
    old = input
    // Without motion a frame is only drawn when something changed, so the gaps mean nothing.
    // In the story the pictures of the page set the pace, not the stage.
    if (elapsed < 300 && swift && !s.still && !leading)
      pace += (Math.min(elapsed, 40) - pace) * 0.03
    if (quality === 0) {
      // Building the other chapters costs frames of its own and says nothing about the device.
      if (!warmer.idle) pace = 16
      else if (pace > 24) {
        // An even 30 beats an uneven 40. One heavy chapter must not decide for the whole visit, so
        // it tries again, less often each time.
        pace = 16
        calmUntil = now + patience
        patience = Math.min(60000, patience * 2)
      }
    }
    // Stay on the float target: leaving it would rebuild every shader on a machine that already
    // struggles. Fewer pixels help more.
    if (preference < 0 && !pending && !s.still && quality > 0 && pace > 23) {
      if (quality === 2) switchTo(1)
      else if (trim === 1 && pace > 26) {
        trim = 0.75
        pace = 16
        resize()
      }
    }
    const dt = Math.min(0.12, elapsed / 1000),
      k = s.still ? 1 : 1 - Math.exp(-dt * 7)
    if (!s.still) t += dt
    else t = Math.max(intro.length + 1, t)
    // Whoever goes straight to the story meets a robot in one piece.
    if (leading) t = Math.max(intro.length, t)

    // ---- Visitor -------------------------------------------------------------------------
    // A running wave always finishes; restarting it would make the hand jump.
    const greet = () => {
      if (t - greetedAt > 2.5) greetedAt = t
    }
    if (!s.still && s.hover && !greeted) greet()
    greeted = s.hover
    if (s.wave !== wave) {
      wave = s.wave
      greet()
    }
    if (s.launch !== launch) {
      launch = s.launch
      sent = t
    }
    if (s.x !== pointerX || s.y !== pointerY) {
      pointerX = s.x
      pointerY = s.y
      pointerTime = t
    }
    const p = s.progress
    const delta = p - previousProgress
    previousProgress = p
    speed = blend(
      speed,
      s.still ? 0 : clamp(delta / Math.max(0.01, dt), -5, 5),
      1 - Math.exp(-dt * 12),
    )
    if (activity !== s.activity || Math.abs(delta) > 0.00001) {
      activity = s.activity
      lastActivity = t
    }
    const step = s.step,
      dive = passage(step)
    if (dive > 0) lastActivity = t
    rush = blend(rush, s.still ? 0 : clamp(speed * 0.55, -1, 1), 1 - Math.exp(-dt * 5))
    const nearest = Math.round(p),
      distance = Math.abs(nearest - p)
    if (!s.still && distance <= 0.105 && previousDistance > 0.105) {
      dockedAt = nearest
      landingTime = t
      if (nearest === 12) greetedAt = t
    }
    previousDistance = distance
    const age = t - landingTime

    // ---- Layout --------------------------------------------------------------------------
    const i = Math.round(step),
      f = step % 1,
      cross = Math.max(s.arrival, Math.sin(f * Math.PI) ** 2)
    const a = Math.min(11, Math.floor(step)),
      b = Math.min(a + 1, 11),
      mobile = w <= 760
    const approach = (idx: number) => ease(1 - Math.abs(idx - step))
    const start = approach(0),
      end = approach(11),
      skill = approach(9)
    const side = sceneSide(step)
    const space = ease(p - 12),
      contact = end * (1 - space),
      ai = ease(1 - Math.abs(p - 11))
    const cargo = ease(s.guilink),
      sales = ease(s.sales),
      showcase = Math.min(1, cargo + sales),
      deskMix = s.workspace
    const width = (8 * w) / h
    const unit = mobile ? Math.min(0.416, width / 7.1) : Math.min(1, width * 0.075)
    // The lens widens with speed while the camera closes in, so the subject keeps its size and
    // the depth behind it stretches.
    const fov = FOV + 8 * Math.abs(rush) * (1 - dive)
    if (camera.fov !== fov || camera.aspect !== w / h) camera.fov = fov
    camera.updateProjectionMatrix()
    const cameraZ = 4 / Math.tan(T.MathUtils.degToRad(fov / 2))
    const leg = Math.min(12, Math.floor(p)),
      fraction = p - leg
    const base = blend(s.bases[leg], s.bases[leg + 1], ease(fraction))
    const lane = mobile
      ? width * 0.09 * side * (1 - start) * (1 - skill) * (1 - s.education)
      : width * (0.24 + 0.012 * start) * side
    const x = lane * (1 - dive),
      y = base * (1 - dive)
    const arc = Math.sin((step - 6) * Math.PI * 2) * dive
    // It lands above the globe and only then starts to circle, clear of the arriving copy.
    if (!space) orbitPhase = 0
    else if (!s.still) orbitPhase += dt * 0.37 * ease((space - 0.9) / 0.1)
    function berth(index: number) {
      const location = anchor(index, width, unit, mobile, s.bases[index])
      if (index === 11 || index === 13) {
        const board = index === 11
        const r = (board ? s.board : s.planet).getBoundingClientRect()
        const angle = orbitPhase - 1.2
        const xx = board ? 0.135 : 0.5 + 0.493 * Math.cos(angle)
        const yy = board ? 0.12 : 0.5 + 0.475 * Math.sin(angle)
        location.size = Math.min(unit * 0.34, ((board ? 0.046 : 0.037) * 8 * r.width) / h)
        const reach = width / 2 - location.size * 1.9
        location.x = clamp(((r.left + xx * r.width) / w - 0.5) * width, -reach, reach)
        location.y = clamp((0.5 - (r.top + yy * r.height) / h) * 8, -3.5, 2.1)
      }
      return location
    }
    const route = fly(berth(leg), berth(leg + 1), fraction, leg, unit)
    // The detour around the agent board must not leave the screen.
    if (leg === 11) {
      const edge = (width / 2) * (1 - route.z / cameraZ)
      route.x = Math.max(route.x, route.size * 1.2 - edge)
    }
    const cargoX = mobile ? 0 : width * 0.24
    const deskX = x - (mobile ? 0 : 0.24 * unit)
    route.x = blend(route.x, deskX + 1.69 * unit, deskMix)
    route.y =
      blend(route.y, y - 0.49 * unit, deskMix) +
      Math.sin(deskMix * Math.PI) * unit * 0.63 -
      1.38 * unit * skill
    route.size = blend(blend(route.size, 0.399 * unit, deskMix), 0.27 * unit, skill)
    route.z = blend(route.z, 0.72 * unit, deskMix)
    route.x = route.x * (1 - showcase) + cargoX * (cargo - sales)
    // Seated on the parcel's front edge, or hovering over the bars.
    const height = (0.4 * cargo + 0.76 * sales) / Math.max(0.001, cargo + sales)
    route.y = blend(route.y, y + height * unit, showcase)
    route.z = blend(route.z, 0.75 * unit, cargo)
    route.size = blend(route.size, 0.56 * unit, showcase)

    // The antenna stays below the page header, except inside the tunnel.
    route.y = blend(
      Math.min(route.y, 3.05 - route.size * (2.1 + 0.85 * s.education)),
      route.y,
      dive,
    )

    // ---- Tunnel pilot --------------------------------------------------------------------
    // The robot responds first. The chase camera catches up more slowly.
    const control = s.piloting && !s.still && dive > 0
    const response = 1 - Math.exp(-dt * 10),
      lag = 1 - Math.exp(-dt * 5)
    steer.x = blend(steer.x, control ? clamp(s.x * 2, -1, 1) : 0, response)
    steer.y = blend(steer.y, control ? clamp(-s.y * 2, -1, 1) : 0, response)
    followX = blend(followX, steer.x, lag)
    followY = blend(followY, steer.y, lag)
    const horizontal = Math.min(width * 0.28, 2.55)
    const camX = followX * horizontal * dive,
      camY = followY * 1.78 * dive
    if (dive > 0) {
      route.x = blend(route.x, x + arc * 0.52 * unit + steer.x * horizontal, dive)
      route.y = blend(route.y, y - 0.56 * unit + steer.y * 1.78, dive)
      route.z = blend(route.z, -9.5 + arc * 0.65, dive)
      route.size *= 1 - 0.1 * dive
    }
    // ---- Guide ---------------------------------------------------------------------------
    // Pixels of the page to places on the stage, at the depth `z`.
    const place = (v: T.Vector3, px: number, py: number, z: number) => {
      const near = 1 - z / cameraZ
      return v.set((px / w - 0.5) * width * near, (0.5 - py / h) * 8 * near, z)
    }
    if (leading) {
      const flight = s.still ? 0 : guide.flight
      if (lead.share === 0) {
        root.traverse((o) => o.layers.enable(ROBOT))
        for (const light of [key, rim, kit.fill]) light.layers.enable(ROBOT)
        lead.tint.set(guide.glow)
        lead.heading = guide.heading
        lead.stop = guide.stop
      }
      lead.share = guide.on
      if (flight < 0.04 || flight > 0.9)
        lead.heading = blend(lead.heading, guide.heading, 1 - Math.exp(-dt * 9))
      lead.tint.lerp(tint.set(guide.glow), s.still ? 1 : 1 - Math.exp(-dt * 5))
      if (flight > 0.5) lead.arrived = false
      if (guide.stop !== lead.stop || !lead.arrived) {
        lead.stop = guide.stop
        if (flight < 0.04 && !s.still) {
          lead.arrived = true
          landingTime = t
          const { act } = stops[guide.stop]
          if (act === 'hello') greet()
          else if (act) rig.play(act)
        }
      }
      place(lead.berth, guide.x, guide.y, 0)
      // It leads along the river, weaving, and turns round at the next stop.
      const turnaway = Math.sin(guide.way * Math.PI * 2) * flight
      place(lead.far, guide.far.x, guide.far.y, -5.5)
      lead.berth.lerp(lead.far, flight)
      lead.berth.x += turnaway * width * 0.045
      lead.berth.y += turnaway * 0.22
      const own = (guide.tall * 8) / (h * 4.4),
        hop = Math.sin(lead.share * Math.PI) * 0.35
      route.x = blend(route.x, lead.berth.x, lead.share)
      route.y = blend(route.y, lead.berth.y, lead.share) + hop
      route.z = blend(route.z, lead.berth.z, lead.share)
      route.size = blend(route.size, own * (1 + 0.55 * flight), lead.share)
      route.arch *= 1 - lead.share
      route.lean *= 1 - lead.share
    } else lead.share = 0
    const flying = leading && !s.still ? guide.flight * lead.share : 0
    lead.cap = blend(lead.cap, leading && stops[guide.stop].cap ? lead.share * (1 - flying) : 0, k)
    if (lead.cap < 0.002) lead.cap = 0

    const direction = Math.tanh(speed * 2.8),
      lean = route.lean * direction

    // ---- Attention -----------------------------------------------------------------------
    const target = s.look >= 0 ? s.look : s.focus
    const watch = i === 9 && target >= 0
    if (watch) {
      // Towards the logo itself, once it has been placed.
      projected.subVectors(link.at, root.position)
      const length = Math.hypot(projected.x, projected.y) || 1
      const known = link.power > 0
      gaze.x = known ? projected.x / length : 0
      gaze.y = known ? projected.y / length : 0.7
      link.arm = gaze.x < 0 ? 0 : 1
    } else {
      gaze.x = clamp((s.x * width - route.x) / (width * 0.42), -1, 1)
      gaze.y = clamp((-s.y * 8 - route.y - route.size) / 3.6, -1, 1)
    }
    const gazing = watch || (!s.still && t - pointerTime < 3.5)
    yaw = blend(yaw, s.still ? 0 : s.x * 0.73, k)
    pitch = blend(pitch, s.still ? 0 : s.y * 0.52, k)
    // Only the part of a turn unwinds on the way out, not every full turn made before.
    const turns = Math.PI * 2 * Math.round(s.spin / (Math.PI * 2))
    spin = blend(spin, turns + (s.spin - turns) * start, s.still ? 1 : 1 - Math.exp(-dt * 14))
    zoom = blend(zoom, s.zoom ? 1 : 0, k)

    // ---- Character -----------------------------------------------------------------------
    const pose = rig.update({
      t,
      dt,
      still: s.still,
      mobile,
      progress: p,
      workspace: deskMix,
      guilink: cargo,
      sales,
      education: s.education,
      arch: s.still ? 0 : route.arch * (1 - deskMix) * (1 - showcase),
      travel: direction,
      lean,
      speed,
      dive: Math.max(dive, flying),
      steer,
      gaze,
      gazing,
      guide: lead.share,
      side,
      reading: s.project && !s.still && !leading,
      hover: s.hover && !s.still,
      greet: t - greetedAt,
      landed: Math.max(0, age),
      idle: s.still ? 0 : t - lastActivity,
    })
    turn = blend(
      turn,
      blend(-side * 0.31 * (1 - space) + ai * 0.68, mobile ? -0.2 : 0.2, lead.share),
      k,
    )
    root.position.set(route.x, route.y + route.size * pose.lift, route.z)
    root.scale.setScalar(route.size)
    dodge(dt, s.still ? 0 : dive, step, root, unit, horizontal, arc)
    root.rotation.set(
      pose.pitch,
      turn * (1 - dive) * (1 - flying) +
        spin +
        dive * Math.PI +
        flying * Math.PI * (0.5 + 0.5 * lead.heading) -
        arc * 0.16 +
        pose.yaw,
      pose.roll + space * 0.32 * Math.cos(orbitPhase),
    )
    const loose = !initial && t < intro.length
    if (loose || (!initial && !intro.done)) intro.update(t)
    const boot = initial ? 1 : ease((t - intro.length + 0.55) / 0.8)
    face.boot(boot)
    face.update(t, dt, s.still)
    robot.update(t, dt, Math.max(pose.energy, loose ? 1 : 0), s.still)
    updateCap(Math.max(s.education, lead.cap), t)
    updateBadge(s.education, t, x, y, unit, yaw, pitch)
    glory.visible = s.education > 0.01
    glory.position.set(x, y - 0.75 * unit, -1.3 * unit)
    glory.scale.setScalar(5.2 * unit * (0.6 + 0.4 * s.education))
    glory.material.opacity = 0.2 * s.education * (s.still ? 1 : 1 + 0.08 * Math.sin(t * 1.3))

    // ---- Camera --------------------------------------------------------------------------
    const arrive = initial ? 0 : 1 - ease(t / (intro.length + 0.5))
    const lens =
      dive * Math.sin(t * 1.48) * 0.16 +
      1.36 * zoom +
      0.57 * route.arch +
      0.4 * contact +
      dive * 8.3 -
      arc * 0.65 -
      arrive * 3.4
    const drift = s.still ? 0 : (1 - dive) * (1 - deskMix) * 0.1
    camera.position.set(
      (yaw * 1.1 + route.x * 0.055 * route.arch) * (1 - dive) +
        camX * 0.22 +
        drift * Math.sin(t * 0.31) +
        arrive * 1.6,
      (-pitch * 0.9 + route.arch * 0.19) * (1 - dive) +
        camY * 0.16 +
        drift * 0.6 * Math.sin(t * 0.43 + 1) +
        arrive * 0.9,
      cameraZ - lens,
    )
    camera.lookAt(
      route.x * 0.044 * route.arch + camX * 0.36,
      route.y * 0.055 * route.arch + camY * 0.34,
      -9.5 * dive,
    )
    camera.rotateZ(-lean * 0.033 + arc * 0.13 - followX * dive * 0.16 + arrive * 0.06)

    // ---- Technologies ---------------------------------------------------------------------
    // The 3D logos follow their buttons, so this needs the final camera.
    camera.updateMatrixWorld()
    let aimed = false,
      room = true
    satellites.forEach((entry, idx) => {
      const { button, mark } = entry
      // Extruding all of them in one frame would hold up an early jump to this chapter.
      if (step > 7.6 && step < 10.2 && !entry.node && (room || s.still)) {
        logo(idx)
        room = false
      }
      const node = entry.node
      if (!node) return
      node.visible = i === 9 && button.style.visibility !== 'hidden' && !warmer.waiting(node)
      if (!node.visible) return
      const r = mark.getBoundingClientRect()
      const depth = camera.position.z - 1
      const ratio = (2 * depth * Math.tan(T.MathUtils.degToRad(camera.fov / 2))) / h
      projected.set(
        (r.x + r.width / 2 - w / 2) * ratio,
        (h / 2 - r.y - r.height / 2) * ratio,
        -depth,
      )
      node.position.copy(projected.applyMatrix4(camera.matrixWorld))
      node.quaternion.copy(camera.quaternion)
      const active = idx === s.focus || idx === s.look
      if (watch && idx === target) {
        link.at.copy(projected)
        link.tint.copy(node.material.emissive).lerp(tint, 0.25)
        aimed = true
      }
      const angle = s.still ? 0.3 : 0.1 + 0.5 * Math.sin(0.84 * t + idx)
      node.rotateY(active ? angle * 0.45 : angle)
      node.rotateX(s.still ? 0 : 0.12 * Math.cos(t + idx))
      node.scale.setScalar(r.width * ratio * (active ? 1.08 : 1))
      const dim = button.dataset.dim === 'true' && !active
      node.material.color.setScalar(dim ? 0.24 : 1)
      node.material.emissiveIntensity = dim ? 0.02 : active ? 0.32 : 0.09
    })
    link.power = blend(link.power, aimed ? 1 : 0, k)

    // ---- Light ---------------------------------------------------------------------------
    // Keep the light continuous when the mobile anchor switches between sections.
    const lightY = mobile ? blend(y, 0, cross) : y
    tint
      .copy(axes[a])
      .lerp(axes[b], f)
      .lerp(cargoTint, cargo)
      .lerp(salesTint, sales)
      .lerp(lead.tint, lead.share)
    paint.color.copy(tint).multiplyScalar(0.64)
    rim.color.copy(tint)
    led.color.set('#8effee').multiplyScalar(1.6 * boot)
    const reach = blend(Math.max(unit * 3.1, route.size * 3), route.size * 3, alone ? 1 : 0)
    key.target.position.set(
      blend(x, route.x, 0.5 + 0.5 * lead.share),
      blend(y, route.y, 0.5 + 0.5 * lead.share),
      route.z,
    )
    key.position.copy(key.target.position)
    key.position.x += -4.6
    key.position.y += 7.4
    key.position.z += 6.6
    rim.target.position.copy(root.position)
    rim.position.copy(root.position)
    rim.position.x += 3.4 * (blend(side, cargo - sales, showcase) || 1)
    rim.position.y += 4
    rim.position.z -= 3.4
    const frustum = key.shadow.camera
    if (frustum.right !== reach) {
      frustum.left = frustum.bottom = -reach
      frustum.right = frustum.top = reach
      frustum.updateProjectionMatrix()
    }

    const thrusters = () =>
      effects.update({
        t,
        dt,
        still: s.still,
        unit,
        progress: p,
        speed,
        energy: pose.energy,
        dive: Math.max(dive, flying),
        // The shock wave waits for the real landing at the end of the intro.
        landed: age < 0 ? 9 : age,
        chapter: dockedAt,
        link,
        tint,
      })
    const present = () => {
      onScreen.copy(root.position).project(camera)
      const reachY = (route.size * 2.1) / 4
      s.near =
        dive === 0 &&
        flying < 0.1 &&
        Math.hypot((s.x * 2 - onScreen.x) * (w / h), -s.y * 2 - onScreen.y + reachY * 0.1) < reachY
      if (s.tap !== tap) {
        tap = s.tap
        if (s.near) rig.play(tricks[trick++ % tricks.length])
      }
    }
    const lantern = guide.canvas
    if (lantern && lantern.hidden === leading) lantern.hidden = !leading
    if (leading) {
      thrusters()
      present()
      // Around the body with its cap, its raised arms and the flames under its boots.
      const tall = (route.size * h) / (8 * (1 - route.z / cameraZ))
      cutout.draw(
        lantern!,
        ((onScreen.x + 1) / 2) * w,
        ((1 - onScreen.y) / 2) * h,
        tall * 3.3,
        hdr(),
      )
      if (alone) {
        // The chapters behind the story go on being prepared, between two flights.
        if (!warmed) prewarm()
        if (!flying) warmer.step(true)
        return
      }
    }

    // ---- Stage ---------------------------------------------------------------------------
    studio.position.set(x, y, 0)
    studio.scale.setScalar(unit)
    cargoColumn.position.set(cargoX, y, 0)
    cargoColumn.scale.setScalar(unit)
    salesColumn.position.set(-cargoX, y, 0)
    salesColumn.scale.setScalar(unit)
    throat.position.set(x, y, -6 * dive)
    throat.scale.setScalar(unit * Math.max(0.02, 1 - s.education * 0.98) * (1 - space))
    frameInput.t = t
    frameInput.dt = dt
    frameInput.still = s.still
    frameInput.depth = s.depth
    frameInput.follow = Math.tanh(speed) + yaw
    frameInput.direct = !hdr()
    const show = (set: StageSet, amount: number, travel: number) => {
      set.group.visible = amount > 0.002 && !warmer.waiting(set.group)
      frameInput.amount = amount
      frameInput.travel = travel
      if (set.group.visible) set.update(frameInput)
    }
    for (const [index, set] of chapters) {
      let amount = ease(1 - Math.abs(step - index) * 1.75)
      if (index === 0) amount *= (1 - deskMix) * (initial ? 1 : ease((t - 0.5) / 1.6))
      if (index === 5) amount *= 1 - showcase
      if (index === 9) amount *= 1 - s.education
      if (index === 11) amount *= ease((0.55 - space) / 0.55)
      show(set, amount, step - index)
    }
    // Both leave their column before the next copy reaches it.
    const making = (arrived: number) => ease((0.4 - arrived) / 0.28)
    show(cargoSet, ease((cargo - 0.22) / 0.78) * making(s.sales), 0)
    show(salesSet, ease((sales - 0.22) / 0.78) * making(clamp(p - 5, 0, 1)), 0)
    waters.track(t, step, frameInput.follow)
    tunnel(t, step, s.education)
    workspace.update(t, deskMix, deskX, y, unit, s.rgb, s.still, yaw)
    const flight = t - sent
    if (letter) {
      letter.visible = flight < 0 || flight > 1.6
      if (letter.visible && flight >= 0) letter.scale.multiplyScalar(ease((flight - 1.6) / 0.6))
    }
    plane.update(flight, studio.position, width)
    if (!leading) thrusters()

    if (!warmed) prewarm()
    else if (!s.still || !warmer.idle) {
      if (warmer.idle && !low && !fetched && t > intro.length + 1) {
        fetched = true
        if (step < 5 && !saver) waters.preload()
      }
      if (warmer.idle && t > intro.length + 1 && logos < satellites.length) logo(logos++)
    }

    // ---- Sky -----------------------------------------------------------------------------
    skyInput.t = t
    skyInput.dt = dt
    skyInput.still = s.still
    skyInput.aspect = w / h
    skyInput.step = step
    skyInput.progress = p
    skyInput.point.set(
      0.5 +
        blend(
          blend(x, cargoX * (cargo - sales), showcase),
          route.x,
          (route.arch + space * (1 - route.arch)) * (1 - showcase),
        ) /
          width,
      0.5 + lightY / 8,
    )
    skyInput.warp = rush
    skyInput.dive = dive
    skyInput.pan.set(yaw * 1.3 - route.x * 0.14, -pitch * 1.2 - route.y * 0.13)
    sky.update(skyInput)

    // ---- Page alignment ------------------------------------------------------------------
    workspace.project(camera, w, h)
    if (!leading) present()
    warmer.step(t > intro.length + 0.2)
    // It has already been drawn above the page.
    if (leading)
      for (const o of scene.children)
        if (o.layers.isEnabled(ROBOT) && !(o as T.Light).isLight) o.visible = false
    if (hdr()) {
      opticsInput.t = t
      opticsInput.warp = Math.abs(rush) * (1 - dive)
      opticsInput.dive = dive
      optics!.render(opticsInput, quality === 2 ? 2 : 1)
    } else renderer.render(scene, camera)
    root.visible = true
    if (firstFrame) {
      firstFrame()
      firstFrame = undefined
    }
  }
  const onLoss = () => {
    closed = true
    cancelAnimationFrame(frame)
    failed()
  }
  canvas.addEventListener('webglcontextlost', onLoss)
  // The opening view builds its shaders in parallel while the loading screen keeps moving. Drawing
  // straight away would link them one after another and freeze the page.
  const start = () => {
    if (!closed && !frame) frame = requestAnimationFrame(render)
  }
  if (warmer.able) {
    renderer.shadowMap.enabled = key.castShadow = quality > 0
    const opening: Promise<unknown>[] = [root, ...sky.meshes, order[0][1].group].map((o) =>
      warmer.build(o),
    )
    if (hdr()) opening.push(...optics!.compile())
    const limit = setTimeout(start, 6000)
    Promise.allSettled([...opening, ...veil]).then(() => {
      clearTimeout(limit)
      start()
    })
  } else start()
  return () => {
    closed = true
    observer.disconnect()
    cancelAnimationFrame(frame)
    canvas.removeEventListener('webglcontextlost', onLoss)
    workspace.dispose()
    warmer.dispose()
    optics?.dispose()
    cutout.dispose()
    sky.dispose()
    effects.dispose()
    robot.dispose()
    waters.dispose()
    for (const set of sets) set.dispose?.()
    scene.traverse((o) => {
      if (
        o instanceof T.Mesh ||
        o instanceof T.Points ||
        o instanceof T.Line ||
        o instanceof T.Sprite
      ) {
        if (o instanceof T.InstancedMesh) o.dispose()
        o.geometry.dispose()
        for (const material of [o.material].flat() as T.Material[]) material.dispose()
      }
    })
    key.dispose()
    head.clear()
    kit.map.dispose()
    env.dispose()
    renderer.dispose()
  }
}
