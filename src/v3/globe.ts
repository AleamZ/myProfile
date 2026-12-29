import { globeTarget, idleSpin } from './globeMotion'
import { placeLabels } from './globeLabels'
import { wireEarth } from './wireEarth'
import * as T from 'three'
import { geoEquirectangular, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import atlas from 'world-atlas/countries-110m.json'
import { places, islands } from './places'

const rad = Math.PI / 180
export function surface([lon, lat]: number[]) {
  return new T.Vector3(
    Math.cos(lat * rad) * Math.sin(lon * rad),
    Math.sin(lat * rad),
    Math.cos(lat * rad) * Math.cos(lon * rad),
  )
}
// Drawing the full map blocks the page for a fifth of a second on a desktop and far longer on a
// phone. Half of it is all a phone can show of the whole globe, and still clean when zoomed in.
function texture(detail: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 4096 * detail
  canvas.height = 2048 * detail
  const ctx = canvas.getContext('2d')!
  ctx.scale(detail, detail)
  const data = atlas as unknown as Topology<{ countries: GeometryCollection }>
  const countries = feature(data, data.objects.countries)
  const path = geoPath(
    geoEquirectangular()
      .scale(2048 / Math.PI)
      .translate([2048, 1024]),
    ctx,
  )
  // Pack land, linework and Vietnam into independent shader channels.
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 4096, 2048)
  ctx.beginPath()
  path(countries)
  ctx.fillStyle = '#f00'
  ctx.fill()
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.6
  ctx.strokeStyle = '#005000'
  ctx.stroke()
  ctx.beginPath()
  path(mesh(data, data.objects.countries, (a, b) => a === b))
  ctx.strokeStyle = '#009b00'
  ctx.lineWidth = 2.3
  ctx.shadowBlur = 6 * detail
  ctx.shadowColor = '#005900'
  ctx.stroke()
  ctx.beginPath()
  path(countries.features.find((c) => c.id === '704')!)
  ctx.shadowColor = '#0000b0'
  ctx.shadowBlur = 9 * detail
  ctx.fillStyle = '#00004a'
  ctx.fill()
  ctx.strokeStyle = '#0000ff'
  ctx.lineWidth = 3
  ctx.stroke()
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}
export function globe(canvas: HTMLCanvasElement, select: (n: number) => void) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  // Reading the compile logs makes the page wait for the driver.
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-300, 300, 300, -300, 1, 3000)
  camera.position.z = 1200
  const earth = new T.Group()
  scene.add(earth)
  const map = texture(innerWidth <= 760 ? 0.5 : 1)
  const scan = wireEarth(earth, map)
  const points = [...places, ...islands].map((p) => surface(p.point))
  const pinShape = new T.SphereGeometry(1, 16, 12)
  const markers = points.map((v, i) => {
    const pin = new T.Mesh(
      pinShape,
      new T.MeshBasicMaterial({ color: i < 5 ? 0xffffff : 0x7affcf }),
    )
    pin.position.copy(v).multiplyScalar(1.004)
    earth.add(pin)
    return pin
  })
  const paths = [3, 4].map((i) => {
    const start = points[1],
      end = points[i]
    const mid = start
      .clone()
      .add(end)
      .normalize()
      .multiplyScalar(1 + start.distanceTo(end) * 0.44)
    const curve = new T.QuadraticBezierCurve3(start, mid, end)
    const line = new T.Mesh(
      new T.TubeGeometry(curve, 64, 0.002, 6, false),
      new T.MeshBasicMaterial({ color: 0xfad68b, transparent: true, opacity: 0.76 }),
    )
    const light = new T.Mesh(pinShape, new T.MeshBasicMaterial({ color: 0xffefbf }))
    light.scale.setScalar(0.009)
    earth.add(line, light)
    return { curve, light }
  })
  const root = canvas.parentElement!
  const tags = Array.from(root.querySelectorAll<SVGGElement>('g'))
  const buttons = Array.from(root.querySelectorAll('button'))
  const anchors = tags.map((tag, i) => ({
    tag,
    button: buttons[i],
    text: tag.querySelector('text'),
    line: tag.querySelector('polyline')!,
    circle: tag.querySelector('circle')!,
  }))
  const pins = markers.map(() => ({ x: 0, y: 0, visible: false }))
  function measureLabels() {
    const unit = 600 / Math.max(canvas.clientWidth, 1)
    return anchors.map(({ button, text }) =>
      button
        ? { width: button.offsetWidth * unit, height: button.offsetHeight * unit }
        : { width: (text?.getComputedTextLength() || 110) + 10, height: 26 },
    )
  }
  let sizes = measureLabels()
  let lon = 68,
    lat = 9,
    radius = 260,
    goalLon = 112,
    goalLat = 19,
    goalRadius = 260,
    active = 0,
    paused = false
  let drag = false,
    startX = 0,
    startY = 0,
    downLon = 0,
    downLat = 0,
    frame = 0,
    last = 0,
    time = 0,
    visible = false
  const spin = idleSpin()
  const hovered = new Set<Element>()
  const screen = new T.Vector3()
  function tick(now: number) {
    frame = 0
    if (!visible) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!paused) time += dt
    const focused =
      root.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')
    const blocked = paused || drag || hovered.size > 0 || !!focused
    const turn = spin.step(time, dt, blocked, radius)
    // Advance both angles so stopping has no residual easing from the idle motion.
    goalLon += turn
    lon += turn
    const k = paused || drag ? 1 : 1 - Math.exp(-dt * 6)
    lon += T.MathUtils.euclideanModulo(goalLon - lon + 180, 360) * k - 180 * k
    lat += (goalLat - lat) * k
    radius += (goalRadius - radius) * k
    earth.rotation.set(lat * rad, -lon * rad, 0)
    earth.scale.setScalar(radius)
    earth.updateMatrixWorld()
    scan(time)
    markers.forEach((pin, i) => {
      pin.scale.setScalar((i === active ? 5.6 : 3.5) / radius)
      pin.material.color.set(i === active ? 0xffca66 : i < places.length ? 0xeeffff : 0x75ffd0)
      screen.copy(pin.position).applyMatrix4(earth.matrixWorld)
      pins[i].visible = screen.z >= 0 && Math.hypot(screen.x, screen.y) <= 278
      pins[i].x = 300 + screen.x
      pins[i].y = 300 - screen.y
    })
    const boxes = placeLabels(pins, sizes)
    anchors.forEach(({ tag, button, text, line, circle }, i) => {
      const { x, y, visible } = pins[i]
      const visibility = visible ? 'visible' : 'hidden'
      tag.style.visibility = visibility
      if (button) button.style.visibility = visibility
      if (!visible) return
      const { left, right, y: ty, height } = boxes[i]
      const tx = T.MathUtils.clamp(x, left, right)
      const elbow = tx + T.MathUtils.clamp((x - tx) * 0.4, -24, 24)
      line.setAttribute('points', [x, y, elbow, ty, tx, ty].join(' '))
      circle.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
      if (button) {
        button.style.left = left / 6 + '%'
        button.style.top = (ty - height / 2) / 6 + '%'
      } else text?.setAttribute('transform', 'translate(' + (left + 5) + ' ' + ty + ')')
    })
    paths.forEach(({ curve, light }, i) =>
      curve.getPoint((time * 0.26 + i * 0.5) % 1, light.position),
    )
    renderer.render(scene, camera)
    if (!paused && !drag) frame = requestAnimationFrame(tick)
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(tick)
  }
  const resize = new ResizeObserver(() => {
    const size = Math.min(1400, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)))
    if (size && canvas.width !== size) renderer.setSize(size, size, false)
    sizes = measureLabels()
    request()
  })
  resize.observe(canvas)
  buttons.forEach((button) => resize.observe(button))
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    request()
  })
  observer.observe(canvas)
  const controller = new AbortController(),
    opt = { signal: controller.signal }
  for (const label of [...buttons, ...root.querySelectorAll('svg text')]) {
    label.addEventListener('pointerenter', () => hovered.add(label), opt)
    label.addEventListener(
      'pointerleave',
      () => {
        hovered.delete(label)
        spin.hold(time, 0.5)
      },
      opt,
    )
    label.addEventListener('pointercancel', () => hovered.delete(label), opt)
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary) return
      drag = true
      startX = e.clientX
      startY = e.clientY
      goalLon = downLon = lon
      goalLat = downLat = lat
      canvas.setPointerCapture(e.pointerId)
    },
    opt,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || !e.isPrimary) return
      const speed = 600 / (canvas.clientWidth * radius * rad)
      goalLon = downLon - (e.clientX - startX) * speed
      goalLat = T.MathUtils.clamp(downLat + (e.clientY - startY) * speed, -85, 85)
      request()
    },
    opt,
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!drag || Math.hypot(e.clientX - startX, e.clientY - startY) > 5) return
      const box = canvas.getBoundingClientRect()
      const x = ((e.clientX - box.left) * 600) / box.width - 300,
        y = 300 - ((e.clientY - box.top) * 600) / box.height
      let nearest = -1,
        distance = 19
      markers.forEach((pin, i) => {
        screen.copy(pin.position).applyMatrix4(earth.matrixWorld)
        const d = Math.hypot(screen.x - x, screen.y - y)
        if (screen.z > 0 && d < distance) {
          distance = d
          nearest = i
        }
      })
      if (nearest >= 0) select(nearest)
    },
    opt,
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      drag = false
      spin.hold(time, 2)
      request()
    },
    opt,
  )
  return {
    focus(index: number, wide: boolean, still: boolean) {
      active = index
      paused = still
      const target = globeTarget(index, wide)
      goalLon = target.lon
      goalLat = target.lat
      goalRadius = target.radius
      spin.hold(time, wide ? 2 : 8)
      request()
    },
    dispose() {
      controller.abort()
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          obj.material.dispose()
        }
      })
      map.dispose()
      renderer.dispose()
    },
  }
}
