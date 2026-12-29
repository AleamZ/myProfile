import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { SetFactory } from '../types'

// ---- Shared modelling and material helpers for the project dioramas ---------------------------

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (v: number) => {
  const x = clamp(v)
  return x * x * (3 - 2 * x)
}
// Overshooting arrival, 0 at `amount <= from` and exactly 1 once `span` has passed.
export const arrive = (amount: number, from: number, span: number, force = 1.7) => {
  const x = clamp((amount - from) / span) - 1
  return 1 + (force + 1) * x * x * x + force * x * x
}
export const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return v - Math.floor(v)
}

type Finish = { color: T.ColorRepresentation; rough: number; metal: number; glow?: number }
export const ceramic: Finish = { color: '#bcc5d4', rough: 0.22, metal: 0.05 }
export const titanium: Finish = { color: '#1c2434', rough: 0.36, metal: 0.82 }
export const steel: Finish = { color: '#9fadc4', rough: 0.24, metal: 0.92 }
export const glaze: Finish = { color: '#050a14', rough: 0.13, metal: 0.25 }
export const light = (glow: number): Finish => ({ color: '#05080c', rough: 0.5, metal: 0, glow })

// Bakes a finish into vertex data, so one draw call can mix ceramic, metal, glass and LEDs.
export function finish(geometry: T.BufferGeometry, look: Finish) {
  const count = geometry.attributes.position.count
  if (!geometry.index) geometry.setIndex(Array.from({ length: count }, (_, i) => i))
  for (const name of Object.keys(geometry.attributes))
    if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name)
  const { r, g, b } = new T.Color(look.color)
  const color = new Float32Array(count * 3),
    surface = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    color.set([r, g, b], i * 3)
    surface.set([look.rough, look.metal, look.glow ?? 0], i * 3)
  }
  geometry.setAttribute('color', new T.BufferAttribute(color, 3))
  geometry.setAttribute('surface', new T.BufferAttribute(surface, 3))
  return geometry
}
export function fuse(parts: T.BufferGeometry[]) {
  const merged = mergeGeometries(parts)
  for (const p of parts) p.dispose()
  return merged
}

// Material for `finish`ed geometry. LEDs take the chapter tint; `power` is an optional
// per-instance multiplier for them.
export function finished(tint: T.IUniform<T.Color>, power?: T.IUniform<number> | 'instance') {
  const material = new T.MeshStandardMaterial({ vertexColors: true })
  const perInstance = power === 'instance'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.ledTint = tint
    shader.uniforms.ledPower = perInstance || !power ? { value: 1 } : power
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec3 surface;
        varying vec3 vSurface;
        ${perInstance ? 'attribute float power;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSurface = surface;
        ${perInstance ? 'vSurface.z *= power;' : ''}`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vSurface;
        uniform vec3 ledTint;
        uniform float ledPower;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurface.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.y;')
      .replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance += ledTint * vSurface.z * ledPower;',
      )
  }
  material.customProgramCacheKey = () => (perInstance ? 'finished-instance' : 'finished')
  return material
}

// Clear glass without a transmission pass: thin in the middle, dense and tinted at the rim,
// and highlights stay opaque. `wipe` reveals the surface along uv.x + uv.y.
export function glass(
  tint: T.IUniform<T.Color>,
  rim = 0.75,
  body = 0.1,
  wipe?: T.IUniform<number>,
) {
  const material = new T.MeshStandardMaterial({
    color: '#0b1522',
    roughness: 0.06,
    metalness: 0.1,
    transparent: true,
    opacity: body,
    depthWrite: false,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rimTint = tint
    shader.uniforms.rimPower = { value: rim }
    if (wipe) {
      shader.uniforms.wipe = wipe
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vAlong;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = uv.x + uv.y;')
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vAlong;\nuniform float wipe;',
        )
        .replace('void main() {', 'void main() {\nif (vAlong > wipe) discard;')
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 rimTint;
        uniform float rimPower;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float edge = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 2.6);
        outgoingLight += (rimTint * 0.55 + 0.22) * edge * rimPower;
        diffuseColor.a = saturate(
          diffuseColor.a + edge * rimPower * 0.7 + dot(outgoingLight, vec3(0.3)) * 0.8
        );
        #include <opaque_fragment>`,
      )
  }
  material.customProgramCacheKey = () => (wipe ? 'stage-glass-wipe' : 'stage-glass')
  return material
}

type Outline = { x: number; y: number; nx: number; ny: number }
function outline(w: number, h: number, r: number, steps: number): Outline[] {
  return [0, 1, 2, 3].flatMap((corner) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((corner + i / steps) * Math.PI) / 2
      const sx = corner === 0 || corner === 3 ? 1 : -1,
        sy = corner < 2 ? 1 : -1
      return {
        x: sx * (w / 2 - r),
        y: sy * (h / 2 - r),
        nx: Math.cos(a),
        ny: Math.sin(a),
      }
    }),
  )
}
// Rounded-rectangle slab facing +Z with a softly filleted rim. RoundedBoxGeometry cannot give a
// thin tile generous corners.
export function tile(w: number, h: number, d: number, r: number, fillet = 0.04, steps = 7) {
  const path = outline(w, h, r, steps),
    n = path.length,
    arc = 4
  const position: number[] = [],
    normal: number[] = [],
    index: number[] = []
  for (const face of [1, -1])
    for (let k = 0; k <= arc; k++) {
      const a = ((face > 0 ? k / arc : 1 - k / arc) * Math.PI) / 2,
        out = r - fillet * (1 - Math.sin(a)),
        z = face * (d / 2 - fillet + fillet * Math.cos(a))
      for (const p of path) {
        position.push(p.x + p.nx * out, p.y + p.ny * out, z)
        normal.push(p.nx * Math.sin(a), p.ny * Math.sin(a), face * Math.cos(a))
      }
    }
  const rings = 2 * (arc + 1)
  for (let j = 0; j < rings - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * n + i,
        b = j * n + ((i + 1) % n)
      index.push(a, a + n, b, b, a + n, b + n)
    }
  const front = position.length / 3
  position.push(0, 0, d / 2, 0, 0, -d / 2)
  normal.push(0, 0, 1, 0, 0, -1)
  const last = (rings - 1) * n
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    index.push(front, i, j, front + 1, last + j, last + i)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  return g
}
export const place = (
  g: T.BufferGeometry,
  x: number,
  y: number,
  z: number,
  rotate: [number, number, number] = [0, 0, 0],
) =>
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotate)).setPosition(x, y, z))
export const drum = (r: number, d: number, bevel = 0.02, steps = 36) =>
  new T.LatheGeometry(
    [
      [0, d / 2],
      [r - bevel, d / 2],
      [r - bevel * 0.3, d / 2 - bevel * 0.3],
      [r, d / 2 - bevel],
      [r, bevel - d / 2],
      [r - bevel * 0.3, bevel * 0.3 - d / 2],
      [r - bevel, -d / 2],
      [0, -d / 2],
    ].map(([x, y]) => new T.Vector2(x, -y)),
    steps,
  )

// ---- No-code test pipeline ----------------------------------------------------------------------

const start = [0.5, 2.25, 4, 5.75]
const run = 1.2
const loop = 10.6
const back = 8.3 // the return pulse sweeps behind the robot
const spots = [
  [-1.98, -0.72, 0.62, 0.46],
  [-0.74, -1.5, 1.18, 0.16],
  [0.74, -1.5, 1.18, -0.16],
  [1.98, -0.72, 0.62, -0.46],
]
const passed = new T.Color('#4dffc0')

function stroke(points: [number, number][], width: number, depth: number, z: number, look: Finish) {
  return points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i],
      length = Math.hypot(x - px, y - py) + width
    return finish(
      place(
        tile(length, width, depth, width / 2 - 0.001, width * 0.3, 4),
        (x + px) / 2,
        (y + py) / 2,
        z,
        [0, 0, Math.atan2(y - py, x - px)],
      ),
      look,
    )
  })
}
function icon(kind: number) {
  const z = 0.17,
    led = light(1.15)
  if (kind === 0)
    // Request and response.
    return [1, -1].flatMap((s) => [
      ...stroke(
        [
          [-0.23 * s, 0.11 * s],
          [0.2 * s, 0.11 * s],
        ],
        0.06,
        0.09,
        z,
        s > 0 ? led : ceramic,
      ),
      ...stroke(
        [
          [0.08 * s, 0.23 * s],
          [0.21 * s, 0.11 * s],
          [0.08 * s, -0.01 * s],
        ],
        0.06,
        0.09,
        z,
        s > 0 ? led : ceramic,
      ),
    ])
  if (kind === 1)
    return [
      finish(place(drum(0.19, 0.5, 0.02), 0, 0, 0.17, [0.32, 0, 0]), glaze),
      ...[-1, 0, 1].flatMap((j) => [
        finish(place(drum(0.24, 0.115, 0.03), 0, j * 0.175, 0.17 + j * 0.058, [0.32, 0, 0]), steel),
        finish(
          place(new T.TorusGeometry(0.236, 0.014, 6, 40), 0, j * 0.175 - 0.066, 0.15 + j * 0.058, [
            0.32 + Math.PI / 2,
            0,
            0,
          ]),
          led,
        ),
      ]),
    ]
  if (kind === 2)
    return [
      finish(place(tile(0.6, 0.46, 0.07, 0.07, 0.025), 0, 0.02, z), ceramic),
      finish(place(tile(0.53, 0.3, 0.02, 0.04, 0.006), 0, -0.03, z + 0.04), glaze),
      ...[0, 1, 2].map((i) =>
        finish(
          place(new T.SphereGeometry(0.019, 10, 8), -0.23 + i * 0.065, 0.186, z + 0.04),
          i ? titanium : led,
        ),
      ),
      ...stroke(
        [
          [-0.19, 0.04],
          [0.0, 0.04],
        ],
        0.032,
        0.03,
        z + 0.06,
        led,
      ),
      ...stroke(
        [
          [-0.19, -0.05],
          [-0.07, -0.05],
        ],
        0.032,
        0.03,
        z + 0.06,
        titanium,
      ),
      finish(
        place(new T.ConeGeometry(0.095, 0.2, 3, 1), 0.17, -0.13, z + 0.12, [0, 0, 0.55]),
        ceramic,
      ),
    ]
  return [
    finish(place(tile(0.46, 0.58, 0.07, 0.07, 0.025), 0, 0, z), ceramic),
    ...stroke(
      [
        [-0.12, 0.18],
        [0.04, 0.18],
      ],
      0.035,
      0.03,
      z + 0.05,
      titanium,
    ),
    ...[0.14, 0.23, 0.33].map((h, i) =>
      finish(
        place(tile(0.075, h, 0.06, 0.03, 0.012), (i - 1) * 0.12, -0.2 + h / 2, z + 0.06),
        i === 2 ? led : light(0.55),
      ),
    ),
  ]
}
// Flat band following a rounded rectangle; uv.x is the distance round it.
function halo(size: number, r: number, width: number) {
  const path = outline(size, size, r, 12)
  path.push(path[0])
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = []
  let length = 0
  path.forEach((p, i) => {
    const x = p.x + p.nx * r,
      y = p.y + p.ny * r
    if (i) length += Math.hypot(x - position[(i - 1) * 6], y - position[(i - 1) * 6 + 1])
    position.push(x, y, 0, p.x + p.nx * (r - width), p.y + p.ny * (r - width), 0)
    uv.push(length, 0, length, 1)
    if (i) index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1)
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      uv.map((v, i) => (i % 2 ? v : v / length)),
      2,
    ),
  )
  g.setIndex(index)
  return g
}

export const pipeline: SetFactory = (kit, low) => {
  const group = new T.Group()
  group.name = 'TestOps pipeline'
  const stage = kit.group(group)
  const tint = { value: new T.Color('#44dcff') }
  const body = finished(tint)
  const badgeMaterial = finished({ value: passed })

  const shell = (kind: number) =>
    fuse([
      finish(place(tile(1.1, 1.1, 0.27, 0.3, 0.075, low ? 5 : 9), 0, 0, 0), ceramic),
      finish(place(tile(0.93, 0.93, 0.02, 0.22, 0.008, low ? 5 : 9), 0, 0, 0.132), glaze),
      finish(place(drum(0.2, 0.12, 0.03, 24), 0, 0, -0.17, [Math.PI / 2, 0, 0]), titanium),
      ...icon(kind),
    ])
  const ring = halo(1.012, 0.262, 0.05)
  const badge = fuse([
    finish(place(drum(0.17, 0.09, 0.03, 32), 0, 0, 0, [Math.PI / 2, 0, 0]), ceramic),
    ...stroke(
      [
        [-0.075, 0.0],
        [-0.02, -0.058],
        [0.082, 0.062],
      ],
      0.042,
      0.05,
      0.05,
      light(1.5),
    ),
  ])
  const nodes = spots.map(([x, y, z, yaw], i) => {
    const rest = kit.group(stage, x, y, z)
    rest.rotation.set(0.05, yaw, 0)
    const spin = kit.group(rest)
    const mesh = kit.part(spin, shell(i), body)
    mesh.castShadow = mesh.receiveShadow = true
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        tint,
        passed: { value: passed },
        head: { value: 0 },
        running: { value: 0 },
        done: { value: 0 },
        flash: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 tint, passed;
        uniform float head, running, done, flash;
        void main() {
          float tail = fract(head - vUv.x);
          float comet = pow(max(0.0, 1.0 - tail), 3.5) * running;
          float sealed = step(vUv.x, done);
          vec3 color = tint * (0.1 + comet * 3.2);
          color = mix(color, passed * (0.95 + flash * 1.7), sealed);
          float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
          gl_FragColor = vec4(color, edge);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    kit.part(spin, ring, material, 0, 0, 0.14)
    const mark = kit.part(rest, badge, badgeMaterial, 0.46, 0.46, 0.2)
    mark.castShadow = true
    return { rest, spin, mark, uniforms: material.uniforms }
  })

  // The conduit is one closed loop: along the tiles in front, then home behind the robot.
  const at = ([x, y, z]: number[]) => new T.Vector3(x, y, z - 0.17)
  const legs = [0, 1, 2].map((i) => {
    const a = at(spots[i]),
      b = at(spots[i + 1])
    const sag = i === 1 ? -0.3 : -0.42
    return new T.CubicBezierCurve3(
      a,
      new T.Vector3(a.x + (b.x - a.x) * 0.3, a.y + sag, a.z + 0.1),
      new T.Vector3(b.x - (b.x - a.x) * 0.3, b.y + sag, b.z + 0.1),
      b,
    )
  })
  const home = new T.CatmullRomCurve3([
    at(spots[3]),
    new T.Vector3(2.4, -0.18, -0.35),
    new T.Vector3(1.35, 0.06, -1.5),
    new T.Vector3(0, 0.12, -1.85),
    new T.Vector3(-1.35, 0.06, -1.5),
    new T.Vector3(-2.4, -0.18, -0.35),
    at(spots[0]),
  ])
  const curves = [...legs, home]
  const conduit = (radius: number, sides: number) =>
    fuse(
      curves.map((curve, leg) => {
        const along = leg === 3 ? 90 : 26
        const g = new T.TubeGeometry(curve, low ? along >> 1 : along, radius, sides)
        const uv = g.attributes.uv
        for (let i = 0; i < uv.count; i++) uv.setY(i, leg)
        return g
      }),
    )
  const flow = {
    tint,
    head: { value: [0, 0, 0, 0] },
    lit: { value: [0, 0, 0, 0] },
    grow: { value: 4 },
  }
  const core = new T.ShaderMaterial({
    uniforms: flow,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 tint;
      uniform float head[4], lit[4], grow;
      void main() {
        if (vUv.x + vUv.y > grow) discard;
        int leg = int(vUv.y + 0.5);
        float gap = head[leg] - vUv.x;
        float reach = leg == 3 ? 0.16 : 0.42;
        float pulse = gap > 0.0 ? exp(-gap / reach * 4.0) : exp(gap * 60.0);
        pulse *= step(0.001, head[leg]) * step(head[leg], 1.4);
        vec3 color = tint * (0.13 + lit[leg] * 0.42) + (tint + 0.25) * pulse * 1.9;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  kit.part(stage, conduit(0.022, 6), core)
  const jacket = kit.part(stage, conduit(0.066, low ? 6 : 10), glass(tint, 0.6, 0.05, flow.grow))
  jacket.renderOrder = 1

  const shards = low ? 6 : 12
  const burst = new T.InstancedMesh(
    new T.OctahedronGeometry(0.036),
    new T.MeshBasicMaterial({ color: passed.clone().multiplyScalar(1.8), toneMapped: false }),
    shards * 4,
  )
  burst.frustumCulled = false
  stage.add(burst)
  const dummy = new T.Object3D()

  return {
    group,
    update({ t, still, amount, travel, depth, follow, tint: color }) {
      group.visible = amount > 0.002
      tint.value.copy(color)
      const now = still ? 7.6 : ((t % loop) + loop) % loop
      stage.rotation.set(
        0.03 + travel * 0.18,
        follow * 0.1 + (depth - 0.5) * 0.14 + (still ? 0 : Math.sin(t * 0.55) * 0.05),
        0,
      )
      flow.grow.value = clamp((amount - 0.32) / 0.62) * 4.001
      nodes.forEach(({ rest, spin, mark, uniforms }, i) => {
        const [x, y, z] = spots[i]
        const come = arrive(amount, 0.08 + i * 0.13, 0.5)
        const reset = back + 0.75 + i * 0.16
        const over = now > reset
        const age = now - start[i] - run
        const working = !over && now > start[i] && age < 0
        const float = still ? 0 : Math.sin(t * 1.15 + i * 1.7) * 0.035
        // A short crouch before the flip and a hop through it give the tile some weight.
        const leap = over || age < -0.12 ? 0 : clamp((age + 0.12) / 0.78)
        const turn = leap <= 0 ? 0 : arrive(leap, 0, 1, 1.1)
        const hop = Math.sin(Math.PI * leap) * 0.16
        rest.position.set(x * (1.35 - 0.35 * come), y - (1 - come) * 1.1 + float + hop, z)
        rest.scale.setScalar(Math.max(0.0001, come))
        spin.rotation.set(
          still ? 0 : Math.sin(t * 0.9 + i) * 0.04,
          turn * Math.PI * 2 + (1 - come) * 2.2,
          0,
        )
        spin.scale.setScalar(working ? 1 + 0.025 * Math.sin((now - start[i]) * 7) : 1)
        uniforms.head.value = now * 1.15
        uniforms.running.value = working ? smooth((now - start[i]) * 6) : 0
        uniforms.done.value = over ? 1 - smooth((now - reset) * 2.4) : smooth((age + 0.05) * 3.2)
        uniforms.flash.value = age > 0 && !over ? Math.exp(-age * 3.2) : 0
        const pop = over ? 1 - smooth((now - reset) * 4) : arrive(age, 0.34, 0.42, 2.6)
        mark.scale.setScalar(Math.max(0.0001, age < 0.34 && !over ? 0 : pop))
        mark.rotation.y = (1 - pop) * 2.4
        for (let s = 0; s < shards; s++) {
          const seed = i * 31 + s,
            life = over || still ? 1 : clamp((age - 0.3) / (0.55 + hash(seed) * 0.35)),
            angle = ((s + hash(seed + 9) * 0.6) / shards) * Math.PI * 2,
            reach = 0.5 + (0.34 + hash(seed + 3) * 0.34) * (1 - (1 - life) ** 3)
          dummy.position.set(
            rest.position.x + Math.cos(angle) * reach,
            rest.position.y + Math.sin(angle) * reach - life * life * 0.12,
            z + 0.16,
          )
          dummy.scale.setScalar(life <= 0 || life >= 1 ? 0 : (1 - life) * come)
          dummy.rotation.set(seed, life * 5, seed * 2)
          dummy.updateMatrix()
          burst.setMatrixAt(i * shards + s, dummy.matrix)
        }
        const next = i === 3 ? back : start[i] + run + 0.1
        const flight = i === 3 ? 1.5 : 0.62
        const u = (now - next) / flight
        flow.head.value[i] = u < 0 || still ? 0 : u * 1.1
        flow.lit.value[i] = still
          ? 1
          : smooth(u) * (1 - smooth((now - (i === 3 ? back + 1.3 : back + 0.8 + i * 0.16)) * 2))
      })
      burst.instanceMatrix.needsUpdate = true
    },
  }
}
