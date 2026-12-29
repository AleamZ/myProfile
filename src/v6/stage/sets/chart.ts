import * as T from 'three'
import type { SetFactory } from '../types'
import {
  arrive,
  ceramic,
  clamp,
  drum,
  finish,
  finished,
  fuse,
  glass,
  glaze,
  hash,
  light,
  place,
  smooth,
  steel,
  tile,
  titanium,
} from './pipeline'

const flat = -Math.PI / 2
const slate = { color: '#66728c', rough: 0.3, metal: 0.35 }
const heights = [0.5, 0.82, 0.66, 1.04, 0.92, 1.36, 1.7]
const before = [0.34, 0.48, 0.62, 0.58, 0.82, 0.94, 1.12]
const count = heights.length
const column = (i: number) => (i - (count - 1) / 2) * 0.49

// Every column of a row lives in one mesh. Only the vertices above the middle move with `rise`,
// so rounded shoulders keep their shape while a bar grows.
function row(w: number, r: number, fillet: number, z: number, steps: number, look = ceramic) {
  return fuse(
    heights.map((_, i) => {
      const g = finish(
        place(tile(w, w, 1, r, fillet, steps), column(i), 0.5, z, [flat, 0, 0]),
        look,
      )
      const index = new Float32Array(g.attributes.position.count).fill(i)
      return g.setAttribute('column', new T.BufferAttribute(index, 1))
    }),
  )
}
const lift = `transformed.y += step(0.5, position.y) * (rise[int(column + 0.5)] - 1.0);`
type Rise = T.IUniform<number[]>
function growing<M extends T.Material>(material: M, rise: Rise) {
  const base = material.onBeforeCompile,
    key = material.customProgramCacheKey()
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer)
    shader.uniforms.rise = rise
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute float column;\nuniform float rise[${count}];`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${lift}`)
  }
  material.customProgramCacheKey = () => key + '-growing'
  return material
}

// A token rather than a currency: milled rim, dark field, one lit diamond on each face.
const coin = () => [
  finish(place(drum(0.2, 0.06, 0.02, 40), 0, 0, 0, [Math.PI / 2, 0, 0]), steel),
  finish(place(drum(0.155, 0.066, 0.006, 36), 0, 0, 0, [Math.PI / 2, 0, 0]), glaze),
  finish(place(tile(0.13, 0.13, 0.09, 0.025, 0.012, 3), 0, 0, 0, [0, 0, Math.PI / 4]), light(1.2)),
]
const bead = (points: number[][], width: number, glow: number) =>
  points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i]
    return finish(
      place(
        tile(Math.hypot(x - px, y - py) + width, width, 0.045, width / 2 - 0.001, 0.014, 4),
        (x + px) / 2,
        (y + py) / 2,
        0.075,
        [0, 0, Math.atan2(y - py, x - px)],
      ),
      light(glow),
    )
  })
function chip(kind: number) {
  const face =
    kind === 0
      ? [
          ...bead(
            [
              [-0.1, -0.1],
              [0.095, 0.095],
            ],
            0.045,
            1.3,
          ),
          ...bead(
            [
              [-0.045, 0.1],
              [0.1, 0.1],
              [0.1, -0.045],
            ],
            0.045,
            1.3,
          ),
        ]
      : kind === 1
        ? [
            finish(place(new T.TorusGeometry(0.105, 0.03, 8, 40), 0, 0, 0.065), titanium),
            finish(
              place(
                new T.TorusGeometry(0.105, 0.033, 8, 36, Math.PI * 1.35),
                0,
                0,
                0.07,
                [0, 0, 0.4],
              ),
              light(1.2),
            ),
          ]
        : [0.09, 0.15, 0.12, 0.21].map((h, i) =>
            finish(
              place(tile(0.042, h, 0.045, 0.02, 0.012, 3), (i - 1.5) * 0.068, -0.1 + h / 2, 0.075),
              light(i === 3 ? 1.35 : 0.5),
            ),
          )
  return fuse([
    finish(tile(0.46, 0.46, 0.11, 0.13, 0.035, 7), ceramic),
    finish(place(tile(0.385, 0.385, 0.012, 0.1, 0.005, 7), 0, 0, 0.055), glaze),
    ...face,
  ])
}

export const chart: SetFactory = (kit, low) => {
  const group = new T.Group()
  group.name = 'Sales chart'
  const stage = kit.group(group, 0, -2.05, 0)
  const tint = { value: new T.Color('#63ffcf') }
  const solid = finished(tint)

  const plinth = kit.part(
    stage,
    fuse([
      finish(place(tile(3.9, 1.7, 0.12, 0.28, 0.045, 9), 0, 0, 0, [flat, 0, 0]), ceramic),
      finish(place(tile(3.74, 1.54, 0.05, 0.21, 0.016, 9), 0, 0.055, 0, [flat, 0, 0]), titanium),
      finish(place(tile(3.4, 1.24, 0.12, 0.2, 0.04, 7), 0, -0.1, 0, [flat, 0, 0]), titanium),
      ...[-0.6, -0.08, 0.6].map((z) =>
        finish(
          place(tile(3.4, 0.01, 0.008, 0.004, 0.002, 2), 0, 0.081, z, [flat, 0, 0]),
          light(0.3),
        ),
      ),
      ...heights.flatMap((_, i) => [
        finish(
          place(tile(0.42, 0.42, 0.02, 0.13, 0.007, low ? 3 : 6), column(i), 0.083, 0.24, [
            flat,
            0,
            0,
          ]),
          glaze,
        ),
        finish(
          place(tile(0.37, 0.37, 0.012, 0.115, 0.004, low ? 3 : 6), column(i), 0.094, 0.24, [
            flat,
            0,
            0,
          ]),
          light(0.24),
        ),
      ]),
      finish(place(tile(2.7, 0.026, 0.02, 0.012, 0.004, 3), 0, 0, 0.85), light(1.15)),
    ]),
    solid,
  )
  plinth.castShadow = plinth.receiveShadow = true

  const zero = () => heights.map(() => 0)
  const pastRise: Rise = { value: zero() },
    rise: Rise = { value: zero() },
    fill: Rise = { value: zero() }
  const past = kit.part(
    stage,
    row(0.3, 0.09, 0.035, -0.4, low ? 4 : 6, slate),
    growing(finished(tint), pastRise),
  )
  past.castShadow = past.receiveShadow = true
  const shade = growing(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), pastRise)
  past.customDepthMaterial = shade
  // Each present bar is a clear jacket round a column of light.
  const climb = { value: 0 }
  kit.part(
    stage,
    row(0.21, 0.06, 0.03, 0.24, low ? 3 : 5),
    new T.ShaderMaterial({
      uniforms: { tint, rise: fill, climb },
      vertexShader: `
        attribute float column;
        uniform float rise[${count}];
        varying float vUp, vFace, vColumn;
        void main() {
          vec3 transformed = position;
          ${lift}
          float top = max(0.001, rise[int(column + 0.5)]);
          vUp = clamp(transformed.y / top, 0.0, 1.0);
          vColumn = column;
          vFace = clamp(normalize(normalMatrix * normal).z, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
        }`,
      fragmentShader: `
        varying float vUp, vFace, vColumn;
        uniform vec3 tint;
        uniform float climb;
        void main() {
          float last = smoothstep(${count - 2}.5, ${count - 1}.0, vColumn);
          vec3 deep = tint * tint;
          vec3 color = mix(deep * 0.08, deep * 0.5 + tint * 0.22, vUp * vUp);
          color += (deep * 0.5 + tint * 0.45) * last * vUp * vUp;
          color += (tint + 0.2) * 0.8 * smoothstep(0.955, 1.0, vUp);
          float band = vUp - (fract(climb - vColumn * 0.11) * 2.4 - 0.4);
          color += tint * 0.4 * exp(-band * band * 40.0);
          gl_FragColor = vec4(color * (0.45 + 0.55 * vFace), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  const jackets = kit.part(
    stage,
    row(0.345, 0.11, 0.05, 0.24, low ? 4 : 7),
    growing(glass(tint, 0.9, 0.05), rise),
  )
  jackets.renderOrder = 2

  // Trend: a flattened band swept through a point above every bar.
  const line = new T.CatmullRomCurve3(
    [
      new T.Vector3(column(0) - 0.32, 0.72, 0.24),
      ...heights.map(
        (h, i) =>
          new T.Vector3(column(i), [0.86, 1.08, 1.12, 1.24, 1.36, 1.62, 1.98][i] ?? h, 0.24),
      ),
      new T.Vector3(column(count - 1) + 0.26, 2.14, 0.24),
    ],
    false,
    'centripetal',
  )
  const along = low ? 48 : 110,
    around = 10
  const position: number[] = [],
    normal: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const point = new T.Vector3(),
    tangent = new T.Vector3()
  for (let i = 0; i <= along; i++) {
    const u = i / along
    line.getPointAt(u, point)
    line.getTangentAt(u, tangent)
    // Taper at both ends, and a slow roll that turns the face towards the light.
    const width = 0.085 * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)) ** 0.35,
      roll = 0.5 + 0.5 * Math.sin(u * 5)
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2,
        cx = Math.cos(a) * width,
        cy = Math.sin(a) * 0.017,
        up = cy * Math.cos(roll) + cx * Math.sin(roll),
        out = cx * Math.cos(roll) - cy * Math.sin(roll)
      position.push(point.x - tangent.y * up, point.y + tangent.x * up, point.z + out)
      const ny = Math.sin(a) * Math.cos(roll) + Math.cos(a) * 0.2 * Math.sin(roll),
        nz = Math.cos(a) * 0.2 * Math.cos(roll) - Math.sin(a) * Math.sin(roll)
      normal.push(-tangent.y * ny, tangent.x * ny, nz)
      uv.push(u, j / around)
      if (i) {
        const p = (i - 1) * around + j,
          q = (i - 1) * around + ((j + 1) % around)
        index.push(p, q, p + around, q, q + around, p + around)
      }
    }
  }
  const band = new T.BufferGeometry()
  band.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  band.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  band.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  band.setIndex(index)
  const trend = { tint, head: { value: 0 }, grow: { value: 1 } }
  kit.part(
    stage,
    band,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: trend,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        void main() {
          vUv = uv;
          vNormal = normalMatrix * normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        uniform vec3 tint;
        uniform float head, grow;
        void main() {
          if (vUv.x > grow) discard;
          vec3 n = normalize(vNormal);
          float key = 0.45 + 0.55 * abs(dot(n, normalize(vec3(-0.4, 0.75, 0.5))));
          vec3 color = mix(tint * tint * 0.25, tint * 0.95, vUv.x) * key;
          float gap = head - vUv.x;
          color += (tint + 0.15) * 1.1 * (gap > 0.0 ? exp(-gap * 9.0) : exp(gap * 60.0));
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  const orbLight = new T.MeshBasicMaterial({ toneMapped: false })
  const orb = kit.part(stage, new T.SphereGeometry(0.062, 20, 14), orbLight)
  const haloLight = new T.SpriteMaterial({
    map: kit.map,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const halo = new T.Sprite(haloLight)
  halo.scale.setScalar(0.5)
  orb.add(halo)

  const chips = [
    [-1.74, 1.42, 0.2, 0.32],
    [-1.24, 1.78, -0.35, 0.24],
    [2.02, 0.98, 0.5, -0.34],
  ].map(([x, y, z, yaw], kind) => {
    const mesh = kit.part(stage, chip(kind), solid, x, y, z)
    mesh.castShadow = true
    return { mesh, x, y, yaw }
  })
  // Loose coins turn in the air; a short stack waits on the plinth.
  const coins = [
    [-2.12, 0.72, 0.5],
    [2.16, 1.72, -0.2],
    [-1.92, 2.08, -0.6],
  ]
  const money = new T.InstancedMesh(fuse(coin()), solid, coins.length)
  money.frustumCulled = false
  money.castShadow = true
  stage.add(money)
  const dummy = new T.Object3D()

  return {
    group,
    update({ t, still, amount, travel, depth, follow, tint: color }) {
      group.visible = amount > 0.002
      tint.value.copy(color)
      const ground = arrive(amount, 0, 0.45, 1.1)
      stage.scale.setScalar(Math.max(0.0001, ground))
      stage.position.y = -2.05 - (1 - ground) * 0.9
      stage.rotation.set(
        0.2 + (1 - ground) * 0.4 + travel * 0.12,
        -0.2 + (still ? 0 : Math.sin(t * 0.32) * 0.1) + follow * 0.1 + (depth - 0.5) * 0.16,
        0,
      )
      for (let i = 0; i < count; i++) {
        const sway = still ? 0 : 0.022 * Math.sin(t * 1.25 + i * 0.9)
        pastRise.value[i] = 0.02 + before[i] * arrive(amount, 0.16 + i * 0.03, 0.3, 1.2)
        const up = arrive(amount, 0.24 + i * 0.06, 0.38, 2.1)
        rise.value[i] = 0.02 + heights[i] * up
        // The light lags behind its jacket and settles a little below the rim.
        const pour = arrive(amount, 0.3 + i * 0.06, 0.34, 1)
        fill.value[i] = 0.01 + heights[i] * Math.min(up, pour) * (0.86 + sway)
      }
      climb.value = still ? 0.55 : (t * 0.16) % 1
      const drawn = smooth((amount - 0.52) / 0.42)
      trend.grow.value = drawn * 1.001
      const cycle = still ? 0.86 : ((((t / 5.2) % 1) + 1) % 1) * 1.16
      const ride = Math.min(1, smooth(Math.min(1, cycle)))
      trend.head.value = cycle > 1 ? 1 + (cycle - 1) * 3 : ride
      line.getPointAt(Math.min(ride, Math.max(0.001, drawn)), orb.position)
      orb.scale.setScalar(
        Math.max(
          0.0001,
          smooth((amount - 0.6) / 0.2) * smooth(cycle * 9) * (1 - smooth((cycle - 1.02) / 0.12)),
        ),
      )
      orbLight.color.copy(color).lerp(kit.shine.color, 0.5).multiplyScalar(1.9)
      haloLight.color.copy(color)

      chips.forEach(({ mesh, x, y, yaw }, i) => {
        const come = arrive(amount, 0.5 + i * 0.08, 0.32, 2)
        mesh.scale.setScalar(Math.max(0.0001, come))
        mesh.position.set(
          x,
          y - (1 - come) * 0.5 + (still ? 0 : Math.sin(t * 0.85 + i * 2.2) * 0.045),
          mesh.position.z,
        )
        mesh.rotation.set(
          -0.12,
          yaw + (1 - come) * 2.6 + (still ? 0 : Math.sin(t * 0.6 + i) * 0.14),
          0,
        )
      })
      coins.forEach(([x, y, z], i) => {
        const come = arrive(amount, 0.56 + i * 0.06, 0.3, 2)
        dummy.position.set(x, y + (still ? 0 : Math.sin(t * 0.95 + i * 1.7) * 0.06), z)
        dummy.rotation.set(0.12, 0.5 + hash(i) * 0.6 + (still ? 0 : t * (0.7 + i * 0.12)), 0.18)
        dummy.scale.setScalar(Math.max(0.0001, come * (1 - i * 0.12)))
        dummy.updateMatrix()
        money.setMatrixAt(i, dummy.matrix)
      })
      money.instanceMatrix.needsUpdate = true
    },
    dispose() {
      shade.dispose()
    },
  }
}
