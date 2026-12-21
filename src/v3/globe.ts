import * as T from 'three'
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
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
function texture() {
  const canvas = document.createElement('canvas')
  canvas.width = 4096
  canvas.height = 2048
  const ctx = canvas.getContext('2d')!
  const data = atlas as unknown as Topology<{ countries: GeometryCollection }>
  const countries = feature(data, data.objects.countries)
  const path = geoPath(
    geoEquirectangular()
      .scale(2048 / Math.PI)
      .translate([2048, 1024]),
    ctx,
  )
  ctx.fillStyle = '#082739'
  ctx.fillRect(0, 0, 4096, 2048)
  ctx.beginPath()
  path(countries)
  ctx.fillStyle = '#237080'
  ctx.fill()
  ctx.lineWidth = 1.4
  ctx.strokeStyle = '#4996a0'
  ctx.stroke()
  ctx.beginPath()
  path(geoGraticule10())
  ctx.strokeStyle = '#c4faff33'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.beginPath()
  path(countries.features.find((c) => c.id === '704')!)
  ctx.fillStyle = '#4cfbc5'
  ctx.shadowColor = '#38ffae'
  ctx.shadowBlur = 14
  ctx.fill()
  ctx.strokeStyle = '#c1ffdf'
  ctx.lineWidth = 2
  ctx.stroke()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function globe(canvas: HTMLCanvasElement, select: (n: number) => void) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-300, 300, 300, -300, 1, 3000)
  camera.position.z = 1200
  const earth = new T.Group()
  scene.add(earth)
  const map = texture()
  const sphere = new T.SphereGeometry(1, 128, 96)
  const planet = new T.Mesh(
    sphere,
    new T.MeshPhongMaterial({ map, specular: 0x16434b, shininess: 24 }),
  )
  planet.rotation.y = -Math.PI / 2
  earth.add(planet)
  const sun = new T.DirectionalLight(0xeaffff, 2.5)
  sun.position.set(-3, 4, 5)
  scene.add(sun, new T.AmbientLight(0xbceeff, 1.0))
  const rim = new T.Mesh(
    sphere,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying float edge; void main(){edge=1.-abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying float edge; void main(){gl_FragColor=vec4(.17,.83,1.,pow(edge,3.)*.94);}',
    }),
  )
  earth.add(rim)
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
  const screen = new T.Vector3()
  function tick(now: number) {
    frame = 0
    if (!visible) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!paused) time += dt
    const k = paused || drag ? 1 : 1 - Math.exp(-dt * 6)
    lon += T.MathUtils.euclideanModulo(goalLon - lon + 180, 360) * k - 180 * k
    lat += (goalLat - lat) * k
    radius += (goalRadius - radius) * k
    earth.rotation.set(lat * rad, -lon * rad, 0)
    earth.scale.setScalar(radius)
    earth.updateMatrixWorld()
    markers.forEach((pin, i) => {
      pin.scale.setScalar((i === active ? 5.6 : 3.5) / radius)
      pin.material.color.set(i === active ? 0xffca66 : i < places.length ? 0xeeffff : 0x75ffd0)
      screen.copy(pin.position).applyMatrix4(earth.matrixWorld)
      const hidden = screen.z < 0 || Math.hypot(screen.x, screen.y) > 278
      const tag = tags[i]
      tag.style.visibility = hidden ? 'hidden' : 'visible'
      if (buttons[i]) buttons[i].hidden = hidden
      const x = 300 + screen.x,
        y = 300 - screen.y
      tag.querySelector('line')!.setAttribute('x1', String(x))
      tag.querySelector('line')!.setAttribute('y1', String(y))
      tag.querySelector('circle')!.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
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
    if (size) renderer.setSize(size, size, false)
    request()
  })
  resize.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    request()
  })
  observer.observe(canvas)
  const controller = new AbortController(),
    opt = { signal: controller.signal }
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
      markers.slice(0, places.length).forEach((pin, i) => {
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
      request()
    },
    opt,
  )
  return {
    focus(index: number, wide: boolean, still: boolean) {
      active = index
      paused = still
      const [x, y] = places[index].point
      goalLon = wide ? 112 : 112 + (x - 112) * 0.48
      goalLat = wide ? 19 : 19 + (y - 19) * 0.32
      goalRadius = wide ? 261 : 530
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
