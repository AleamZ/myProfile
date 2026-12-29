import * as T from 'three'
import type { Kit } from '../kit'
import type { StageSet } from '../types'
import { lineShader, merged, motes, noise, output, pop, rand, span, tinted } from './orbits'

const TAU = Math.PI * 2

// Leaves the middle of the floor to the lowest fish.
const beds = [
  { x: -2.08, y: -2.78, z: -0.5, scale: 1.14 },
  { x: 2.12, y: -2.84, z: -0.35, scale: 1.05 },
]
function rock(n: number, low: boolean) {
  const g = new T.SphereGeometry(1, low ? 18 : 36, low ? 12 : 24)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    // Rounded masses, then ledges and pits
    const mass =
      0.2 * Math.sin(x * 2.9 + n) * Math.cos(z * 2.4 - n) + 0.13 * Math.sin(y * 4 + x * 3)
    const ledge = 0.045 * Math.sin(y * 17 + Math.sin(x * 5 + n) * 1.4)
    const pits = 0.035 * Math.sin(x * 15 + n) * Math.sin(z * 13) * Math.sin(y * 11 + n)
    const k = 1 + mass + ledge + pits
    p.setXYZ(i, x * k, y * k, z * k)
  }
  g.computeVertexNormals()
  return g
}
// Branching coral: every generation is thinner, shorter and splays outwards.
function branches(n: number, tone: string, tip: string, parts: T.BufferGeometry[], low: boolean) {
  const up = new T.Vector3(0, 1, 0)
  const q = new T.Quaternion()
  const grow = (
    base: T.Vector3,
    dir: T.Vector3,
    length: number,
    r: number,
    level: number,
    id: number,
  ) => {
    const end = base.clone().addScaledVector(dir, length)
    q.setFromUnitVectors(up, dir)
    parts.push(
      tinted(
        new T.CylinderGeometry(r * 0.74, r, length, low ? 5 : 8)
          .translate(0, length / 2, 0)
          .applyQuaternion(q)
          .translate(base.x, base.y, base.z),
        level > 1 ? tip : tone,
      ),
      tinted(
        new T.IcosahedronGeometry(r * (level > 2 ? 1.05 : 0.8), 1).translate(end.x, end.y, end.z),
        level > 1 ? tip : tone,
      ),
    )
    if (level > 2) return
    const forks = level === 0 ? 3 : 2
    for (let i = 0; i < forks; i++) {
      const k = id * 3 + i + n
      const a = (i / forks) * TAU + rand(k) * 2.2
      const splay = 0.42 + 0.3 * rand(k + 5)
      const next = dir
        .clone()
        .add(new T.Vector3(Math.cos(a) * splay, 0.12, Math.sin(a) * splay))
        .normalize()
      grow(end, next, length * (0.7 + 0.18 * rand(k + 9)), r * 0.72, level + 1, id * 3 + i + 1)
    }
  }
  grow(new T.Vector3(0, -0.05, 0), new T.Vector3(0.06, 1, 0.05).normalize(), 0.24, 0.05, 0, 1)
}
function bed(n: number, low: boolean) {
  const parts: T.BufferGeometry[] = []
  const stones: [number, number, number, number, string][] = [
    [0, -0.12, 0, 0.66, '#2f4f5e'],
    [0.52, -0.2, 0.22, 0.42, '#3d5f68'],
    [-0.55, -0.18, 0.14, 0.46, '#284655'],
    [0.16, -0.24, 0.5, 0.34, '#46666b'],
  ]
  stones.forEach(([x, y, z, s, tone], i) =>
    parts.push(
      tinted(
        rock(n * 3 + i, low)
          .scale(s * 1.15, s * 0.74, s)
          .translate(x, y, z),
        tone,
      ),
    ),
  )
  const coral = (
    seed: number,
    tone: string,
    tip: string,
    x: number,
    y: number,
    z: number,
    s: number,
  ) => {
    const own: T.BufferGeometry[] = []
    branches(seed, tone, tip, own, low)
    parts.push(merged(own).scale(s, s, s).translate(x, y, z))
  }
  const side = n ? -1 : 1
  coral(3 + n * 11, '#c74f63', '#ff9d92', 0.2 * side, 0.27, 0.14, 1.35)
  coral(20 + n * 7, '#7a58b8', '#c6a4ff', -0.56 * side, 0.12, 0.2, 1.0)
  coral(41 + n * 5, '#c98a3c', '#ffd98a', 0.62 * side, 0.06, 0.3, 0.72)
  // Table corals and tube sponges
  for (const [x, y, z, r] of [
    [-0.18 * side, 0.36, -0.12, 0.3],
    [-0.36 * side, 0.26, 0.06, 0.21],
    [0.74 * side, 0.14, -0.05, 0.22],
  ])
    parts.push(
      tinted(
        new T.LatheGeometry(
          [
            [0.02, -0.16],
            [0.03, -0.05],
            [r * 0.6, 0.02],
            [r, 0.055],
            [r * 0.98, 0.075],
            [r * 0.5, 0.05],
            [0.001, 0.035],
          ].map(([px, py]) => new T.Vector2(px, py)),
          low ? 12 : 22,
        ).translate(x, y, z),
        '#c97f6a',
      ),
    )
  for (let i = 0; i < 5; i++) {
    const h = 0.2 + 0.24 * rand(i + n * 5),
      r = 0.035 + 0.014 * rand(i + 8)
    parts.push(
      tinted(
        new T.LatheGeometry(
          [
            [r * 0.7, 0],
            [r, h * 0.7],
            [r * 1.12, h],
            [r * 0.8, h * 1.01],
            [r * 0.62, h * 0.7],
            [0.001, h * 0.5],
          ].map(([px, py]) => new T.Vector2(px, py)),
          12,
        )
          .rotateZ((rand(i + 3) - 0.5) * 0.35)
          .translate((0.02 + i * 0.075) * side, 0.02 + 0.03 * (i % 2), 0.62 - 0.05 * (i % 3)),
        i % 2 ? '#5fb8b0' : '#3f9aa0',
      ),
    )
  }
  return merged(parts)
}
// Kelp: long ribbons with ruffled edges, bent on the GPU.
function kelp(low: boolean) {
  const rows = low ? 10 : 22
  const position: number[] = [],
    bend: number[] = [],
    index: number[] = []
  const blades = low ? 4 : 9
  for (let b = 0; b < blades * 2; b++) {
    const right = b >= blades
    const { x, y, z } = beds[right ? 1 : 0]
    const k = b + 3
    const outward = right ? 1 : -1
    const px = x + outward * (0.12 + 0.62 * rand(k)) - outward * 0.1,
      pz = z - 0.42 + 0.35 * rand(k + 9),
      height = 0.95 + 1.35 * rand(k + 19) * (0.55 + 0.45 * Math.min(1, Math.abs(px) - 1.4)),
      width = 0.05 + 0.03 * rand(k + 29),
      turn = rand(k + 39) * 2
    const base = position.length / 3
    for (let i = 0; i <= rows; i++) {
      const u = i / rows
      const w = width * Math.min(1, u * 7 + 0.3) * (1 - u ** 3)
      for (let s = -1; s <= 1; s++) {
        const ruffle = Math.abs(s) * 0.028 * Math.sin(u * 26 + s * 1.4 + b)
        position.push(
          px + s * w * Math.cos(turn + u * 1.2) + ruffle * 0.4,
          y - 0.05 + u * height,
          pz + s * w * Math.sin(turn + u * 1.2) + ruffle,
        )
        bend.push(u, b * 1.37, Math.abs(s))
        if (i && s > -1) {
          const n = base + i * 3 + s + 1
          index.push(n - 4, n - 3, n - 1, n - 3, n, n - 1)
        }
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('bend', new T.Float32BufferAttribute(bend, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function reefDecor(kit: Kit, low: boolean, shoal: T.Group, adopt?: () => void): StageSet {
  const { group } = kit
  const root = new T.Group()
  root.name = 'HOKA reef'
  root.add(shoal)
  const clock = { value: 0 },
    caustic = { value: new T.Color() }

  // Everything solid is lit through moving caustics.
  const wet = (material: T.MeshStandardMaterial, sway: boolean) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { clock, caustic })
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
 ${sway ? 'attribute vec3 bend;varying float vRib;' : ''}
 uniform float clock;
 varying vec3 vSea;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
 ${
   sway
     ? `vRib=bend.z;
 float reach=bend.x*bend.x;
 transformed.x+=reach*(.24*sin(clock*.7+bend.y-bend.x*2.1)+.1*sin(clock*1.3+bend.y*2.-bend.x*4.));
 transformed.z+=reach*.16*cos(clock*.6+bend.y*1.7-bend.x*2.);`
     : ''
 }
 vSea=transformed;`,
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
 varying vec3 vSea;
 ${sway ? 'varying float vRib;' : ''}
 uniform float clock;
 uniform vec3 caustic;
 ${noise}`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 ${
   sway
     ? `diffuseColor.rgb=mix(vec3(.012,.07,.05),vec3(.16,.46,.16),smoothstep(-2.6,-.6,vSea.y));
 diffuseColor.rgb*=mix(1.5,.75,smoothstep(.0,.5,vRib));`
     : `// The base dissolves into the murk instead of ending in a cut
 diffuseColor.a*=smoothstep(-.62,-.12,vSea.y+.16*(noise(vSea.xz*5.)-.5));`
 }`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
 vec2 cp=vSea.xz*3.4+vSea.y*1.3;
 float web=1.-abs(noise(cp+clock*.35)-noise(cp*1.3-clock*.28+9.))*3.2;
 totalEmissiveRadiance+=caustic*diffuseColor.rgb*pow(max(0.,web),5.)*.9;`,
        )
    }
    material.customProgramCacheKey = () => (sway ? 'kelp' : 'coral')
    return material
  }
  const coralMaterial = wet(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      envMapIntensity: 0.5,
      transparent: true,
    }),
    false,
  )
  const clusters = beds.map(({ x, y, z, scale }, i) => {
    const mesh = new T.Mesh(bed(i, low), coralMaterial)
    mesh.castShadow = mesh.receiveShadow = true
    const anchor = group(root, x, y, z)
    anchor.add(mesh)
    mesh.scale.setScalar(scale)
    return anchor
  })
  const weed = new T.Mesh(
    kelp(low),
    wet(
      new T.MeshStandardMaterial({
        color: '#2f8a62',
        roughness: 0.6,
        side: T.DoubleSide,
        emissive: '#0a3a30',
        emissiveIntensity: 0.5,
        envMapIntensity: 0.5,
      }),
      true,
    ),
  )
  weed.frustumCulled = false
  weed.receiveShadow = true
  root.add(weed)

  // Shafts: a single sheet behind the robot, beams fan out from a point above the frame.
  const shafts = new T.Mesh(
    new T.PlaneGeometry(6.6, 6.6),
    new T.ShaderMaterial({
      ...lineShader(),
      uniforms: { color: caustic, clock, amount: { value: 1 } },
      vertexShader: `
 varying vec2 p;
 void main(){p=position.xy/3.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec2 p;
 uniform vec3 color;
 uniform float clock,amount;
 ${noise}
 void main(){
 vec2 o=p-vec2(-.5,2.1);
 float a=o.x/-o.y;
 float beam=noise(vec2(a*9.+clock*.05,clock*.09))*.65+noise(vec2(a*23.-clock*.07,4.))*.35;
 beam=pow(smoothstep(.36,.86,beam),1.5);
 float dust=.75+.4*noise(vec2(a*14.,p.y*2.+clock*.1));
 float fade=smoothstep(-.75,.75,p.y+amount*.35-.35)*(1.-smoothstep(.62,1.,abs(p.x)))*smoothstep(1.,.55,p.y);
 gl_FragColor=vec4(color*beam*dust*fade*.32*amount,1.);${output}
 }`,
    }),
  )
  shafts.position.set(0, 0.1, -2.2)
  root.add(shafts)

  // Bubbles read as thin lenses: bright rim, dark centre, a window highlight and its bounce.
  // Three loose streams rise from the coral, plus strays; none cross the helmet.
  const bubbles = motes(root, low ? 16 : 46, {
    blending: T.NormalBlending,
    vertex: `
 float big=seed.w*seed.w*seed.w;
 float life=fract(seed.x+clock*(.045+.05*(1.-big)+.02*seed.y));
 float lane=floor(seed.z*4.);
 float x0=lane<1.?-2.15:lane<2.?2.2:lane<3.?-1.72:1.78;
 float wob=clock*(1.6+seed.y)+seed.x*30.;
 center=vec3(x0+(seed.y-.5)*.5+.07*sin(wob)+.12*sin(life*7.+seed.z*9.),-2.45+5.1*life,-.5+1.5*fract(seed.z*7.3));
 size=mix(.02,.105,big)*(.7+.5*life);
 glow=smoothstep(0.,.05,life)*(1.-smoothstep(.9,1.,life))*amount;`,
    fragment: `
 float wobble=1.+.045*sin(atan(q.y,q.x)*2.+clock*3.+vSeed.x*20.);
 d*=wobble;
 float px=fwidth(d);
 float inside=1.-smoothstep(.93,.93+px*1.4,d);
 float rim=smoothstep(.55,.9,d);
 float top=smoothstep(-.2,.9,q.y);
 float win=1.-smoothstep(.1,.24,length((q-vec2(-.36,.42))*vec2(1.,1.35)));
 float bounce=smoothstep(.62,.8,d)*(1.-smoothstep(.82,.95,d))*smoothstep(.2,.9,dot(normalize(q+1e-4),vec2(.6,-.8)));
 vec3 c=mix(color*.35,color*.8+.25,rim*(.4+.6*top))+vec3(1.)*win*.9+vec3(.6,.95,1.)*bounce*.7;
 light=vec4(c,inside*vGlow*clamp(.07+rim*.62+win*.9+bounce*.6,0.,1.));`,
  })
  const plankton = motes(root, low ? 24 : 80, {
    vertex: `
 center=vec3((seed.x-.5)*6.2+.18*sin(clock*.21+seed.y*20.),(seed.y-.5)*5.4+.16*sin(clock*.17+seed.x*20.),(seed.z-.62)*3.);
 size=.007+.014*seed.w*seed.w;
 glow=amount*(.35+.65*sq(.5+.5*sin(clock*(.4+seed.z)+seed.w*30.)));`,
    fragment: 'light=vec4(mix(color,vec3(1.),.35)*sq(1.-d)*vGlow*.85,1.);',
  })
  const drifters = [bubbles, plankton]
  return {
    group: root,
    update({ t, still, amount, tint }) {
      root.visible = amount > 0.003
      if (!root.visible) return
      adopt?.()
      const time = still ? 4 : t
      clock.value = time
      caustic.value.copy(tint)
      shafts.material.uniforms.amount.value = span(amount, 0.05, 0.8)
      clusters.forEach((anchor, i) => {
        const k = span(amount, 0.1 + i * 0.12, 0.72 + i * 0.12)
        anchor.position.y = beds[i].y - 1.1 * (1 - k)
        anchor.scale.setScalar(Math.max(0.0001, 0.4 + 0.6 * k) * span(amount, 0.05, 0.25))
      })
      const grown = pop((amount - 0.3) / 0.65)
      weed.visible = grown > 0.02
      weed.position.y = -2.65 * (1 - grown)
      weed.scale.y = Math.max(0.0001, grown)
      const school = span(amount, 0.05, 0.85)
      shoal.userData.school = school
      for (const m of drifters) {
        m.material.uniforms.clock.value = time
        m.material.uniforms.color.value.copy(tint)
        m.material.uniforms.amount.value = span(amount, 0.35, 1)
      }
    },
  }
}
