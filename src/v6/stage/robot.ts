import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createFace } from './face'
import type { Kit } from './kit'
import type { Arm, Leg, Robot } from './types'

// ---- Surfaces -----------------------------------------------------------------------------
// The whole body shares one material. Each vertex names a finish, so every joint is a single
// draw call however many parts it is built from.
type Finish = {
  color: string
  rough: number
  metal: number
  coat: number
  pearl?: number
  tint?: number // share of the chapter colour
}
const finishes = {
  ceramic: { color: '#cdd2da', rough: 0.36, metal: 0, coat: 1, pearl: 1 },
  titanium: { color: '#5d6675', rough: 0.34, metal: 0.92, coat: 0 },
  steel: { color: '#c3cbd6', rough: 0.2, metal: 1, coat: 0 },
  graphite: { color: '#1b212c', rough: 0.42, metal: 0.45, coat: 0.25 },
  rubber: { color: '#0c0f16', rough: 0.78, metal: 0, coat: 0 },
  paint: { color: '#ffffff', rough: 0.3, metal: 0.12, coat: 1, tint: 1 },
  gloss: { color: '#05080e', rough: 0.12, metal: 0, coat: 1 },
  print: { color: '#39414f', rough: 0.6, metal: 0, coat: 0.6 },
  // Light sources. Their strength is animated in update().
  ears: { color: '#0b1016', rough: 0.4, metal: 0, coat: 0, tint: 1 },
  reactor: { color: '#0b1016', rough: 0.4, metal: 0, coat: 0, tint: 1 },
  beacon: { color: '#0b1016', rough: 0.4, metal: 0, coat: 0, tint: 1 },
  pips: { color: '#0b1016', rough: 0.4, metal: 0, coat: 0, tint: 1 },
  tail: { color: '#0b1016', rough: 0.4, metal: 0, coat: 0, tint: 1 },
  burner: { color: '#0b1016', rough: 0.4, metal: 0, coat: 0, tint: 1 },
} satisfies Record<string, Finish>
type FinishName = keyof typeof finishes
const names = Object.keys(finishes) as FinishName[]
const COUNT = names.length

const surfaceVertex = /* glsl */ `
attribute vec4 detail;
varying vec4 vDetail;
varying vec4 vBase;
varying vec4 vFinish;
varying float vGlow;
uniform vec4 finishBase[${COUNT}];
uniform vec4 finishSurface[${COUNT}];
uniform float finishGlow[${COUNT}];
`
const surfaceFragment = /* glsl */ `
varying vec4 vDetail;
varying vec4 vBase;
varying vec4 vFinish;
varying float vGlow;
uniform vec3 tint;
uniform float sweep;
// Panel gap: x = depth of the groove, y = its slope along the distance field.
vec2 groove(float d, float w) {
  float k = abs(d) / w;
  return vec2(smoothstep(1., .35, k), k < 1. ? sign(d) * 4. * k * (1. - k) : 0.);
}
`
function bodyMaterial(kit: Kit, low: boolean) {
  const material = low
    ? new T.MeshStandardMaterial()
    : new T.MeshPhysicalMaterial({
        clearcoat: 1,
        clearcoatRoughness: 0.07,
        iridescence: 1,
        iridescenceIOR: 1.32,
        iridescenceThicknessRange: [180, 330],
      })
  const base: T.Vector4[] = [],
    surface: T.Vector4[] = []
  for (const name of names) {
    const f: Finish = finishes[name]
    const c = new T.Color(f.color)
    base.push(new T.Vector4(c.r, c.g, c.b, f.tint ?? 0))
    surface.push(new T.Vector4(f.rough, f.metal, f.coat, f.pearl ?? 0))
  }
  const uniforms = {
    finishBase: { value: base },
    finishSurface: { value: surface },
    finishGlow: { value: new Float32Array(COUNT) },
    // Shared by reference: the world recolours kit.paint every frame.
    tint: { value: kit.paint.color },
    sweep: { value: 0 },
  }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', surfaceVertex + 'void main() {')
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
        int finish = int(detail.x + .5);
        vDetail = detail;
        vBase = finishBase[finish];
        vFinish = finishSurface[finish];
        vGlow = finishGlow[finish];`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', surfaceFragment + 'void main() {')
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        bool emits = vGlow > 0.;
        // The chapter colours are pastel; squaring them keeps their hue under strong light.
        vec3 rich = tint * tint / max(max(tint.r, max(tint.g, tint.b)), .01);
        diffuseColor.rgb = vBase.rgb * mix(vec3(1.), mix(tint, rich, .12), emits ? 0. : vBase.a);
        vec2 gap = vec2(0.);
        vec3 gapNormal = vec3(0.);
        if (!emits && vFinish.z > .9) {
          float px = max(fwidth(vDetail.z), fwidth(vDetail.w));
          float w = max(.0065, px);
          vec2 a = groove(vDetail.z, w), b = groove(vDetail.w, w);
          gap = vec2(max(a.x, b.x) * min(1., .0065 / w * 1.2), 0.);
          vec3 dpx = dFdx(vViewPosition), dpy = dFdy(vViewPosition);
          vec3 n = normalize(vNormal);
          vec3 r1 = cross(dpy, n), r2 = cross(n, dpx);
          float det = dot(dpx, r1);
          vec2 slope = a.y * vec2(dFdx(vDetail.z), dFdy(vDetail.z)) + b.y * vec2(dFdx(vDetail.w), dFdy(vDetail.w));
          gapNormal = sign(det) * (slope.x * r1 + slope.y * r2) / max(abs(det), 1e-9) * min(1., .0065 / w);
          diffuseColor.rgb *= 1. - .74 * gap.x;
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor = mix(vFinish.x, .7, gap.x);',
      )
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;')
      .replace(
        '#include <normal_fragment_maps>',
        'normal = normalize(normal + gapNormal * .85); nonPerturbedNormal = normal;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
        if (emits) {
          float chase = fract(vDetail.z - sweep);
          float run = vDetail.w > .5 ? .42 + 1.9 * pow(chase, 6.) : 1.;
          totalEmissiveRadiance += mix(tint, rich, .5) * vGlow * run;
        } else {
          float facing = saturate(dot(normal, normalize(vViewPosition)));
          totalEmissiveRadiance += tint * vFinish.w * .1 * pow(1. - facing, 3.) * vDetail.y;
        }`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        /* glsl */ `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat *= vFinish.z * (1. - gap.x);
        #endif
        #ifdef USE_IRIDESCENCE
          material.iridescence *= vFinish.w * .28;
        #endif`,
      )
      .replace(
        '#include <aomap_fragment>',
        /* glsl */ `
        float shade = vDetail.y * (1. - .6 * gap.x);
        reflectedLight.indirectDiffuse *= shade;
        reflectedLight.indirectSpecular *= shade * shade;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= shade * shade;
        #endif`,
      )
  }
  return { material, uniforms }
}

// ---- Modelling ----------------------------------------------------------------------------
type V3 = [number, number, number]
// Cross-section of a loft: half width, height, half depth, squareness, x and z offsets.
type Ring = [x: number, y: number, z?: number, n?: number, ox?: number, oz?: number]
type Loop = [number, number, number, number, number, number]
const loop = ([x, y, z = x, n = 2, ox = 0, oz = 0]: Ring): Loop => [x, y, z, n, ox, oz]

// Rounds every inner corner of a profile. Area-weighted normals then keep the flats flat while
// the edges catch the light.
function bevel(rings: Ring[], radius: number, steps = 3): Loop[] {
  const p = rings.map(loop)
  const out: Loop[] = [p[0]]
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]]
    const da = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1e-6,
      dc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-6
    const ka = Math.min(radius / da, 0.48),
      kc = Math.min(radius / dc, 0.48)
    for (let s = 0; s <= steps; s++) {
      const u = s / steps,
        wa = (1 - u) ** 2 * ka,
        wc = u ** 2 * kc
      out.push(b.map((v, j) => v + (a[j] - v) * wa + (c[j] - v) * wc) as Loop)
    }
  }
  out.push(p[p.length - 1])
  return out
}
function spline(rings: Ring[], steps: number): Loop[] {
  const p = rings.map(loop)
  const out: Loop[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const q = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      out.push(
        q[0].map((_, j) => {
          const [a, b, c, d] = q.map((r) => r[j])
          const cubic =
            0.5 *
            (2 * b +
              (c - a) * t +
              (2 * a - 5 * b + 4 * c - d) * t * t +
              (3 * b - a - 3 * c + d) * t ** 3)
          return j < 3 ? cubic : b + (c - b) * t
        }) as Loop,
      )
    }
  }
  out.push(p[p.length - 1])
  return out
}
// Skins superellipse sections, listed bottom to top along Y. Going back down continues the
// surface inside, which is how lips and sockets are made.
function loft(rings: (Ring | Loop)[], segments: number) {
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const sides = segments + 1
  rings.forEach((ring, i) => {
    const [x, y, z, n, ox, oz] = loop(ring as Ring)
    for (let j = 0; j < sides; j++) {
      const a = ((j % segments) / segments) * Math.PI * 2
      const c = Math.cos(a),
        s = Math.sin(a)
      const r = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n)
      position.push(ox + x * r * c, y, oz + z * r * s)
      uv.push(j / segments, i / (rings.length - 1))
      if (i && j) {
        const d = i * sides + j,
          u = d - sides
        index.push(u - 1, d - 1, u, d - 1, d, u)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  relax(g, rings.length, sides)
  return g
}
// Normals that agree across the seam column and at closed poles.
function relax(g: T.BufferGeometry, rows: number, sides: number) {
  g.computeVertexNormals()
  const normal = g.attributes.normal,
    position = g.attributes.position
  const sum = new T.Vector3(),
    v = new T.Vector3()
  for (let i = 0; i < rows; i++) {
    const a = i * sides,
      b = a + sides - 1
    const closed =
      Math.abs(position.getX(a) - position.getX(a + (sides >> 1))) < 1e-5 &&
      Math.abs(position.getZ(a) - position.getZ(a + (sides >> 1))) < 1e-5
    if (closed) {
      sum.set(0, 0, 0)
      for (let j = a; j <= b; j++) sum.add(v.fromBufferAttribute(normal, j))
      sum.normalize()
      for (let j = a; j <= b; j++) normal.setXYZ(j, sum.x, sum.y, sum.z)
    } else {
      sum.fromBufferAttribute(normal, a).add(v.fromBufferAttribute(normal, b)).normalize()
      normal.setXYZ(a, sum.x, sum.y, sum.z)
      normal.setXYZ(b, sum.x, sum.y, sum.z)
    }
  }
}

type Extra = {
  at?: V3
  turn?: V3
  scale?: V3
  ao?: number | ((x: number, y: number, z: number) => number)
  // Signed distances whose zero lines become panel gaps. For lights: [phase, 1 = chasing].
  seam?: (x: number, y: number, z: number, u: number) => [number, number]
}
const euler = new T.Euler(),
  quaternion = new T.Quaternion(),
  matrix = new T.Matrix4(),
  from = new T.Vector3(),
  size = new T.Vector3()

// Collects the parts of one joint and welds them into a single mesh.
class Weld {
  private readonly parts: T.BufferGeometry[] = []
  add(finish: FinishName, g: T.BufferGeometry, { at, turn, scale, ao = 1, seam }: Extra = {}) {
    euler.set(...(turn ?? [0, 0, 0]))
    matrix.compose(
      from.set(...(at ?? [0, 0, 0])),
      quaternion.setFromEuler(euler),
      size.set(...(scale ?? [1, 1, 1])),
    )
    return this.place(finish, g, matrix, ao, seam)
  }
  place(
    finish: FinishName,
    g: T.BufferGeometry,
    m: T.Matrix4,
    ao: Extra['ao'] = 1,
    seam?: Extra['seam'],
  ) {
    g.applyMatrix4(m)
    const position = g.attributes.position,
      uv = g.attributes.uv
    const detail = new Float32Array(position.count * 4)
    const slot = names.indexOf(finish)
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      const [a, b] = seam?.(x, y, z, uv.getX(i)) ?? [9, slot > names.indexOf('print') ? 0 : 9]
      detail.set([slot, typeof ao === 'number' ? ao : ao(x, y, z), a, b], i * 4)
    }
    g.setAttribute('detail', new T.BufferAttribute(detail, 4))
    g.deleteAttribute('uv')
    if (!g.index) g.setIndex([...Array(position.count).keys()])
    this.parts.push(g)
    return this
  }
  // The mesh sits at the centre of its own geometry so the assembly intro can move and scale it.
  into(parent: T.Object3D, material: T.Material, name: string) {
    const g = mergeGeometries(this.parts)
    this.parts.forEach((part) => part.dispose())
    g.computeBoundingBox()
    const middle = g.boundingBox!.getCenter(new T.Vector3())
    g.translate(-middle.x, -middle.y, -middle.z)
    g.computeBoundingSphere()
    const mesh = new T.Mesh(g, material)
    mesh.name = name
    mesh.position.copy(middle)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
}
const smooth = T.MathUtils.smoothstep
const box2 = (x: number, y: number, w: number, h: number, r: number) => {
  const a = Math.abs(x) - w + r,
    b = Math.abs(y) - h + r
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r
}
const QUARTER = Math.PI / 2

export function createRobot(
  kit: Kit,
  emblem: T.Mesh,
  low = innerWidth < 900 ||
    navigator.hardwareConcurrency <= 4 ||
    !kit.renderer.extensions.has('EXT_color_buffer_float'),
): Robot {
  const { scene, group } = kit
  const { material: skin, uniforms } = bodyMaterial(kit, low)
  const fine = low ? 24 : 48,
    mid = low ? 16 : 28,
    tiny = low ? 6 : 10,
    round = low ? 1 : 2,
    curve = low ? 3 : 5

  // ---- Shared shapes --------------------------------------------------------------------
  // Lathe work: `profile` is a flat list of radius, height pairs.
  const turned = (profile: number[], soft = 0.015, segments = mid) => {
    const rings: Ring[] = []
    for (let i = 0; i < profile.length; i += 2) rings.push([profile[i], profile[i + 1]])
    return loft(bevel(rings, soft, round), segments)
  }
  // Flat part with rounded corners: `n` 2 is an ellipse, 4+ a squircle. Thickness along Y.
  const segmentsFor = (w: number) => (w > 0.3 ? fine : mid)
  const plate = (w: number, d: number, h: number, soft: number, n = 4, segments = segmentsFor(w)) =>
    loft(
      bevel(
        [
          [0, -h / 2, 0, n],
          [w, -h / 2, d, n],
          [w, h / 2, d, n],
          [0, h / 2, 0, n],
        ],
        soft,
        segments > tiny ? round : 1,
      ),
      segments,
    )
  const pill = (r: number, h: number, flat = 1, segments = tiny) => {
    const steps = low ? 3 : 5
    const rings: Ring[] = []
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * QUARTER
      rings.push([r * Math.sin(a), -h / 2 + r - r * Math.cos(a), r * flat * Math.sin(a), 2.4])
    }
    for (let i = steps; i >= 0; i--) {
      const a = (i / steps) * QUARTER
      rings.push([r * Math.sin(a), h / 2 - r + r * Math.cos(a), r * flat * Math.sin(a), 2.4])
    }
    return loft(rings, segments)
  }
  const bellows = (
    y0: number,
    y1: number,
    r0: number,
    r1: number,
    ribs: number,
    depth: number,
    flat = 1,
    n = 2,
  ) => {
    const steps = ribs * (low ? 4 : 7)
    const rings: Ring[] = []
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const r = r0 + (r1 - r0) * u - depth * (0.5 + 0.5 * Math.cos(u * ribs * Math.PI * 2)) ** 1.6
      rings.push([r, y0 + (y1 - y0) * u, r * flat, n])
    }
    return loft(rings, mid)
  }
  const ribbed = (y0: number, y1: number, ribs: number) => (_: number, y: number) =>
    0.42 + 0.58 * (0.5 - 0.5 * Math.cos(((y - y0) / (y1 - y0)) * ribs * Math.PI * 2))
  const screw = (weld: Weld, m: T.Matrix4, r: number) => {
    const head = turned(
      [r, -r * 0.4, r * 0.86, r * 0.34, r * 0.5, r * 0.34, r * 0.46, r * 0.1, r * 0.42, -r * 0.35],
      r * 0.12,
      tiny,
    )
    weld.place('steel', head, m)
    weld.place('rubber', turned([r * 0.5, 0, 0, 0.001], 0, 6), m, 0.4)
  }
  // Drops a part onto a finished surface: +Y of the part follows the surface normal.
  const ray = new T.Raycaster(),
    up = new T.Vector3(0, 1, 0)
  function probe(surface: T.BufferGeometry) {
    const target = new T.Mesh(surface, new T.MeshBasicMaterial({ side: T.DoubleSide }))
    return (origin: V3, aim: V3, lift = 0, spin = 0) => {
      ray.set(new T.Vector3(...origin), new T.Vector3(...aim).normalize())
      const hit = ray.intersectObject(target)[0]
      const normal = hit?.face?.normal.clone() ?? up.clone()
      const place = new T.Matrix4().compose(
        hit?.point.addScaledVector(normal, lift) ?? new T.Vector3(...origin),
        new T.Quaternion().setFromUnitVectors(up, normal),
        new T.Vector3(1, 1, 1),
      )
      return place.multiply(new T.Matrix4().makeRotationY(spin))
    }
  }

  const root = group(scene)
  root.name = 'AleamZ Mk II'
  const torso = group(root),
    head = group(torso, 0, 1.02)

  // ---- Head -------------------------------------------------------------------------------
  // Lofted back to front along Z, then bent so the visor wraps round the sides.
  const wrap = (g: T.BufferGeometry) => {
    g.rotateX(QUARTER)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const k = smooth(z, 0, 0.82)
      p.setXYZ(i, x * (1 - 0.035 * y), y, z - k * (0.25 * (x / 1.2) ** 2 + 0.06 * (y / 0.85) ** 2))
    }
    relax(g, p.count / (fine * 2 + 1), fine * 2 + 1)
    return g
  }
  const shape = (rings: (Ring | Loop)[]) => wrap(loft(rings, fine * 2))
  const skull = shape([
    ...spline(
      [
        [0, -0.985, 0, 2.2],
        [0.42, -0.962, 0.33, 2.3],
        [0.86, -0.85, 0.65, 2.5],
        [1.16, -0.6, 0.86, 2.8],
        [1.3, -0.25, 0.955, 3],
        [1.335, 0.1, 0.978, 3.15],
        [1.32, 0.4, 0.965, 3.3],
        [1.275, 0.66, 0.925, 3.45],
        [1.24, 0.775, 0.895, 3.5],
      ],
      curve,
    ),
    ...bevel(
      [
        [1.24, 0.775, 0.895, 3.5],
        [1.212, 0.838, 0.868, 3.5],
        [1.183, 0.812, 0.842, 3.5],
        [1.176, 0.64, 0.835, 3.5],
      ],
      0.03,
      round,
    ).slice(1),
  ])
  const onSkull = probe(skull)
  const skullWeld = new Weld()
  const back = (y: number) => onSkull([0, y, -3], [0, 0, 1])
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const m = onSkull([s * 3, 0.36, -0.5 - i * 0.1], [-s, 0, 0], 0.002, 0)
      skullWeld.place(
        'rubber',
        plate(0.017, 0.085, 0.02, 0.008, 5, tiny),
        m.multiply(new T.Matrix4().makeRotationY(QUARTER)),
        0.6,
      )
    }
    screw(skullWeld, onSkull([s * 0.62, 0.42, -3], [0, 0, 1], 0.004), 0.034)
    screw(skullWeld, onSkull([s * 0.62, -0.44, -3], [0, 0, 1], 0.004), 0.034)
  }
  // Rear service panel: recessed grille and the tail light the chase camera follows.
  skullWeld.place('graphite', plate(0.44, 0.165, 0.05, 0.02, 5), back(0.08))
  for (let i = -3; i <= 3; i++) {
    skullWeld.place(
      'steel',
      plate(0.014, 0.115, 0.05, 0.006, 5, tiny),
      back(0.08).multiply(new T.Matrix4().makeTranslation(i * 0.1, 0.022, 0)),
      0.8,
    )
  }
  skullWeld.place('graphite', plate(0.36, 0.055, 0.045, 0.018, 4), back(-0.3))
  skullWeld.place(
    'tail',
    plate(0.31, 0.022, 0.03, 0.01, 4),
    back(-0.3).multiply(new T.Matrix4().makeTranslation(0, 0.018, 0)),
  )
  skullWeld.add('ceramic', skull, {
    ao: (x, y, z) =>
      (0.72 + 0.28 * smooth(y, -0.95, -0.45)) *
      (z > 0.5 && box2(x, y, 1.2, 0.855, 0.5) < 0 ? 0.35 : 1),
    // Back cap line, and a hatch outlined round the service panel.
    seam: (x, y, z) => [z + 0.36, box2(x, y + 0.07, 0.72, 0.6, 0.24) + Math.max(0, z + 0.3) * 4],
  })
  skullWeld.into(head, skin, 'Helmet')

  const rim = new Weld()
  rim.add(
    'paint',
    shape(
      bevel(
        [
          [1.19, 0.66, 0.848, 3.5],
          [1.19, 0.806, 0.848, 3.5],
          [1.162, 0.806, 0.82, 3.5],
          [1.162, 0.66, 0.82, 3.5],
        ],
        0.01,
        round,
      ),
    ),
    { ao: 0.8 },
  )
  rim.add(
    'rubber',
    shape(
      bevel(
        [
          [1.17, 0.62, 0.828, 3.5],
          [1.17, 0.79, 0.828, 3.5],
          [1.118, 0.768, 0.776, 3.5],
          [1.118, 0.62, 0.776, 3.5],
        ],
        0.016,
        round,
      ),
    ),
    { ao: 0.75 },
  )
  rim.into(head, skin, 'Visor bezel')

  const domes: Ring[] = []
  const domeSteps = low ? 12 : 22
  for (let i = 0; i <= domeSteps; i++) {
    const r = 1 - (i / domeSteps) ** 1.6
    domes.push([1.13 * r, 0.735 + 0.355 * (1 - r ** 2.5) ** 0.72, 0.788 * r, 2 + 1.5 * r * r])
  }
  const visorShape = shape([[1.13, 0.6, 0.788, 3.5], ...domes])
  visorShape.computeBoundingSphere()
  const visor = low
    ? new T.MeshStandardMaterial({ color: '#04070d', roughness: 0.1, metalness: 0.1 })
    : new T.MeshPhysicalMaterial({
        color: '#020409',
        roughness: 0.09,
        metalness: 0,
        ior: 1.52,
        clearcoat: 0.25,
        clearcoatRoughness: 0.02,
        // Cool anti-reflective coating.
        specularIntensity: 0.75,
        specularColor: '#9cccff',
      })
  const pane = kit.part(head, visorShape, visor)
  pane.name = 'Visor'
  pane.castShadow = pane.receiveShadow = true
  const display = createFace(visorShape, low)
  const { face } = display
  head.add(display.mesh)

  // ---- Ears -------------------------------------------------------------------------------
  const fans: T.Group[] = []
  const ears = [-1, 1].map((s) => {
    const ear = group(head, s * 1.2, 0, -0.03)
    const out: V3 = [0, 0, -s * QUARTER]
    const weld = new Weld()
    weld.add('rubber', turned([0.3, 0, 0.55, 0, 0.55, 0.15, 0.3, 0.15], 0.035, fine), {
      turn: out,
      ao: 0.85,
    })
    weld.add(
      'titanium',
      turned([0.3, 0.12, 0.525, 0.12, 0.525, 0.2, 0.5, 0.235, 0.3, 0.235], 0.012, fine),
      { turn: out },
    )
    const notch = Array.from(
      { length: low ? 16 : 32 },
      (_, i) => (i / (low ? 16 : 32)) * Math.PI * 2,
    )
    for (const a of notch) {
      const tooth = plate(0.017, 0.02, 0.075, 0.004, 5, 8)
      tooth.translate(0.526, 0.16, 0).rotateY(a)
      weld.add('steel', tooth, { turn: out })
    }
    weld.add(
      'paint',
      turned(
        [0.39, 0.2, 0.487, 0.2, 0.487, 0.315, 0.462, 0.365, 0.412, 0.365, 0.392, 0.335, 0.392, 0.2],
        0.018,
        fine,
      ),
      { turn: out },
    )
    weld.add('ears', turned([0.337, 0.24, 0.362, 0.24, 0.362, 0.35, 0.337, 0.35], 0.008, fine), {
      turn: out,
      seam: (_x, y, z) => [(Math.atan2(y, z) / Math.PI + 1) % 1, 1],
    })
    weld.add(
      'graphite',
      turned([0.34, 0.3, 0.325, 0.362, 0.3, 0.362, 0.275, 0.24, 0, 0.23], 0.012),
      {
        turn: out,
        ao: (x) => 0.4 + 0.6 * smooth(Math.abs(x), 0.22, 0.34),
      },
    )
    weld.into(ear, skin, 'Ear pod')
    const fan = group(ear, s * 0.24)
    const blades = new Weld()
    for (let i = 0; i < 11; i++) {
      const blade = plate(0.088, 0.034, 0.01, 0.004, 3, 8)
      blade
        .rotateX(0.75)
        .translate(0.172, 0.055, 0)
        .rotateY((i / 11) * Math.PI * 2)
      blades.add('titanium', blade, { turn: out, ao: 0.8 })
    }
    blades.add('ceramic', turned([0.105, 0, 0.1, 0.09, 0.06, 0.135, 0, 0.145], 0.03), { turn: out })
    blades.into(fan, skin, 'Ear turbine')
    fans.push(fan)
    return ear
  })

  // ---- Antenna ----------------------------------------------------------------------------
  const aerial = group(head, 0.73, 0.83, -0.16)
  aerial.rotation.z = -0.32
  const socket = new Weld()
  socket.add('rubber', turned([0.16, 0.02, 0.155, 0.1, 0.1, 0.15, 0.07, 0.2, 0, 0.2], 0.025))
  socket.add('steel', turned([0.05, 0.17, 0.078, 0.175, 0.078, 0.215, 0, 0.22], 0.012, tiny * 2))
  socket.into(aerial, skin, 'Antenna socket')
  const whip: T.Group[] = []
  const LINKS = 5
  for (let i = 0; i < LINKS; i++) {
    const link = group(whip[i - 1] ?? aerial, 0, i ? 0.082 : 0.2, 0)
    const r = 0.05 - i * 0.004
    const weld = new Weld()
    weld.add(
      i % 2 ? 'graphite' : 'steel',
      turned([r * 0.7, 0, r, 0.016, r, 0.052, r * 0.7, 0.068, r * 0.68, 0.09], 0.012, tiny * 2),
    )
    if (i === LINKS - 1) {
      weld.add(
        'paint',
        turned([0.03, 0.07, 0.085, 0.1, 0.108, 0.15, 0.108, 0.168, 0.09, 0.172], 0.016, mid),
      )
      const dome: Ring[] = []
      for (let j = 0; j <= 8; j++) {
        const a = (j / 8) * QUARTER
        dome.push([0.098 * Math.cos(a), 0.168 + 0.1 * Math.sin(a)])
      }
      weld.add('beacon', loft(dome, mid))
    }
    weld.into(link, skin, 'Antenna link')
    whip.push(link)
  }

  // ---- Torso ------------------------------------------------------------------------------
  const trunk = new Weld()
  trunk.add('rubber', bellows(-0.27, 0.16, 0.4, 0.35, 5, 0.035), { ao: ribbed(-0.27, 0.16, 5) })
  trunk.add(
    'steel',
    turned([0.36, -0.25, 0.47, -0.24, 0.47, -0.19, 0.44, -0.165, 0.36, -0.165], 0.014, fine),
  )
  trunk.add(
    'paint',
    turned([0.37, -0.18, 0.435, -0.175, 0.425, -0.115, 0.4, -0.1, 0.36, -0.1], 0.014, fine),
    { ao: 0.85 },
  )
  trunk.add('rubber', bellows(-1.2, -0.86, 0.5, 0.56, 4, 0.03, 0.78, 2.5), {
    ao: ribbed(-1.2, -0.86, 4),
  })
  const chest = loft(
    [
      ...bevel(
        [
          [0.52, -0.9, 0.4, 2.7],
          [0.55, -1.02, 0.43, 2.7],
          [0.592, -1.03, 0.468, 2.7],
          [0.622, -0.965, 0.496, 2.7],
        ],
        0.022,
        round,
      ).slice(0, -1),
      ...spline(
        [
          [0.622, -0.965, 0.496, 2.7],
          [0.672, -0.82, 0.55, 2.8],
          [0.7, -0.66, 0.576, 2.85],
          [0.7, -0.5, 0.568, 2.8],
          [0.66, -0.35, 0.515, 2.65],
          [0.58, -0.245, 0.44, 2.4],
          [0.49, -0.205, 0.405, 2.1],
          [0.44, -0.2, 0.4, 2],
        ],
        curve,
      ),
    ],
    fine,
  )
  const onChest = probe(chest)
  const reactor = { x: 0, y: -0.68 }
  const front: V3 = [QUARTER, 0, 0]
  const ringOf = (profile: number[], soft: number) => turned(profile, soft, fine)
  const core = { at: [reactor.x, reactor.y, 0] as V3, turn: front }
  trunk.add(
    'titanium',
    ringOf([0.392, 0.48, 0.392, 0.572, 0.372, 0.6, 0.345, 0.6, 0.335, 0.57, 0.335, 0.48], 0.01),
    core,
  )
  trunk.add('graphite', ringOf([0.34, 0.575, 0.27, 0.575, 0, 0.575], 0.004), { ...core, ao: 0.6 })
  trunk.add('reactor', ringOf([0.324, 0.56, 0.324, 0.594, 0.294, 0.594, 0.294, 0.56], 0.006), {
    ...core,
    seam: (x, y) => [Math.atan2(y - reactor.y, x) / (Math.PI * 2) + 0.5, 1],
  })
  trunk.add(
    'steel',
    ringOf([0.286, 0.56, 0.286, 0.606, 0.277, 0.612, 0.262, 0.612, 0.262, 0.58], 0.005),
    core,
  )
  trunk.add('gloss', ringOf([0.264, 0.58, 0.264, 0.6, 0, 0.619], 0.004), core)
  // Bolts in the reactor flange, shoulder screws, hazard ticks and a status light.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39
    trunk.add('steel', turned([0.013, 0, 0.013, 0.008, 0, 0.01], 0.003, 6), {
      at: [0.358 * Math.cos(a), reactor.y + 0.358 * Math.sin(a), 0.599],
      turn: front,
    })
  }
  for (const s of [-1, 1]) screw(trunk, onChest([s * 0.47, -0.36, 3], [0, 0, -1], 0.003), 0.026)
  for (let i = 0; i < 4; i++) {
    trunk.place(
      'print',
      plate(0.009, 0.034, 0.006, 0.002, 6, 8),
      onChest([0.42 + i * 0.026, -0.835, 3], [0, 0, -1], 0, -0.45),
    )
  }
  trunk.place(
    'pips',
    plate(0.02, 0.02, 0.018, 0.006, 2, tiny),
    onChest([-0.43, -0.835, 3], [0, 0, -1], 0),
  )
  trunk.place(
    'pips',
    plate(0.013, 0.013, 0.014, 0.004, 2, tiny),
    onChest([-0.485, -0.835, 3], [0, 0, -1], 0),
  )
  for (const s of [-1, 1]) {
    // Shoulder sockets
    trunk.add(
      'titanium',
      turned([0.3, 0.52, 0.285, 0.64, 0.262, 0.67, 0.23, 0.67, 0.2, 0.6], 0.015),
      {
        at: [0, -0.45, 0],
        turn: [0, 0, -s * QUARTER],
      },
    )
  }
  trunk.add('ceramic', chest, {
    ao: (_x, y) => (0.5 + 0.5 * smooth(-y, 0.18, 0.5)) * (0.55 + 0.45 * smooth(y, -1.03, -0.9)),
    seam: (x, y, z) => [
      Math.abs(x) - 0.54 + 0.5 * Math.max(0, y + 0.3) + 3 * Math.max(0, -z),
      y + 0.885 + 0.3 * x * x,
    ],
  })
  for (const s of [-1, 1]) {
    // Hip sockets
    trunk.add(
      'titanium',
      turned([0.15, -0.055, 0.182, -0.05, 0.202, -0.015, 0.19, 0.05, 0.15, 0.06], 0.014),
      {
        at: [s * 0.352, -1.318, 0],
        turn: [0, 0, s * 0.3],
        ao: 0.8,
      },
    )
  }
  const pelvis = loft(
    [
      ...spline(
        [
          [0, -1.375, 0, 2.2],
          [0.24, -1.37, 0.2, 2.3],
          [0.45, -1.332, 0.345, 2.5],
          [0.562, -1.24, 0.43, 2.7],
          [0.572, -1.13, 0.445, 2.7],
        ],
        curve,
      ),
      ...bevel(
        [
          [0.572, -1.13, 0.445, 2.7],
          [0.56, -1.085, 0.436, 2.7],
          [0.51, -1.085, 0.4, 2.7],
          [0.49, -1.15, 0.38, 2.7],
        ],
        0.018,
        round,
      ).slice(1),
    ],
    fine,
  )
  const onPelvis = probe(pelvis)
  trunk.place(
    'graphite',
    plate(0.135, 0.045, 0.03, 0.012, 4),
    onPelvis([0, -1.19, 3], [0, 0, -1], 0),
  )
  for (let i = -1; i <= 1; i++) {
    trunk.place(
      'pips',
      plate(0.02, 0.02, 0.02, 0.006, 2, tiny),
      onPelvis([i * 0.075, -1.19, 3], [0, 0, -1], 0.012),
    )
  }
  trunk.add('ceramic', pelvis, {
    ao: (_x, y) => 0.6 + 0.4 * smooth(y, -1.36, -1.15),
    seam: (x) => [Math.abs(x) - 0.25, 9],
  })
  trunk.into(torso, skin, 'Trunk')
  emblem.position.set(reactor.x, reactor.y, 0.64)
  torso.add(emblem)

  // ---- Backpack ---------------------------------------------------------------------------
  const pack = new Weld()
  const rear: V3 = [-QUARTER, 0, 0]
  pack.add('graphite', plate(0.47, 0.4, 0.34, 0.05, 4.5, fine), {
    at: [0, -0.62, -0.58],
    turn: rear,
  })
  const cover = plate(0.39, 0.33, 0.16, 0.055, 4, fine)
  pack.add('ceramic', cover, {
    at: [0, -0.6, -0.78],
    turn: rear,
    seam: (x, y) => [((x / 0.39) ** 4 + ((y + 0.6) / 0.33) ** 4) ** 0.25 * 0.36 - 0.285, 9],
  })
  for (let i = 0; i < 4; i++) {
    pack.add('rubber', plate(0.16 - i * 0.012, 0.013, 0.02, 0.006, 5, tiny), {
      at: [0, -0.665 - i * 0.045, -0.857],
      turn: rear,
      ao: 0.6,
    })
  }
  pack.add('graphite', plate(0.2, 0.05, 0.03, 0.012, 4), { at: [0, -0.5, -0.855], turn: rear })
  pack.add('tail', plate(0.165, 0.02, 0.03, 0.008, 4), { at: [0, -0.5, -0.866], turn: rear })
  const nozzles = [-1, 1].map((s) => {
    const engine: V3 = [s * 0.6, -0.62, -0.62]
    const lean: V3 = [0, 0, s * 0.1]
    const part = (finish: FinishName, profile: number[], soft = 0.014, extra: Extra = {}) =>
      pack.add(finish, turned(profile, soft), { at: engine, turn: lean, ...extra })
    pack.add('titanium', plate(0.14, 0.1, 0.12, 0.03, 4), {
      at: [s * 0.45, -0.56, -0.6],
      turn: [0, 0, QUARTER],
    })
    part('steel', [0.09, 0.34, 0.13, 0.375, 0.15, 0.36, 0.17, 0.3], 0.01)
    part('graphite', [0.1, 0.33, 0.06, 0.4, 0, 0.42], 0.02)
    part(
      'ceramic',
      [0.15, -0.16, 0.192, -0.15, 0.205, 0.05, 0.19, 0.25, 0.165, 0.325, 0.14, 0.33],
      0.05,
    )
    part('paint', [0.17, -0.215, 0.2, -0.21, 0.2, -0.15, 0.17, -0.145], 0.012)
    part(
      'titanium',
      [0.1, -0.34, 0.182, -0.385, 0.196, -0.385, 0.16, -0.28, 0.175, -0.215, 0.12, -0.2],
      0.01,
    )
    part('burner', [0, -0.3, 0.13, -0.335, 0.16, -0.37, 0.12, -0.3], 0.01)
    const exhaust = group(torso, engine[0] + s * 0.038, engine[1] - 0.38, engine[2])
    exhaust.rotation.z = s * 0.1
    return exhaust
  })
  pack.into(torso, skin, 'Jet pack')

  // ---- Arms -------------------------------------------------------------------------------
  const arms = [-1, 1].map((s): Arm => {
    const shoulder = group(torso, s * 0.78, -0.45)
    const upper = new Weld()
    const joint = pill(0.2, 0.4, 1, mid)
    upper.add('rubber', joint, { ao: 0.7 })
    upper.add('rubber', bellows(-0.4, -0.08, 0.128, 0.165, 4, 0.02), { ao: ribbed(-0.4, -0.08, 4) })
    const cap = loft(
      [
        ...bevel(
          [
            [0.21, 0, 0.225, 2.5],
            [0.225, -0.15, 0.24, 2.5],
            [0.255, -0.17, 0.268, 2.5],
            [0.27, -0.12, 0.285, 2.5],
          ],
          0.016,
          round,
        ).slice(0, -1),
        ...spline(
          [
            [0.27, -0.12, 0.285, 2.5],
            [0.278, 0, 0.292, 2.5],
            [0.25, 0.13, 0.262, 2.4],
            [0.175, 0.225, 0.185, 2.2],
            [0.08, 0.262, 0.085, 2],
            [0, 0.268, 0, 2],
          ],
          curve,
        ),
      ],
      mid,
    )
    const seat: Extra = { at: [s * 0.045, 0.0, 0], turn: [0, 0, s * 0.16] }
    upper.add('ceramic', cap, {
      ...seat,
      ao: (x, y) => 0.65 + 0.35 * smooth(y + s * x * 0.3, -0.14, 0.05),
      seam: (x, y) => [y - s * 0.16 * (x - s * 0.045) + 0.045, 9],
    })
    upper.add(
      'paint',
      loft(
        bevel(
          [
            [0.2, -0.13, 0.215, 2.5],
            [0.236, -0.215, 0.25, 2.5],
            [0.252, -0.21, 0.266, 2.5],
            [0.255, -0.15, 0.27, 2.5],
            [0.2, -0.12, 0.215, 2.5],
          ],
          0.012,
          round,
        ),
        mid,
      ),
      seat,
    )
    upper.add('steel', turned([0.12, -0.4, 0.15, -0.395, 0.15, -0.345, 0.12, -0.335], 0.012), {})
    upper.into(shoulder, skin, 'Upper arm')

    const elbow = group(shoulder, 0, -0.42)
    const lower = new Weld()
    lower.add('graphite', pill(0.135, 0.27, 1, mid), { ao: 0.8 })
    lower.add(
      'steel',
      turned([0, -0.158, 0.062, -0.158, 0.075, -0.145, 0.075, 0.145, 0.062, 0.158, 0, 0.158], 0.01),
      { turn: [0, 0, QUARTER] },
    )
    const gauntlet = loft(
      [
        ...bevel(
          [
            [0.13, -0.34, 0.135, 2.6],
            [0.16, -0.455, 0.17, 2.6],
            [0.2, -0.462, 0.215, 2.6],
            [0.222, -0.42, 0.24, 2.6],
          ],
          0.018,
          round,
        ).slice(0, -1),
        ...spline(
          [
            [0.222, -0.42, 0.24, 2.6],
            [0.226, -0.33, 0.244, 2.6],
            [0.205, -0.2, 0.225, 2.4],
            [0.168, -0.08, 0.182, 2.2],
            [0.146, -0.03, 0.155, 2.1],
          ],
          curve,
        ),
        ...bevel(
          [
            [0.146, -0.03, 0.155],
            [0.13, -0.015, 0.138],
            [0.1, -0.05, 0.11],
          ],
          0.01,
          round,
        ).slice(1),
      ],
      mid,
    )
    const onSleeve = probe(gauntlet)
    lower.add('rubber', plate(0.165, 0.175, 0.05, 0.02, 2.6), { at: [0, -0.4, 0], ao: 0.45 })
    lower.add(
      'paint',
      loft(
        bevel(
          [
            [0.2, -0.402, 0.22, 2.6],
            [0.233, -0.402, 0.251, 2.6],
            [0.236, -0.352, 0.254, 2.6],
            [0.2, -0.348, 0.22, 2.6],
          ],
          0.01,
          round,
        ),
        mid,
      ),
    )
    for (let i = 0; i < 3; i++) {
      lower.place(
        'pips',
        plate(0.011, 0.026, 0.014, 0.005, 4, tiny),
        onSleeve([s * 2, -0.21 - i * 0.04, 0.03], [-s, 0, 0], 0.001, QUARTER),
      )
    }
    lower.add('ceramic', gauntlet, {
      ao: (_x, y) => 0.55 + 0.45 * smooth(-y, 0.0, 0.14),
      seam: (_x, y) => [y + 0.29, 9],
    })
    lower.into(elbow, skin, 'Forearm')

    const wrist = group(elbow, 0, -0.5)
    const palm = new Weld()
    palm.add('rubber', bellows(-0.06, 0.1, 0.115, 0.125, 2, 0.016), { ao: 0.7 })
    palm.add(
      'graphite',
      loft(
        spline(
          [
            [0, -0.262, 0, 2.6],
            [0.12, -0.255, 0.07, 2.7],
            [0.178, -0.215, 0.1, 2.8],
            [0.19, -0.14, 0.112, 2.8],
            [0.165, -0.06, 0.108, 2.6],
            [0.11, -0.02, 0.09, 2.3],
            [0, -0.01, 0, 2],
          ],
          curve - 1,
        ),
        mid,
      ),
    )
    palm.add('ceramic', plate(0.15, 0.085, 0.05, 0.02, 3.4), {
      at: [0, -0.142, 0.1],
      turn: [QUARTER - 0.05, 0, 0],
    })
    palm.add('paint', plate(0.06, 0.014, 0.012, 0.004, 4, tiny), {
      at: [0, -0.142, 0.127],
      turn: [QUARTER - 0.05, 0, 0],
    })
    palm.into(wrist, skin, 'Palm')
    // A finger is two capsules with a dark knuckle between them, relaxed into a slight curl.
    const finger = (
      parent: T.Object3D,
      r: number,
      a: number,
      b: number,
      bend: number,
      fan: number,
    ) => {
      const weld = new Weld()
      const tilt: V3 = [bend * 0.35, 0, fan]
      weld.add('graphite', pill(r * 0.86, r * 1.72))
      weld.add('ceramic', pill(r, a, 1.05).translate(0, -a / 2 - 0.008, 0), { turn: tilt })
      const tip = new T.Vector3(0, -a + r * 0.35, 0).applyEuler(new T.Euler(...tilt))
      weld.add('graphite', pill(r * 0.88, r * 1.76), { at: [tip.x, tip.y, tip.z] })
      weld.add('ceramic', pill(r * 0.96, b, 1.02).translate(0, -b / 2 + r * 0.3, 0), {
        at: [tip.x, tip.y, tip.z],
        turn: [bend * 1.5, 0, fan * 0.6],
      })
      weld.into(parent, skin, 'Finger')
    }
    const digits = [-1, 0, 1].map((j) => {
      const digit = group(wrist, j * 0.128, -0.235 - (j ? 0 : 0.012), 0)
      finger(digit, 0.055, 0.165, j ? 0.15 : 0.168, 0.3, j * 0.1)
      return digit
    })
    const thumb = group(wrist, -s * 0.165, -0.085, -0.02)
    thumb.rotation.z = -s * 0.6
    finger(thumb, 0.058, 0.155, 0.14, 0.2, s * 0.3)
    return { shoulder, elbow, wrist, digits: [...digits, thumb] }
  }) as [Arm, Arm]

  // ---- Legs -------------------------------------------------------------------------------
  const legs = [-1, 1].map((s): Leg => {
    const hip = group(root, s * 0.39, -1.24)
    const thigh = new Weld()
    thigh.add('graphite', pill(0.15, 0.3, 1, mid), { ao: 0.7 })
    thigh.add('rubber', bellows(-0.27, -0.05, 0.168, 0.158, 3, 0.02), {
      ao: ribbed(-0.27, -0.05, 3),
    })
    thigh.into(hip, skin, 'Thigh')

    const knee = group(hip, 0, -0.24)
    const shin = new Weld()
    shin.add('rubber', pill(0.165, 0.33, 1, mid), { ao: 0.7 })
    const greave = loft(
      [
        ...bevel(
          [
            [0.2, -0.2, 0.21, 2.6],
            [0.215, -0.31, 0.225, 2.6],
            [0.252, -0.318, 0.27, 2.6],
            [0.272, -0.27, 0.292, 2.6],
          ],
          0.018,
          round,
        ).slice(0, -1),
        ...spline(
          [
            [0.272, -0.27, 0.292, 2.6],
            [0.27, -0.17, 0.29, 2.6],
            [0.245, -0.06, 0.262, 2.45],
            [0.208, 0.02, 0.215, 2.25],
            [0.184, 0.05, 0.188, 2.1],
          ],
          curve,
        ),
        ...bevel(
          [
            [0.184, 0.05, 0.188],
            [0.166, 0.058, 0.17],
            [0.15, 0.02, 0.15],
          ],
          0.01,
          round,
        ).slice(1),
      ],
      mid,
    )
    const onGreave = probe(greave)
    const cap = onGreave([0, -0.055, 2], [0, 0, -1], 0.006)
    shin.place('steel', plate(0.098, 0.082, 0.03, 0.012, 2.6), cap)
    shin.place('paint', plate(0.074, 0.06, 0.045, 0.016, 2.6), cap)
    shin.add('ceramic', greave, {
      ao: (_x, y) => 0.5 + 0.5 * smooth(-y, -0.05, 0.1),
      seam: (_x, y) => [y + 0.225, 9],
    })
    shin.into(knee, skin, 'Shin')

    const ankle = group(knee, 0, -0.32)
    const boot = new Weld()
    boot.add('rubber', pill(0.17, 0.3, 1, mid), { ao: 0.6 })
    const sole = (rings: Ring[], soft: number) => loft(bevel(rings, soft, round), fine)
    boot.add(
      'rubber',
      sole(
        [
          [0, -0.155, 0, 3, 0, 0.075],
          [0.262, -0.155, 0.352, 3, 0, 0.075],
          [0.292, -0.13, 0.386, 3, 0, 0.075],
          [0.292, -0.095, 0.386, 3, 0, 0.075],
          [0.25, -0.09, 0.34, 3, 0, 0.075],
        ],
        0.014,
      ),
      { ao: 0.9 },
    )
    for (let i = 0; i < 6; i++) {
      const z = -0.2 + i * 0.112
      const span = 0.25 * (1 - Math.abs(z - 0.07) ** 3 * 9)
      boot.add('rubber', plate(span, 0.034, 0.05, 0.01, 6, tiny), { at: [0, -0.157, z], ao: 0.8 })
    }
    boot.add(
      'steel',
      sole(
        [
          [0.25, -0.1, 0.34, 3, 0, 0.075],
          [0.281, -0.1, 0.375, 3, 0, 0.075],
          [0.281, -0.082, 0.375, 3, 0, 0.075],
          [0.25, -0.082, 0.34, 3, 0, 0.075],
        ],
        0.005,
      ),
    )
    const shoe = loft(
      [
        ...bevel(
          [
            [0.25, -0.09, 0.34, 3, 0, 0.075],
            [0.288, -0.084, 0.381, 3, 0, 0.075],
            [0.288, -0.03, 0.378, 2.95, 0, 0.072],
          ],
          0.014,
          round,
        ).slice(0, -1),
        ...spline(
          [
            [0.288, -0.03, 0.378, 2.95, 0, 0.072],
            [0.285, 0.004, 0.366, 2.85, 0, 0.066],
            [0.275, 0.04, 0.334, 2.7, 0, 0.044],
            [0.257, 0.075, 0.286, 2.55, 0, 0.014],
            [0.234, 0.104, 0.245, 2.4, 0, -0.008],
            [0.206, 0.118, 0.212, 2.3, 0, -0.01],
          ],
          curve,
        ),
        [0.16, 0.09, 0.165, 2.2, 0, -0.01] as Ring,
      ],
      fine,
    )
    const onShoe = probe(shoe)
    boot.add('paint', shoe, {
      ao: (_x, y) => 1 - 0.45 * smooth(y, 0.02, 0.11),
      // Toe cap line.
      seam: (_x, y, z) => [z - 0.21 - y * 0.6, 9],
    })
    for (const side of [-1, 1])
      screw(boot, onShoe([side * 2, -0.035, -0.02], [-side, 0, 0], 0.003), 0.026)
    boot.into(ankle, skin, 'Boot')
    return { hip, knee, ankle }
  }) as [Leg, Leg]

  // ---- Life -------------------------------------------------------------------------------
  const glow = uniforms.finishGlow.value
  const set = (name: FinishName, v: number) => (glow[names.indexOf(name)] = v)
  let turn = 0,
    phase = 0.2,
    effort = 0
  function update(t: number, dt: number, energy: number, still: boolean) {
    if (still) {
      turn = 0.2
      phase = 0.2
      effort = energy
    } else {
      effort += (energy - effort) * (1 - Math.exp(-dt * 8))
      turn = (turn + dt * (1.1 + effort * 17)) % (Math.PI * 2)
      phase = (phase + dt * (0.24 + effort * 1.2)) % 1
    }
    const wake = 0.12 + 0.88 * display.power
    const breath = still ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.9)
    const blink = still ? 1 : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.cos(t * 2.6), 4)
    uniforms.sweep.value = phase
    set('reactor', wake * (1.7 + 0.3 * breath + 1.7 * effort))
    set('ears', wake * (1.7 + 0.2 * breath + 1.5 * effort))
    set('beacon', wake * (1.3 + 1.2 * blink + effort))
    set('pips', wake * (1.9 + 0.5 * breath))
    set('tail', wake * (2.1 + 1.8 * effort))
    set('burner', wake * (0.35 + 3.4 * effort))
    fans.forEach((fan, i) => (fan.rotation.x = i ? turn : -turn))
  }
  update(0, 0, 0, true)
  return {
    root,
    torso,
    head,
    aerial,
    whip,
    ears,
    arms,
    legs,
    nozzles,
    face,
    update,
    dispose() {
      visor.dispose()
      skin.dispose()
    },
  }
}
