import * as T from 'three'
import { gameModels } from '../../../v5/gameModels'
import type { Kit } from '../kit'
import type { StageSet } from '../types'
import { merged, motes, noise, output, pop, rand, span, tinted } from './orbits'
import { reefDecor } from './reef'

const TAU = Math.PI * 2
const deck = 0.15,
  waterY = 0.115
const lake = { x: 0.08, z: 0.91, a: 0.94, b: 1.0 }
const spill = { x: 0.3, width: 0.17 }

// Outline of the plateau. The village sits within 2.1 of the centre.
const rim = (a: number) =>
  2.4 + 0.085 * Math.sin(a * 3 + 0.6) + 0.06 * Math.sin(a * 5 + 2.1) + 0.035 * Math.sin(a * 11)
const inLake = (x: number, z: number) => Math.hypot((x - lake.x) / lake.a, (z - lake.z) / lake.b)
const inChannel = (x: number, z: number) => z > 1.6 && Math.abs(x - spill.x) < spill.width + 0.07
const wobble = (a: number, row: number) =>
  0.5 * Math.sin(a * 4 + row * 1.7) +
  0.32 * Math.sin(a * 7 - row * 2.3) +
  0.3 * Math.sin(a * 13 + row)

type Point = [number, number, number]
// Collects flat triangles, each with its own slightly varied colour.
function facets() {
  const position: number[] = [],
    color: number[] = []
  const c = new T.Color(),
    hsl = { h: 0, s: 0, l: 0 }
  let n = 0
  const tri = (p: Point, q: Point, r: Point, tone: string, vary = 0.03) => {
    c.set(tone).getHSL(hsl)
    n++
    c.setHSL(hsl.h + (rand(n) - 0.5) * vary * 0.35, hsl.s, hsl.l + (rand(n + 0.5) - 0.5) * vary)
    position.push(...p, ...q, ...r)
    for (let i = 0; i < 3; i++) color.push(c.r, c.g, c.b)
  }
  return {
    tri,
    quad(p: Point, q: Point, r: Point, s: Point, tone: string, vary?: number) {
      tri(p, q, r, tone, vary)
      tri(p, r, s, tone, vary)
    },
    build() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
      g.computeVertexNormals()
      return g
    },
  }
}

function ground(low: boolean) {
  const f = facets()
  const rings = low ? 12 : 20,
    sides = low ? 44 : 84
  const at = (i: number, j: number): Point => {
    const a = (j / sides) * TAU
    const u = i / rings
    const shift = i && i < rings ? (rand(i * 97 + (j % sides)) - 0.5) * 0.35 : 0
    const r = rim(a) * (u + (shift * 0.6) / rings)
    const x = r * Math.cos(a + (shift * TAU) / sides),
      z = r * Math.sin(a + (shift * TAU) / sides)
    const l = inLake(x, z)
    let y = deck + 0.012 * (rand(i * 31 + (j % sides)) - 0.5) * (i < rings ? 1 : 0)
    // A low knoll at the back lifts the trees; the basin and its outlet are carved out.
    y += 0.05 * Math.exp(-((x + 0.5) ** 2 + (z + 1.9) ** 2) * 2)
    y -= 0.3 * (1 - span(l, 0.6, 1.02))
    if (inChannel(x, z) && l > 0.9) y = Math.min(y, waterY - 0.05)
    return [x, y, z]
  }
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < sides; j++) {
      const p = at(i, j),
        q = at(i, j + 1),
        r = at(i + 1, j + 1),
        s = at(i + 1, j)
      const x = (p[0] + r[0]) / 2,
        z = (p[2] + r[2]) / 2
      const l = inLake(x, z)
      const patch = Math.sin(x * 2.3 + 1) * Math.cos(z * 2.9) + 0.5 * Math.sin(x * 5 + z * 4)
      const tone =
        l < 0.96
          ? '#4d5a42'
          : l < 1.09
            ? '#a88c56'
            : patch > 0.55
              ? '#6f9433'
              : patch < -0.5
                ? '#3f6b29'
                : '#527f2e'
      if (i === 0) f.tri(p, r, s, tone)
      else f.quad(p, q, r, s, tone, 0.035)
    }

  // The cliff: a grass lip that hangs over the soil, then strata tapering to broken spires.
  // [radius factor, radius offset, height, roughness, colour below]
  const rows: [number, number, number, number, string][] = [
    [1, 0, deck, 0, '#648f33'],
    [1, 0.05, 0.1, 0.01, '#4a772b'],
    [1, 0.055, 0.0, 0.015, '#365e25'],
    [1, -0.035, -0.02, 0.01, '#6d4a30'],
    [1, -0.075, -0.17, 0.03, '#81583a'],
    [1, -0.13, -0.29, 0.03, '#a98a68'],
    [1, -0.05, -0.33, 0.05, '#8b6d55'],
    [0.93, 0, -0.55, 0.09, '#6b5145'],
    [0.95, 0, -0.6, 0.09, '#9a7c62'],
    [0.79, 0, -0.86, 0.13, '#735848'],
    [0.8, 0, -0.91, 0.13, '#5a4742'],
    [0.6, 0, -1.28, 0.17, '#84695a'],
    [0.6, 0, -1.34, 0.17, '#594745'],
    [0.38, 0, -1.85, 0.19, '#4c3d40'],
    [0.17, 0, -2.4, 0.16, '#423640'],
    [0, 0, -2.8, 0, '#423640'],
  ]
  const wall = (i: number, j: number): Point => {
    const [scale, offset, height, rough] = rows[i]
    const a = (j / sides) * TAU
    const k = j % sides
    let r = rim(a) * scale + offset + rough * wobble(a, Math.floor(i / 2) * 1.3)
    let y = height
    if (i === 2) y -= 0.13 * rand(k * 3.7) * (k % 2 ? 1 : 0.35)
    if (i > 6) {
      // Several hanging spires instead of one cone
      const spire =
        Math.max(0, Math.sin(a * 3 + 1.1)) * 0.34 + Math.max(0, Math.sin(a * 2 - 0.7)) * 0.2
      y -= spire * ((i - 6) / 9) * (i === rows.length - 1 ? 0.6 : 1)
      r *= 1 + 0.05 * (rand(k * 5.1 + i) - 0.5)
    }
    const x = r * Math.cos(a),
      z = r * Math.sin(a)
    if (i < 3 && inChannel(x, z)) y = Math.min(y, waterY - 0.05 - i * 0.05)
    return [x + (i > 9 ? (i - 9) * 0.035 : 0), y, z]
  }
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < sides; j++)
      f.quad(
        wall(i, j),
        wall(i, j + 1),
        wall(i + 1, j + 1),
        wall(i + 1, j),
        rows[i][4],
        i < 3 ? 0.05 : 0.045,
      )
  return f.build()
}

const blocked = (x: number, z: number) =>
  inLake(x, z) < 1.12 ||
  inChannel(x, z) ||
  Math.hypot(x + 0.94, z + 0.25) < 0.55 ||
  Math.hypot(x - 0.58, z + 1.12) < 0.58
const path = [
  [-0.62, 0.28],
  [-0.8, 0.46],
  [-1.0, 0.62],
  [-1.13, 0.82],
  [-1.1, 1.02],
  [-0.98, 1.16],
  [1.2, 1.2],
  [1.3, 1.0],
  [1.31, 0.76],
  [1.23, 0.54],
  [1.1, 0.33],
  [0.98, 0.13],
  [0.9, -0.09],
  [0.83, -0.31],
  [0.74, -0.52],
]
function blob(n: number, detail = 0) {
  const g = new T.IcosahedronGeometry(1, detail)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    // Seeded by position, so split vertices move together.
    const k = 0.78 + 0.44 * rand(Math.round((x * 3 + y * 5 + z * 7) * 100) / 100 + n)
    p.setXYZ(i, x * k, y * k, z * k)
  }
  g.computeVertexNormals()
  return g
}
function dressing(low: boolean) {
  const parts: T.BufferGeometry[] = []
  path.forEach(([x, z], i) => {
    const s = 0.075 + 0.035 * rand(i + 4)
    parts.push(
      tinted(
        new T.CylinderGeometry(s, s * 1.1, 0.03, 7)
          .rotateY(i)
          .translate(x + 0.04 * (rand(i) - 0.5), deck + 0.008, z),
        ['#a7a294', '#8f8d86', '#b8ae98'][i % 3],
      ),
    )
  })
  // Boulders hide the seam between water and shore and frame the outlet.
  const shore = low ? 20 : 34
  for (let i = 0; i < shore; i++) {
    const a = (i / shore) * TAU + rand(i) * 0.12
    const x = lake.x + lake.a * 1.03 * Math.cos(a),
      z = lake.z + lake.b * 1.03 * Math.sin(a)
    if (inChannel(x, z) || Math.abs(z - 1.13) < 0.17) continue
    const s = 0.035 + 0.055 * rand(i + 60) ** 2
    parts.push(
      tinted(
        blob(i % 5)
          .scale(s * 1.35, s * 0.8, s)
          .rotateY(i * 2)
          .translate(x, waterY + 0.02, z),
        ['#8d8a86', '#77767a', '#a09a8d'][i % 3],
      ),
    )
  }
  for (const [x, y, z, s] of [
    [spill.x - 0.27, 0.12, 2.08, 0.1],
    [spill.x + 0.27, 0.11, 2.12, 0.11],
    [spill.x - 0.25, 0.1, 2.33, 0.085],
    [spill.x + 0.27, 0.09, 2.36, 0.075],
    [spill.x + 0.02, 0.07, 2.02, 0.045],
  ])
    parts.push(
      tinted(
        blob(s * 90)
          .scale(s, s * 0.9, s)
          .translate(x, y, z),
        '#817d7c',
      ),
    )
  // Lily pads
  for (const [x, z, s] of [
    [-0.42, 0.62, 0.085],
    [-0.28, 0.48, 0.06],
    [0.62, 0.55, 0.075],
    [0.5, 1.6, 0.06],
    [-0.35, 1.55, 0.08],
  ])
    parts.push(
      tinted(
        new T.CylinderGeometry(s, s, 0.008, 12, 1, false, 0.3, 5.7)
          .rotateY(x * 9)
          .translate(x, waterY + 0.012, z),
        '#6fa642',
      ),
    )
  // Roots reach out of the soil and curl down.
  const roots = low ? 6 : 13
  for (let i = 0; i < roots; i++) {
    const a = (i / roots) * TAU + rand(i + 7) * 0.4
    if (Math.abs(a - Math.PI / 2) < 0.22) continue
    const r = rim(a) - 0.09,
      drop = 0.45 + 0.6 * rand(i + 17)
    const curve = new T.CatmullRomCurve3([
      new T.Vector3((r - 0.1) * Math.cos(a), -0.1, (r - 0.1) * Math.sin(a)),
      new T.Vector3((r + 0.07) * Math.cos(a), -0.2, (r + 0.07) * Math.sin(a)),
      new T.Vector3(
        (r + 0.02) * Math.cos(a + 0.05),
        -0.2 - drop * 0.5,
        (r + 0.02) * Math.sin(a + 0.05),
      ),
      new T.Vector3((r - 0.13) * Math.cos(a - 0.03), -0.2 - drop, (r - 0.13) * Math.sin(a - 0.03)),
    ])
    const g = new T.TubeGeometry(curve, 9, 0.02, 5, false)
    const p = g.attributes.position,
      centre = new T.Vector3()
    for (let v = 0; v < p.count; v++) {
      const u = Math.floor(v / 6) / 9
      curve.getPointAt(u, centre)
      const k = 1 - 0.88 * u
      p.setXYZ(
        v,
        centre.x + (p.getX(v) - centre.x) * k,
        centre.y + (p.getY(v) - centre.y) * k,
        centre.z + (p.getZ(v) - centre.z) * k,
      )
    }
    parts.push(tinted(g, i % 2 ? '#5c4030' : '#74553c'))
  }
  return merged(parts)
}

const posts = [
  [-1.33, 0.62, 1.4],
  [1.52, 0.98, -1.5],
  [0.98, -0.42, -2.4],
  [-0.3, -0.62, 2.2],
]
function lanterns() {
  const wood: T.BufferGeometry[] = [],
    lamps: T.BufferGeometry[] = []
  for (const [x, z, heading] of posts) {
    const place = (g: T.BufferGeometry) => g.rotateY(heading).translate(x, deck, z)
    wood.push(
      tinted(place(new T.CylinderGeometry(0.013, 0.019, 0.44, 6).translate(0, 0.22, 0)), '#5b3f2c'),
      tinted(
        place(new T.CylinderGeometry(0.009, 0.009, 0.15, 5).rotateZ(1.45).translate(0.06, 0.41, 0)),
        '#5b3f2c',
      ),
      tinted(place(new T.ConeGeometry(0.055, 0.035, 6).translate(0.12, 0.382, 0)), '#33302f'),
      tinted(
        place(new T.CylinderGeometry(0.034, 0.03, 0.012, 6).translate(0.12, 0.287, 0)),
        '#33302f',
      ),
    )
    lamps.push(
      place(new T.CylinderGeometry(0.034, 0.027, 0.075, 6).translate(0.12, 0.33, 0)).toNonIndexed(),
    )
  }
  return { wood: merged(wood), lamps: merged(lamps) }
}

function cloud(n: number) {
  const parts = Array.from({ length: 6 }, (_, i) => {
    const s = 0.24 * (1 - Math.abs(i - 2.5) * 0.23) * (0.85 + 0.4 * rand(n * 10 + i))
    return new T.IcosahedronGeometry(1, 4)
      .scale(s * 1.25, s, s)
      .translate((i - 2.5) * 0.19, 0.05 * rand(n + i) + s * 0.35, (rand(n * 7 + i) - 0.5) * 0.22)
  })
  const g = merged(parts)
  const p = g.attributes.position
  // Flat undersides
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * 0.25)
  return g
}

const waterUniforms = () => ({
  clock: { value: 0 },
  shown: { value: 1 },
  tint: { value: new T.Color() },
})
const waterShader = (flow: boolean) => ({
  vertexShader: `
 ${flow ? 'attribute vec2 stream;' : ''}
 varying vec3 vPos,vView,vNormalW;
 varying vec2 s;
 void main(){
 vPos=position;
 s=${flow ? 'stream' : 'vec2(0.)'};
 vec4 q=modelViewMatrix*vec4(position,1.);
 vView=-q.xyz;
 vNormalW=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*q;
 }`,
})
function lakeMaterial() {
  return new T.ShaderMaterial({
    uniforms: waterUniforms(),
    transparent: true,
    ...waterShader(false),
    fragmentShader: `
 varying vec3 vPos,vView,vNormalW;
 uniform float clock,shown;
 uniform vec3 tint;
 ${noise}
 float wave(vec2 p){
 return noise(p*5.+clock*vec2(.32,.2))*.55+noise(p*11.-clock*vec2(.24,.41))*.3+noise(p*23.+clock*.6)*.15;
 }
 void main(){
 vec2 p=vPos.xz;
 float l=length((p-vec2(${lake.x},${lake.z}))/vec2(${lake.a},${lake.b}));
 float e=.012,h=wave(p);
 vec3 n=normalize(vec3((h-wave(p+vec2(e,0.)))*1.5,.13,(h-wave(p+vec2(0.,e)))*1.5));
 vec3 up=normalize(vNormalW);
 vec3 v=normalize(vView);
 // Work in a frame where the lake is level: only the angle to its plane matters.
 float facing=clamp(dot(up,v),0.,1.);
 vec3 look=normalize(vec3(0.,facing+.02,sqrt(1.-facing*facing)));
 float fres=.05+.95*pow(1.-clamp(dot(n,look),0.,1.),4.);
 vec3 deep=vec3(.006,.085,.12),shallow=vec3(.035,.36,.34);
 vec3 col=mix(deep,shallow,smoothstep(.35,1.,l)+(h-.5)*.35);
 vec3 r=reflect(-look,n);
 vec3 sky=mix(vec3(.12,.26,.3),vec3(.5,.74,.8),smoothstep(-.1,.9,r.y))+tint*.06;
 col=mix(col,sky,fres*.8);
 float spec=pow(max(0.,dot(r,normalize(vec3(-.32,.62,-.5)))),90.);
 col+=vec3(1.,.95,.8)*min(spec*2.2,1.7);
 float foam=noise(p*17.+clock*vec2(.13,.09));
 float ring=smoothstep(.86,.985,l+foam*.08)+.5*smoothstep(.03,.0,abs(l-.84+.05*sin(clock*.7)-foam*.06))*step(.4,foam);
 float run=smoothstep(.0,.5,p.y-1.55)*smoothstep(.3,.0,abs(p.x-${spill.x}));
 ring+=run*smoothstep(.55,.8,noise(vec2(p.x*24.,p.y*7.-clock*1.7)));
 col=mix(col,vec3(.72,.9,.9),clamp(ring,0.,1.)*.62);
 gl_FragColor=vec4(col,shown);${output}
 }`,
  })
}
// Stream from the lake to the rim, over the lip and down.
function falls(low: boolean) {
  const lip = rim(Math.atan2(2.4, spill.x))
  const line: Point[] = []
  const flat = 7,
    drop = low ? 12 : 22
  for (let i = 0; i <= flat; i++)
    line.push([spill.x, waterY + 0.004 - 0.02 * (i / flat) ** 2, 1.72 + ((lip - 1.72) * i) / flat])
  for (let i = 1; i <= drop; i++) {
    const u = (i / drop) ** 1.2
    line.push([spill.x, waterY - 0.02 - 1.5 * u, lip + 0.17 * Math.sqrt(u)])
  }
  const across = 8
  const position: number[] = [],
    stream: number[] = [],
    index: number[] = []
  line.forEach(([x, y, z], i) => {
    const fallen = Math.max(0, i - flat) / drop
    const w = spill.width * (1.1 - 0.12 * Math.min(1, i / flat) + 0.32 * fallen)
    for (let j = 0; j <= across; j++) {
      const k = (j / across) * 2 - 1
      position.push(x + k * w, y, z + 0.05 * (1 - k * k) * Math.min(1, fallen * 5))
      stream.push(k, i < flat ? (i / flat - 1) * 0.35 : fallen)
      if (i && j) {
        const n = i * (across + 1) + j
        index.push(n - across - 2, n - 1, n - across - 1, n - across - 1, n - 1, n)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('stream', new T.Float32BufferAttribute(stream, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: waterUniforms(),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      ...waterShader(true),
      fragmentShader: `
 varying vec2 s;
 uniform float clock,shown;
 uniform vec3 tint;
 ${noise}
 void main(){
 float fall=max(0.,s.y);
 // Water accelerates, so the streaks stretch on the way down.
 float v=sqrt(fall+.06)*3.4-clock*1.55;
 float strands=noise(vec2(s.x*7.+sin(fall*5.)*.4,v*1.5))*.6+noise(vec2(s.x*17.,v*2.6))*.4;
 float white=smoothstep(.42,.78,strands+.22*smoothstep(.0,.1,fall)*(1.-smoothstep(.1,.28,fall))+fall*.12);
 vec3 col=mix(vec3(.05,.36,.4)+tint*.03,vec3(.86,.97,.97),white);
 float edge=1.-smoothstep(.72,1.,abs(s.x)+.22*(noise(vec2(s.x*3.,v*1.2))-.5));
 float gone=1.-smoothstep(.5,1.,fall+.25*(1.-strands));
 float begin=smoothstep(-.35,-.2,s.y);
 float opening=smoothstep(fall,fall+.15,shown*1.2);
 gl_FragColor=vec4(col*.92,edge*gone*begin*mix(.62,.95,white)*opening);${output}
 }`,
    }),
  )
}

export function islandAndReef(
  kit: Kit,
  low: boolean,
  admit: (...copies: T.Object3D[]) => void = () => {},
) {
  const { group, map } = kit
  const root = new T.Group()
  root.name = 'Hamlet island'
  const isle = group(root, 0, -1.32, 0)
  const land = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    envMapIntensity: 0.55,
  })
  const earth = new T.Mesh(ground(low), land)
  earth.castShadow = earth.receiveShadow = true
  const props = new T.Mesh(dressing(low), land)
  props.castShadow = props.receiveShadow = true
  isle.add(earth, props)

  const pool = new T.Mesh(
    new T.CircleGeometry(1.02, 64).rotateX(-Math.PI / 2).scale(lake.a, 1, lake.b),
    lakeMaterial(),
  )
  pool.geometry.translate(lake.x, waterY, lake.z)
  isle.add(pool)
  const cascade = falls(low)
  isle.add(cascade)

  // Grass blades lean with a travelling breeze.
  const breeze = { value: 0 }
  const blade = facets()
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7,
      x = 0.022 * Math.cos(a),
      z = 0.022 * Math.sin(a),
      lean = 0.045
    const base: Point = [x, 0, z],
      wide: Point = [x + 0.013 * Math.sin(a), 0, z - 0.013 * Math.cos(a)],
      top: Point = [x + lean * Math.cos(a), 0.085 + 0.03 * (i % 2), z + lean * Math.sin(a)]
    blade.tri(base, wide, top, i % 2 ? '#7da53c' : '#4f7f2d')
  }
  const lawn = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    side: T.DoubleSide,
    envMapIntensity: 0.5,
  })
  lawn.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = breeze
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float breeze;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 float gust=sin(breeze*1.7+instanceMatrix[3].x*2.4+instanceMatrix[3].z*1.3);
 transformed.x+=(.35+.3*gust)*transformed.y*transformed.y*4.;`,
      )
      // Light both faces of the tufts like the ground they stand on.
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
 normal=normalize(vNormal);nonPerturbedNormal=normal;`,
    )
  }
  const pose = new T.Object3D()
  const tuftCount = low ? 110 : 420
  const tufts = new T.InstancedMesh(blade.build(), lawn, tuftCount)
  const petals = low ? 14 : 46
  const flowers = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.021, 0),
    new T.MeshStandardMaterial({ roughness: 0.7 }),
    petals,
  )
  const hue = new T.Color()
  for (let i = 0, k = 0; i < tuftCount + petals; k++) {
    const a = rand(k * 1.3) * TAU,
      r = Math.sqrt(rand(k * 2.7 + 9)) * (rim(a) - 0.03)
    const x = r * Math.cos(a),
      z = r * Math.sin(a)
    if (blocked(x, z)) continue
    pose.position.set(x, deck - 0.004, z)
    pose.rotation.set(0, rand(k) * TAU, 0)
    pose.scale.setScalar(0.65 + 0.85 * rand(k + 0.4))
    if (i < tuftCount) {
      pose.updateMatrix()
      tufts.setMatrixAt(i, pose.matrix)
    } else {
      pose.position.y += 0.05
      pose.updateMatrix()
      flowers.setMatrixAt(i - tuftCount, pose.matrix)
      flowers.setColorAt(
        i - tuftCount,
        hue.set(['#fff4d8', '#ffc84d', '#f58fa8', '#d8b4ff'][i % 4]),
      )
    }
    i++
  }
  tufts.receiveShadow = true
  isle.add(tufts, flowers)

  const lamps = lanterns()
  const woodwork = new T.Mesh(lamps.wood, land)
  woodwork.castShadow = true
  const flame = new T.MeshBasicMaterial({ toneMapped: false })
  isle.add(woodwork, new T.Mesh(lamps.lamps, flame))
  const halo = new T.SpriteMaterial({
    map,
    color: '#ffab4a',
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const [x, z, heading] of posts) {
    const s = new T.Sprite(halo)
    s.position.set(x + 0.12 * Math.cos(heading), deck + 0.33, z - 0.12 * Math.sin(heading))
    s.scale.setScalar(0.62)
    isle.add(s)
  }

  const village = group(isle)
  const smoke = motes(isle, low ? 10 : 22, {
    blending: T.NormalBlending,
    vertex: `
 float house=step(.5,seed.x);
 float life=fract(seed.y+clock*.11);
 center=mix(vec3(-.9,1.42,-.48),vec3(.68,1.57,-1.55),house);
 center+=vec3(.3*life*life+.05*sin(clock*.8+seed.z*9.+life*6.),.85*life,.04*sin(clock+seed.w*9.));
 size=mix(.035,.17,life)*(.8+.4*seed.w);
 glow=smoothstep(0.,.12,life)*(1.-life)*amount;`,
    fragment: `float soft=pow(1.-d,1.4);
 light=vec4(mix(vec3(.62,.68,.72),vec3(.8,.84,.88),q.y*.5+.5),soft*vGlow*.42);`,
  })
  const mist = motes(isle, low ? 14 : 34, {
    blending: T.NormalBlending,
    vertex: `
 float life=fract(seed.x+clock*(.1+.08*seed.y));
 float side=seed.z*2.-1.;
 center=vec3(${spill.x}+side*(.16+.4*life),-.95-.5*seed.w+.12*life,2.62+.25*(seed.y-.5));
 size=mix(.16,.5,life);
 glow=sin(3.1416*life)*amount;`,
    fragment: 'light=vec4(vec3(.6,.78,.8)+color*.05,pow(1.-d*d,3.)*vGlow*.055);',
  })
  const fireflies = motes(isle, low ? 12 : 34, {
    vertex: `
 float a=seed.x*6.2831853+clock*(.05+.09*seed.y);
 float r=.5+1.75*sqrt(seed.z);
 center=vec3(r*cos(a)+.12*sin(clock*.9+seed.w*20.),.28+.75*seed.w+.1*sin(clock*1.2+seed.x*30.),r*sin(a)+.1*cos(clock*.7+seed.y*20.));
 size=.026+.014*seed.y;
 float blink=.5+.5*sin(clock*(1.1+seed.y)+seed.z*40.);
 glow=amount*blink*blink;`,
    fragment: `float core=1.-smoothstep(.12,.3,d);
 light=vec4(mix(color,vec3(1.,.93,.55),.5)*(core*2.4+pow(1.-d,3.)*.7)*vGlow,1.);`,
  })

  const drifters = [smoke, mist, fireflies]

  // Islets
  const islets = low ? 5 : 9
  const stone = facets()
  const chunk = blob(3).attributes.position
  for (let i = 0; i < chunk.count; i += 3) {
    const v = [0, 1, 2].map((k): Point => [
      chunk.getX(i + k),
      chunk.getY(i + k) * (chunk.getY(i + k) > 0 ? 0.55 : 1.2),
      chunk.getZ(i + k),
    ])
    const y = (v[0][1] + v[1][1] + v[2][1]) / 3
    stone.tri(v[0], v[1], v[2], y > 0.22 ? '#6d9c38' : y > -0.25 ? '#8a6c54' : '#5c4a48', 0.05)
  }
  const rubble = new T.InstancedMesh(stone.build(), land, islets)
  rubble.castShadow = rubble.receiveShadow = true
  rubble.frustumCulled = false
  isle.add(rubble)

  const vapour = new T.MeshStandardMaterial({
    color: '#eef5f7',
    roughness: 1,
    emissive: '#8fb4c4',
    emissiveIntensity: 0.12,
    transparent: true,
    opacity: 0.94,
  })
  const clouds = [0, 1, 2].map((i) => {
    const mesh = new T.Mesh(cloud(i), vapour)
    root.add(mesh)
    return { mesh, y: [-0.05, -1.75, 0.55][i], size: [0.95, 1.15, 0.7][i] }
  })
  // The robot watches the village from this one.
  const seat = new T.Mesh(cloud(4), vapour)
  seat.receiveShadow = true
  root.add(seat)

  // Leaves: a creased diamond that swings like a pendulum while it sinks.
  const leafShape = facets()
  leafShape.quad([0, 0, 0.5], [0.24, 0.07, 0.05], [0, 0, 0], [-0.24, 0.07, 0.05], '#ffffff', 0)
  leafShape.quad([0.24, 0.07, 0.05], [0, 0, -0.5], [-0.24, 0.07, 0.05], [0, 0, 0], '#ffffff', 0)
  const leafCount = low ? 9 : 24
  const leaves = new T.InstancedMesh(
    leafShape.build(),
    new T.MeshStandardMaterial({ roughness: 0.75, side: T.DoubleSide, vertexColors: true }),
    leafCount,
  )
  leaves.frustumCulled = false
  for (let i = 0; i < leafCount; i++)
    leaves.setColorAt(i, hue.set(['#e8962c', '#7fae3b', '#d9642e', '#f0bd47'][i % 4]))
  root.add(leaves)

  // One loader serves both chapters: it needs the pair of groups and the scroll position.
  const shoal = new T.Group()
  let games: ReturnType<typeof gameModels> | undefined,
    revision = 0,
    released = 0
  const models = () =>
    (games ??= gameModels(village, shoal, (...copies) => {
      // Shadows are part of what has to be prepared, so they are switched on first.
      for (const model of copies)
        if (model.parent === village)
          model.traverse((o) => {
            if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true
          })
      admit(...copies)
    }))
  const homes: { prop: T.Object3D; scale: number }[] = []
  function adopt() {
    if (!games || games.version === revision) return
    revision = games.version
    homes.length = 0
    for (const prop of village.children)
      homes.push({ prop, scale: (prop.userData.scale ??= prop.scale.x) as number })
  }
  function release() {
    if (!games) return
    released += games.version
    games.dispose()
    games = undefined
    revision = 0
    homes.length = 0
  }

  const island: StageSet = {
    group: root,
    get version() {
      return released + (games?.version ?? 0)
    },
    update({ t, still, amount, travel, depth, follow, tint }) {
      root.visible = amount > 0.003
      if (!root.visible) return
      const time = still ? 5.2 : t
      const rise = span(amount, 0, 0.7)
      isle.position.y = -1.32 - 1.5 * (1 - rise) + (still ? 0 : 0.03 * Math.sin(time * 0.7))
      isle.rotation.set(
        0.38 + 0.25 * (1 - rise),
        -0.2 + 0.2 * Math.sin(time * 0.33) + 0.24 * (depth - 0.5) + follow * 0.06 + travel * 1.6,
        0.01,
      )
      isle.scale.setScalar(Math.max(0.0001, span(amount, 0, 0.55)))
      adopt()
      homes.forEach(({ prop, scale }, i) => {
        const k = pop((amount - 0.45 - 0.22 * rand(i + 2)) / 0.3)
        prop.scale.set(scale * (1.3 - 0.3 * k), scale, scale * (1.3 - 0.3 * k))
        prop.scale.multiplyScalar(Math.max(0.0001, k))
      })
      const wet = span(amount, 0.5, 1)
      pool.material.uniforms.clock.value = cascade.material.uniforms.clock.value = time
      pool.material.uniforms.tint.value.copy(tint)
      cascade.material.uniforms.tint.value.copy(tint)
      cascade.material.uniforms.shown.value = wet
      breeze.value = time
      for (const m of drifters) {
        m.material.uniforms.clock.value = time
        m.material.uniforms.color.value.copy(tint)
        m.material.uniforms.amount.value = wet
      }
      const flicker = still ? 1 : 1 + 0.07 * Math.sin(time * 9.1) * Math.sin(time * 5.3)
      flame.color.setRGB(3.1, 1.55, 0.5).multiplyScalar(flicker * wet)
      halo.opacity = 0.42 * flicker * wet

      for (let i = 0; i < islets; i++) {
        const a = (i / islets) * TAU + 0.5 + rand(i) * 0.5 + time * 0.012
        const far = 1 - span(amount, 0.2 + 0.05 * i, 0.75 + 0.02 * i)
        const r = 2.1 + 0.75 * rand(i + 20) + far * 2.4
        const s = 0.07 + 0.13 * rand(i + 40) ** 1.6
        pose.position.set(
          r * Math.cos(a),
          -0.62 - 0.85 * rand(i + 60) + 0.05 * Math.sin(time * 0.8 + i * 2.2) - far,
          r * Math.sin(a) * 0.8,
        )
        pose.rotation.set(0.12 * Math.sin(time * 0.5 + i), time * 0.07 + i * 2 + far * 4, 0.1)
        pose.scale.set(s, s * (0.9 + 0.5 * rand(i + 80)), s)
        pose.updateMatrix()
        rubble.setMatrixAt(i, pose.matrix)
      }
      rubble.instanceMatrix.needsUpdate = true

      clouds.forEach(({ mesh, y, size }, i) => {
        const a = time * (0.045 + i * 0.012) + i * 2.35 + 0.35
        const shown = span(amount, 0.35 + i * 0.12, 0.8 + i * 0.1)
        mesh.position.set(
          2.35 * Math.cos(a) * (2 - shown),
          y + 0.05 * Math.sin(time * 0.6 + i),
          1.7 * Math.sin(a) - 0.35,
        )
        mesh.scale.setScalar(Math.max(0.0001, size * shown))
      })

      const perch = span(amount, 0.3, 0.9)
      seat.position.set(0, -0.4 + 0.035 * Math.sin(time * 1.1) - 0.9 * (1 - perch), 0.06)
      seat.rotation.y = 0.12 * Math.sin(time * 0.4)
      seat.scale.setScalar(Math.max(0.0001, 1.15 * perch))

      for (let i = 0; i < leafCount; i++) {
        const life = (rand(i + 11) + time * (0.055 + 0.035 * rand(i + 31))) % 1
        const swing = time * (1.5 + 0.7 * rand(i)) + i * 2.4
        const a = rand(i + 71) * TAU + life * 1.1
        const r = 1.35 + 1.25 * rand(i + 51)
        const drift = 0.26 * Math.sin(swing)
        pose.position.set(
          r * Math.cos(a) + drift * Math.cos(a + 1.2),
          0.95 - 3.4 * life + 0.05 * Math.cos(swing * 2),
          r * Math.sin(a) * 0.75 - 0.2,
        )
        // Banks into each swing and rolls over slowly
        pose.rotation.set(0.75 * Math.cos(swing), a + time * 0.4, 0.95 * Math.sin(swing + 0.5))
        const fade = Math.min(1, life * 9, (1 - life) * 7) * span(amount, 0.4, 0.95)
        pose.scale.setScalar(Math.max(0.0001, 0.115 * (0.75 + 0.5 * rand(i + 91)) * fade))
        pose.updateMatrix()
        leaves.setMatrixAt(i, pose.matrix)
      }
      leaves.instanceMatrix.needsUpdate = true
    },
    dispose: release,
  }
  const reef = reefDecor(kit, low, shoal, adopt)
  return {
    island,
    reef,
    // Call every frame with the page position: loads ahead of the two chapters, moves the fish
    // and frees everything once they are well behind.
    track(t: number, step: number, follow: number) {
      // Phones get the memory back, but only well past the place where loading starts: moving to
      // and fro around one point must not repeat the work. Elsewhere everything stays.
      if (step > 7 && low) release()
      else if (step > 0.7 && step < 4.3) models()
      games?.update(t, step, follow)
      // The school arrives from both sides of the frame.
      const school = (shoal.userData.school ?? 1) as number
      for (const fish of shoal.children) {
        const size = (fish.userData.size ??= fish.scale.x) as number
        const away = 1 - school
        fish.position.x += (fish.position.x < 0 ? -2.6 : 2.6) * away * (0.6 + 0.8 * size)
        fish.position.z -= 1.8 * away
        fish.scale.setScalar(size * Math.max(0.0001, Math.min(1, school * 2.5)))
      }
    },
    // Starts both downloads without waiting for the scroll position.
    preload() {
      models().update(0, 2.5, 0)
    },
    dispose: release,
  }
}
