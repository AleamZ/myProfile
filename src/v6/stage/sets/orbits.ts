import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ease } from '../../../v3/journey'
import { square } from '../studio'
import type { SetFactory } from '../types'

const TAU = Math.PI * 2

// ---- Shared by the decors in this folder --------------------------------------------------
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}
// Part of a build-in: 0 before `from`, 1 after `to`, eased between.
export const span = (x: number, from: number, to: number) => ease((x - from) / (to - from))
// Overshoots a little, for things that pop into place.
export const pop = (x: number) => {
  const k = Math.min(1, Math.max(0, x)) - 1
  return 1 + 2.4 * k * k * k + 1.4 * k * k
}
// Bakes a colour into a geometry so many parts can share one mesh.
export function tinted(geometry: T.BufferGeometry, color: T.ColorRepresentation) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  for (const name of Object.keys(g.attributes))
    if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
  const { r, g: green, b } = new T.Color(color)
  const colors = new Float32Array(g.attributes.position.count * 3)
  for (let i = 0; i < colors.length; i += 3) colors.set([r, green, b], i)
  g.setAttribute('color', new T.BufferAttribute(colors, 3))
  return g
}
export const merged = (parts: T.BufferGeometry[]) => mergeGeometries(parts)!

// Lathe with crisp edges: every segment of the profile is its own facet strip.
export const turned = (profile: number[][], sides: number, start = 0, length = TAU) =>
  profile
    .slice(1)
    .map(
      (p, i) =>
        new T.LatheGeometry(
          [new T.Vector2(profile[i][0], profile[i][1]), new T.Vector2(p[0], p[1])],
          sides,
          start,
          length,
        ),
    )

export const lineShader = (blending: T.Blending = T.AdditiveBlending) => ({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  blending,
})
// Interpolated values can overshoot at MSAA edges; a single NaN would spread through the bloom.
export const output = `
 gl_FragColor=max(gl_FragColor,vec4(0.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>`

// A camera-facing band along a curve. `along` runs 0..1, `side` across.
export function band(points: T.Vector3[], closed: boolean) {
  const n = points.length,
    count = closed ? n + 1 : n
  const position = new Float32Array(count * 6),
    heading = new Float32Array(count * 6),
    lane = new Float32Array(count * 4)
  const index: number[] = []
  const d = new T.Vector3()
  for (let i = 0; i < count; i++) {
    const p = points[i % n]
    const next = closed ? points[(i + 1) % n] : points[Math.min(n - 1, i + 1)]
    const previous = closed ? points[(i + n - 1) % n] : points[Math.max(0, i - 1)]
    d.copy(next).sub(previous).normalize()
    for (let s = 0; s < 2; s++) {
      p.toArray(position, (i * 2 + s) * 3)
      d.toArray(heading, (i * 2 + s) * 3)
      lane.set([i / (count - 1), s * 2 - 1], (i * 2 + s) * 2)
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  g.setAttribute('heading', new T.BufferAttribute(heading, 3))
  g.setAttribute('lane', new T.BufferAttribute(lane, 2))
  g.setIndex(index)
  return g
}
export const circle = (radius: number, segments: number, direction = 1) =>
  Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * TAU * direction
    return new T.Vector3(radius * Math.cos(a), radius * Math.sin(a), 0)
  })

// A hairline that swells into a tapered, glowing trail behind `head` (0..1 along the curve).
export function trailMaterial(options: {
  width: number
  length: number // share of the curve covered by the trail
  base: number // brightness of the bare line
  gain: number // brightness at the head
  dashes?: number
}) {
  return new T.ShaderMaterial({
    ...lineShader(),
    uniforms: {
      color: { value: new T.Color() },
      width: { value: options.width },
      extent: { value: options.length },
      base: { value: options.base },
      gain: { value: options.gain },
      dashes: { value: options.dashes ?? 0 },
      head: { value: 0 },
      reveal: { value: 1 },
    },
    vertexShader: `${square}
 attribute vec3 heading;
 attribute vec2 lane;
 uniform float head,extent,width;
 varying vec2 vLane;
 varying float vTrail,vDepth;
 void main(){
 vLane=lane;
 float behind=fract(head-lane.x);
 vTrail=behind<extent?sq(1.-behind/extent):0.;
 vec4 p=modelViewMatrix*vec4(position,1.);
 vDepth=p.z-modelViewMatrix[3].z;
 vec3 along=normalize((modelViewMatrix*vec4(heading,0.)).xyz);
 vec3 across=cross(along,normalize(p.xyz));
 p.xyz+=across*lane.y*width*mix(.42,1.,vTrail);
 gl_Position=projectionMatrix*p;
 }`,
    fragmentShader: `
 uniform vec3 color;
 uniform float base,gain,reveal,dashes;
 varying vec2 vLane;
 varying float vTrail,vDepth;
 void main(){
 float v=abs(vLane.y);
 float px=fwidth(vLane.y);
 float core=1.-smoothstep(.12,.12+px*1.1,v);
 float halo=pow(max(0.,1.-v),2.5);
 float shown=smoothstep(vLane.x,vLane.x+.07,reveal*1.07);
 float far=mix(.34,1.,smoothstep(-2.6,1.8,vDepth));
 float dash=dashes>0.?smoothstep(.0,.08,.3-abs(fract(vLane.x*dashes)-.5)):1.;
 float light=(core*base*dash+(core*.75+halo*.25)*gain*vTrail)*shown*far;
 vec3 hot=mix(color,vec3(1.),.45*vTrail*vTrail*core);
 gl_FragColor=vec4(hot*light,1.);${output}
 }`,
  })
}
export function trail(
  parent: T.Object3D,
  points: T.Vector3[],
  closed: boolean,
  options: Parameters<typeof trailMaterial>[0],
) {
  const mesh = new T.Mesh(band(points, closed), trailMaterial(options))
  mesh.frustumCulled = false
  parent.add(mesh)
  return mesh
}

// Engraved instrument scale on a flat ring: two rims, ticks and slow glints.
export function dial(
  parent: T.Object3D,
  inner: number,
  outer: number,
  ticks: number,
  major: number,
  gain: number,
) {
  const mesh = new T.Mesh(
    new T.RingGeometry(inner, outer, 160, 1),
    new T.ShaderMaterial({
      ...lineShader(),
      uniforms: {
        color: { value: new T.Color() },
        inner: { value: inner },
        outer: { value: outer },
        ticks: { value: ticks },
        major: { value: major },
        gain: { value: gain },
        glint: { value: 0 },
        reveal: { value: 1 },
      },
      vertexShader: `
 varying vec2 p;
 varying float vDepth;
 void main(){
 p=position.xy;
 vec4 q=modelViewMatrix*vec4(position,1.);
 vDepth=q.z-modelViewMatrix[3].z;
 gl_Position=projectionMatrix*q;
 }`,
      fragmentShader: `
 varying vec2 p;
 varying float vDepth;
 uniform vec3 color;
 uniform float inner,outer,ticks,major,gain,glint,reveal;
 void main(){
 float len=length(p),r=(len-inner)/(outer-inner);
 float a=atan(p.y,p.x)/6.2831853+.5;
 float px=length(vec2(length(dFdx(p)),length(dFdy(p))))*.75;
 float cell=floor(a*ticks);
 float big=step(mod(cell,major),.5);
 float d=abs(fract(a*ticks)-.5)*6.2831853*len/ticks;
 float line=1.-smoothstep(.003+.004*big,.003+.004*big+px,d);
 float tick=line*step(mix(.62,.2,big),r)*step(r,.88);
 float rims=1.-smoothstep(.003,.003+px,min(abs(len-outer+px),abs(len-inner-px)));
 float sweep=pow(.5+.5*cos(6.2831853*(a-glint)),60.)+.6*pow(.5+.5*cos(6.2831853*(a-glint*-.6-.4)),120.);
 float shown=smoothstep(a,a+.05,reveal*1.05);
 float far=mix(.4,1.,smoothstep(-2.6,1.8,vDepth));
 float light=(tick*(.55+.45*big)+rims*.55)*(1.+sweep*3.2)*gain;
 gl_FragColor=vec4(color*light*shown*far,1.);${output}
 }`,
    }),
  )
  parent.add(mesh)
  return mesh
}

export const noise = `
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }`

// Instanced billboards animated on the GPU. `vertex` sets centre, size and glow from `seed`;
// `fragment` sets light (rgb, alpha) from q (-1..1 across the sprite).
export function motes(
  parent: T.Object3D,
  count: number,
  options: {
    vertex: string
    fragment: string
    uniforms?: Record<string, T.IUniform>
    blending?: T.Blending
    seeds?: number[]
  },
) {
  const g = new T.InstancedBufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
  )
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.instanceCount = count
  const seeds = options.seeds ?? Array.from({ length: count * 4 }, (_, i) => rand(i + count))
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const mesh = new T.Mesh(
    g,
    new T.ShaderMaterial({
      ...lineShader(options.blending),
      uniforms: {
        clock: { value: 0 },
        amount: { value: 1 },
        color: { value: new T.Color('#fff') },
        ...options.uniforms,
      },
      vertexShader: `${square}
 attribute vec4 seed;
 uniform float clock,amount;
 varying vec2 q;
 varying float vGlow;
 varying vec4 vSeed;
 void main(){
 q=position.xy;vSeed=seed;
 vec3 center=vec3(0.);float size=.02,glow=1.;
 ${options.vertex}
 vGlow=glow;
 vec4 p=modelViewMatrix*vec4(center,1.);
 p.xy+=position.xy*size*length(modelViewMatrix[0].xyz);
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `${square}
 uniform float clock,amount;
 uniform vec3 color;
 varying vec2 q;
 varying float vGlow;
 varying vec4 vSeed;
 void main(){
 float d=length(q);
 if(d>1.)discard;
 vec4 light=vec4(color,1.);
 ${options.fragment}
 gl_FragColor=light;${output}
 }`,
    }),
  )
  mesh.frustumCulled = false
  parent.add(mesh)
  return mesh
}

// ---- Home ----------------------------------------------------------------------------------
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) =>
  new T.BoxGeometry(w, h, d).translate(x, y, z)
const tube = (a: number, b: number, h: number, sides: number, x = 0, y = 0, z = 0) =>
  new T.CylinderGeometry(a, b, h, sides).translate(x, y, z)
const lathe = (points: number[][], sides: number) =>
  new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    sides,
  )
const white = '#dfe6ef',
  steel = '#8794aa',
  dark = '#1a2338',
  foil = '#d9a24c'

function relay() {
  const parts = [
    tinted(tube(0.105, 0.105, 0.2, 6), foil),
    tinted(tube(0.09, 0.105, 0.025, 6, 0, 0.1125), white),
    tinted(tube(0.105, 0.09, 0.025, 6, 0, -0.1125), white),
    tinted(tube(0.112, 0.112, 0.03, 6), dark),
    // Dish with its feed horn on a tripod.
    tinted(
      lathe(
        [
          [0.012, 0],
          [0.07, 0.014],
          [0.125, 0.045],
          [0.155, 0.085],
          [0.149, 0.088],
          [0.118, 0.052],
          [0.06, 0.022],
          [0.001, 0.012],
        ],
        28,
      ).translate(0, 0.15, 0),
      white,
    ),
    tinted(tube(0.015, 0.022, 0.05, 8, 0, 0.14), steel),
    tinted(tube(0.012, 0.018, 0.035, 8, 0, 0.27), steel),
    tinted(tube(0.004, 0.004, 0.16, 5, 0, -0.2), steel),
  ]
  for (let i = 0; i < 3; i++)
    parts.push(
      tinted(
        tube(0.0035, 0.0035, 0.145, 4)
          .rotateZ(0.68)
          .translate(0.052, 0.222, 0)
          .rotateY((i * TAU) / 3),
        steel,
      ),
    )
  for (const s of [-1, 1]) {
    parts.push(
      tinted(
        tube(0.008, 0.008, 0.1, 6)
          .rotateZ(Math.PI / 2)
          .translate(s * 0.15, 0, 0),
        steel,
      ),
    )
    for (let i = 0; i < 3; i++) {
      const x = s * (0.265 + i * 0.142)
      parts.push(tinted(box(0.136, 0.2, 0.008, x, 0, 0), steel))
      for (let c = 0; c < 6; c++)
        parts.push(
          tinted(
            box(
              0.056,
              0.055,
              0.004,
              x + ((c % 2) - 0.5) * 0.062,
              (Math.floor(c / 2) - 1) * 0.062,
              0.005,
            ),
            '#173b78',
          ),
        )
    }
  }
  return merged(parts)
}
// Ceramic moon: two shells around a lit equator, with recessed ports.
function moon() {
  const shell = (s: number) => {
    const profile: number[][] = [
      [0.205, 0.016],
      [0.222, 0.022],
    ]
    for (let i = 1; i <= 12; i++) {
      const a = 0.1 + (i / 12) * (Math.PI / 2 - 0.1)
      profile.push([Math.max(0.0005, 0.225 * Math.cos(a)), 0.225 * Math.sin(a)])
    }
    const g = lathe(profile, 40)
    if (s < 0) g.rotateX(Math.PI)
    return g
  }
  const parts = [
    tinted(shell(1), white),
    tinted(shell(-1), '#aab6c8'),
    tinted(tube(0.2, 0.2, 0.04, 40), dark),
  ]
  const ports = [
    [0.5, 0.4, 0.05],
    [-0.62, 0.62, 0.036],
    [0.15, -0.7, 0.046],
    [1.6, 0.3, 0.04],
    [2.7, -0.42, 0.055],
    [3.7, 0.5, 0.045],
    [4.6, -0.3, 0.036],
  ]
  for (const [heading, up, r] of ports) {
    const place = (g: T.BufferGeometry) => g.rotateX(-up).rotateY(heading)
    parts.push(tinted(place(new T.TorusGeometry(r, 0.007, 6, 24).translate(0, 0, 0.217)), steel))
    parts.push(
      tinted(
        place(
          tube(r, r, 0.012, 24)
            .rotateX(Math.PI / 2)
            .translate(0, 0, 0.212),
        ),
        dark,
      ),
    )
  }
  parts.push(tinted(tube(0.05, 0.062, 0.03, 20, 0, 0.226), steel))
  return merged(parts)
}
function probe() {
  const parts = [
    tinted(new T.IcosahedronGeometry(0.085, 3), white),
    tinted(new T.TorusGeometry(0.087, 0.008, 6, 32).rotateX(Math.PI / 2), steel),
  ]
  for (let i = 0; i < 4; i++)
    parts.push(
      tinted(
        tube(0.002, 0.005, 0.3, 5)
          .translate(0, 0.21, 0)
          .rotateZ(2.45)
          .rotateY((i * TAU) / 4),
        steel,
      ),
    )
  return merged(parts)
}

export const orbits: SetFactory = (kit, low) => {
  const { group, map } = kit
  const root = new T.Group()
  root.name = 'Home orbits'
  const system = group(root, 0, -0.1, -0.7)
  const hull = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.42 })
  const beacon = new T.MeshBasicMaterial({ toneMapped: false })
  const flare = new T.SpriteMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.5,
  })
  const segments = low ? 96 : 220

  const plate = group(system, 0.34, 0.5, -1.1)
  plate.rotation.set(-0.34, 0.2, 0)
  const scale = dial(plate, 2.5, 2.68, 180, 15, 0.3)

  // [radius, tilt, roll, speed, phase, trail brightness]
  const lanes = [
    [2.86, 0.47, -0.27, 0.052, 0.86, 2.6],
    [2.59, 0, 0, -0.02, 0.5, 1.8],
    [3.12, 0.36, 0.42, 0.041, 0.43, 1.5],
  ].map(([radius, tilt, roll, speed, phase, gain], i) => {
    // The near half dips under the torso, the far half rises behind the helmet. The moon rides
    // on the dial itself.
    const lane = i === 1 ? plate : group(system, 0, -0.12, 0)
    if (i !== 1) lane.rotation.set(tilt - Math.PI / 2, 0, roll, 'ZXY')
    const line = trail(lane, circle(radius, segments, Math.sign(speed)), true, {
      width: 0.034,
      length: 0.42,
      base: [0.26, 0, 0.16][i],
      gain,
    })
    const craft = group(lane)
    const body = group(craft)
    body.rotation.x = Math.PI / 2
    const mesh = new T.Mesh([relay, moon, probe][i](), hull)
    mesh.castShadow = mesh.receiveShadow = true
    body.add(mesh)
    const lamp = new T.Mesh(
      i === 1
        ? new T.TorusGeometry(0.2, 0.011, 6, 48).rotateX(Math.PI / 2)
        : new T.SphereGeometry(i ? 0.014 : 0.017, 10, 8).translate(0, i ? 0.09 : -0.285, 0),
      beacon,
    )
    body.add(lamp)
    if (i !== 1) {
      const halo = new T.Sprite(flare)
      halo.scale.setScalar(0.24)
      halo.position.copy(new T.Vector3(0, i ? 0.09 : -0.285, 0))
      body.add(halo)
    }
    return { lane, line, craft, body, radius, speed, phase, roll }
  })

  // Debris shares the first orbit; two clusters drift at different rates.
  const chip = new T.IcosahedronGeometry(1, 0)
  const stone = new T.MeshStandardMaterial({
    color: '#8fa3b8',
    roughness: 0.62,
    metalness: 0.35,
    flatShading: true,
  })
  const pose = new T.Object3D()
  const belts = [0, 1].map((n) => {
    const count = low ? 26 : 74
    const belt = new T.InstancedMesh(chip, stone, count)
    for (let i = 0; i < count; i++) {
      const k = i + n * 200
      // Clumped: the density follows a wave around the ring.
      const a = TAU * (i / count) + 0.3 * Math.sin((TAU * i * 3) / count) + rand(k) * 0.5
      const r = 2.86 + (n ? 0.17 : -0.17) + (rand(k + 31) - 0.5) * 0.2
      pose.position.set(r * Math.cos(a), r * Math.sin(a), (rand(k + 57) - 0.5) * 0.11)
      pose.rotation.set(rand(k + 3) * 6, rand(k + 5) * 6, 0)
      const size = 0.007 + 0.024 * rand(k + 77) ** 4
      pose.scale.set(size * (0.7 + rand(k + 9)), size, size * 0.8)
      pose.updateMatrix()
      belt.setMatrixAt(i, pose.matrix)
    }
    belt.frustumCulled = false
    lanes[0].lane.add(belt)
    return belt
  })

  return {
    group: root,
    update({ t, still, amount, travel, follow, tint }) {
      root.visible = amount > 0.003
      if (!root.visible) return
      const time = still ? 2 : t
      system.rotation.set(0, follow * 0.09 + travel * 0.5, travel * 0.35)
      const dialled = span(amount, 0.05, 0.8)
      plate.rotation.z = time * 0.012 + (1 - dialled) * -0.7
      scale.material.uniforms.reveal.value = dialled
      scale.material.uniforms.glint.value = time * 0.045
      scale.material.uniforms.color.value.copy(tint)
      beacon.color.copy(tint).multiplyScalar(2.1 + (still ? 0 : 0.7 * Math.sin(time * 2.6)))
      flare.color.copy(tint)
      lanes.forEach(({ line, craft, body, radius, speed, phase }, i) => {
        const begin = 0.1 + i * 0.12
        const { uniforms } = line.material
        const at = phase + time * Math.abs(speed) + (1 - span(amount, begin, 1)) * -0.3
        const angle = TAU * at * Math.sign(speed)
        uniforms.head.value = at - Math.floor(at)
        uniforms.reveal.value = span(amount, begin, begin + 0.55)
        uniforms.color.value.copy(tint)
        craft.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0)
        craft.scale.setScalar(
          Math.max(0.0001, (1.12 + i * 0.09) * pop((amount - begin - 0.3) / 0.42)),
        )
        body.rotation.set(
          (i === 1 ? 0.45 : Math.PI / 2) + 0.24 * Math.sin(time * 0.31 + i),
          i === 0 ? 0.5 : time * 0.22,
          i === 0 ? -0.35 : 0.3,
        )
      })
      belts.forEach((belt, n) => {
        belt.rotation.z = time * (0.021 + n * 0.012) + travel
        belt.scale.setScalar(0.8 + 0.2 * span(amount, 0.2, 0.9))
        belt.count = Math.floor((low ? 26 : 74) * span(amount, 0.25, 0.95))
      })
    },
    dispose() {
      flare.dispose()
    },
  }
}
