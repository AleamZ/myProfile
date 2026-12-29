import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { square } from '../studio'
import type { SetFactory } from '../types'
import {
  lineShader,
  merged,
  motes,
  noise,
  output,
  pop,
  rand,
  span,
  tinted,
  trail,
  turned,
} from './orbits'

const TAU = Math.PI * 2
const W = 2.45,
  H = 1.5,
  D = 1.82
const ink = '#3b2415',
  paper = '#f3f1ea',
  black = '#171a22'

const plate = (w: number, h: number, d: number, x: number, y: number, z: number) =>
  new T.BoxGeometry(w, h, d).translate(x, y, z)
const outline = (points: number[][]) => new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
// Printing: thin geometry that sits just proud of the board.
const print = (shape: T.Shape, scale: number, x: number, y: number, z: number) =>
  new T.ShapeGeometry(shape, 10).scale(scale, scale, 1).translate(x, y, z)

// Side view of an airliner seen from above, nose up, about one unit long.
function airliner() {
  const half = [
    [0, 0.5],
    [0.035, 0.46],
    [0.055, 0.38],
    [0.058, 0.17],
    [0.46, -0.09],
    [0.46, -0.165],
    [0.056, -0.06],
    [0.045, -0.31],
    [0.17, -0.41],
    [0.17, -0.47],
    [0, -0.435],
  ]
  return outline([
    ...half,
    ...half
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ])
}
function glassIcon() {
  const s = outline([
    [-0.17, 0.42],
    [0.17, 0.42],
    [0.135, 0.12],
    [0.03, 0.01],
    [0.03, -0.26],
    [0.14, -0.31],
    [0.14, -0.36],
    [-0.14, -0.36],
    [-0.14, -0.31],
    [-0.03, -0.26],
    [-0.03, 0.01],
    [-0.135, 0.12],
  ])
  // The crack
  s.holes.push(
    new T.Path(
      [
        [0.02, 0.4],
        [0.06, 0.29],
        [0.0, 0.24],
        [0.04, 0.13],
        [-0.05, 0.25],
        [0.01, 0.3],
        [-0.02, 0.4],
      ].map(([x, y]) => new T.Vector2(x, y)),
    ),
  )
  return s
}
const upArrow = () =>
  outline([
    [0, 0.4],
    [0.17, 0.14],
    [0.06, 0.14],
    [0.06, -0.24],
    [-0.06, -0.24],
    [-0.06, 0.14],
    [-0.17, 0.14],
  ])
function frameShape(w: number, h: number, t: number) {
  const s = outline([
    [-w, -h],
    [w, -h],
    [w, h],
    [-w, h],
  ])
  s.holes.push(
    new T.Path(
      [
        [-w + t, -h + t],
        [-w + t, h - t],
        [w - t, h - t],
        [w - t, -h + t],
      ].map(([x, y]) => new T.Vector2(x, y)),
    ),
  )
  return s
}

// Uncoated board: fibres, the faint ribs of the fluting underneath and lighter, worn edges.
function kraft(size: T.Vector3) {
  const material = new T.MeshStandardMaterial({ color: '#b97f43', roughness: 0.86 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.halfSize = { value: size }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBoard;varying vec3 vFace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBoard=position;vFace=normal;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
 varying vec3 vBoard,vFace;
 uniform vec3 halfSize;
 ${noise}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 vec3 af=abs(normalize(vFace));
 vec2 bp=af.y>.7?vBoard.xz:af.x>.7?vBoard.zy:vBoard.xy;
 float fibre=noise(bp*vec2(150.,34.))*.5+noise(bp*vec2(26.,9.)+7.)*.5;
 float speck=smoothstep(.83,.95,noise(bp*62.+3.));
 float flute=.5+.5*sin(bp.x*150.);
 float cloud=noise(bp*2.3+11.);
 diffuseColor.rgb*=.86+.17*fibre+.035*flute+.13*(cloud-.5)-.16*speck;
 vec3 gap=halfSize-abs(vBoard);
 float rim=min(min(max(gap.x,gap.y),max(gap.y,gap.z)),max(gap.x,gap.z));
 float worn=(1.-smoothstep(.0,.05,rim))*(.45+.8*noise(bp*21.));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.56,.35),clamp(worn,0.,1.)*.55);`,
      )
  }
  material.customProgramCacheKey = () => 'kraft'
  return material
}

export const parcel: SetFactory = (kit, low) => {
  const { group, map } = kit
  const root = new T.Group()
  root.name = 'GuiLink parcel'
  const board = kraft(new T.Vector3(W / 2, H / 2, D / 2))
  const print_ = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.62,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  const tape = new T.MeshPhysicalMaterial({
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  })
  const carton = group(root)
  carton.name = 'Carton'

  // Body, plus two outer flaps that meet on the centre line and never sit perfectly flat.
  const flapT = 0.026
  const flap = (s: number) =>
    new RoundedBoxGeometry(W - 0.012, flapT, D / 2 - 0.012, 2, 0.011)
      .translate(0, flapT / 2, (-s * D) / 4)
      .rotateX(s * 0.012)
      .translate(0, H / 2 - 0.006, (s * D) / 2 - s * 0.004)
  const boxes = merged(
    [new RoundedBoxGeometry(W, H, D, low ? 2 : 4, 0.045), flap(1), flap(-1)].map((g) => {
      const plain = g.index ? g.toNonIndexed() : g
      plain.deleteAttribute('uv')
      return plain
    }),
  )
  const body = new T.Mesh(boxes, board)
  body.castShadow = body.receiveShadow = true
  carton.add(body)

  // Tape bridges the seam and runs a hand's width down both ends.
  const top = H / 2 + flapT + 0.009,
    bandW = 0.34,
    tail = 0.42
  const strips = [
    new RoundedBoxGeometry(W + 0.022, 0.009, bandW, 2, 0.004).translate(0, top, 0),
    ...[-1, 1].map((s) =>
      new RoundedBoxGeometry(0.009, tail, bandW, 2, 0.004).translate(
        s * (W / 2 + 0.006),
        top - tail / 2,
        0,
      ),
    ),
  ]
  const tapes = new T.Mesh(merged(strips), tape)
  tapes.receiveShadow = true
  carton.add(tapes)

  // Shipping label on the front, slightly crooked, with barcode, routing blocks and a stamp.
  const front = D / 2
  const label: T.BufferGeometry[] = [
    tinted(new RoundedBoxGeometry(0.98, 0.64, 0.008, 2, 0.004), paper),
    tinted(plate(0.98, 0.012, 0.002, 0, 0.115, 0.005), black),
    tinted(plate(0.012, 0.2, 0.002, 0.16, 0.217, 0.005), black),
  ]
  let x = -0.41
  for (let i = 0; x < 0.1; i++) {
    const w = [0.008, 0.008, 0.014, 0.022][Math.floor(rand(i + 5) * 4)]
    label.push(tinted(plate(w, 0.25, 0.002, x + w / 2, -0.075, 0.005), black))
    x += w + [0.008, 0.012, 0.018][Math.floor(rand(i + 40) * 3)]
  }
  for (let i = 0; i < 49; i++) {
    const cx = i % 7,
      cy = Math.floor(i / 7)
    const finder = (cx < 2 || cx > 4) && cy < 2
    if (finder || rand(i + 90) > 0.48)
      label.push(
        tinted(plate(0.031, 0.031, 0.002, 0.2 + cx * 0.033, -0.17 + cy * 0.033, 0.005), black),
      )
  }
  for (const [w, lx, ly, h] of [
    [0.34, -0.25, 0.255, 0.03],
    [0.46, -0.19, 0.2, 0.018],
    [0.4, -0.22, 0.162, 0.018],
    [0.3, -0.27, -0.255, 0.018],
    [0.18, 0.31, -0.255, 0.018],
  ])
    label.push(tinted(plate(w, h, 0.002, lx, ly, 0.005), '#5d6572'))
  label.push(
    tinted(
      print(airliner(), 0.17, 0, 0, 0).rotateZ(-0.8).translate(0.325, 0.217, 0.007),
      '#e2543c',
    ),
  )
  for (const g of label) g.rotateZ(0.022).translate(0.5, 0.14, front + 0.004)

  const icon = (shape: T.Shape, size: number, px: number, py: number) =>
    tinted(print(shape, size, px, py, front + 0.002), ink)
  const marks = [
    ...label,
    icon(glassIcon(), 0.36, -0.87, -0.46),
    icon(frameShape(0.17, 0.19, 0.014), 1, -0.87, -0.455),
    icon(upArrow(), 0.36, -0.545, -0.475),
    icon(upArrow(), 0.36, -0.4, -0.475),
    icon(
      outline([
        [-0.13, 0],
        [0.13, 0],
        [0.13, 0.022],
        [-0.13, 0.022],
      ]),
      1,
      -0.4725,
      -0.6,
    ),
    icon(frameShape(0.17, 0.19, 0.014), 1, -0.4725, -0.455),
  ]
  for (const s of [-1, 1]) {
    const side = (g: T.BufferGeometry) =>
      tinted(g.rotateY((s * Math.PI) / 2).translate(s * (W / 2 + 0.002), 0, 0), ink)
    // Hand hole, then the air-freight mark
    const hole = new T.Shape()
    hole.absarc(-0.15, 0, 0.062, Math.PI / 2, -Math.PI / 2, false)
    hole.absarc(0.15, 0, 0.062, -Math.PI / 2, Math.PI / 2, false)
    marks.push(
      tinted(
        print(hole, 1, 0, 0.12, 0)
          .rotateY((s * Math.PI) / 2)
          .translate(s * (W / 2 + 0.003), 0, 0),
        '#1b0f08',
      ),
      side(
        print(airliner(), 0.42, 0, 0, 0)
          .rotateZ(-0.8 * s)
          .translate(-0.02, -0.33, 0),
      ),
    )
  }
  const printed = new T.Mesh(merged(marks), print_)
  printed.receiveShadow = true
  carton.add(printed)

  // Satellites: small parcels sharing two instanced meshes.
  const minis = low ? 2 : 3
  const smallBoard = kraft(new T.Vector3(0.5, 0.5, 0.5))
  smallBoard.customProgramCacheKey = () => 'kraft'
  const plain = new RoundedBoxGeometry(1, 1, 1, 2, 0.035)
  const small = new T.InstancedMesh(plain, smallBoard, minis)
  const bands = new T.InstancedMesh(
    merged([
      plate(1.012, 1.012, 0.17, 0, 0, 0).toNonIndexed(),
      plate(0.17, 1.014, 1.014, 0, 0, 0).toNonIndexed(),
    ]),
    tape,
    minis,
  )
  const tags = new T.InstancedMesh(
    merged([
      tinted(plate(0.36, 0.26, 0.012, 0.27, 0.27, 0.508), paper),
      tinted(plate(0.2, 0.09, 0.012, 0.24, 0.24, 0.512), black),
      tinted(plate(0.26, 0.022, 0.012, 0.27, 0.345, 0.512), '#5d6572'),
    ]),
    print_,
    minis,
  )
  small.castShadow = small.receiveShadow = true
  const fleet = [small, bands, tags]
  for (const m of fleet) {
    m.frustumCulled = false
    root.add(m)
  }
  const pose = new T.Object3D()

  // Hover pad
  const pad = group(root, 0, -2.36, 0)
  const disc = new T.Mesh(
    new T.CircleGeometry(2.3, 96),
    new T.ShaderMaterial({
      ...lineShader(),
      uniforms: {
        color: { value: new T.Color() },
        clock: { value: 0 },
        power: { value: 1 },
      },
      vertexShader: `
 varying vec2 p;
 void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec2 p;
 uniform vec3 color;
 uniform float clock,power;
 ${square}
 void main(){
 float r=length(p),a=atan(p.y,p.x)/6.2831853+.5;
 float px=length(vec2(length(dFdx(p)),length(dFdy(p))))*.7;
 float line=1.-smoothstep(.009,.009+px,abs(r-1.62));
 float thin=1.-smoothstep(.004,.004+px,abs(r-1.8));
 float d=abs(fract(a*90.)-.5)*6.2831853*r/90.;
 float ticks=(1.-smoothstep(.004,.004+px,d))*step(1.68,r)*step(r,1.74);
 float comet=pow(fract(a*2.-clock*.14),6.);
 // Rings of lift travel outwards under the box.
 float k=fract(clock*.28);
 float wave=exp(-sq((r-.3-k*1.3)*9.))*(1.-k)*.22;
 float pool=exp(-r*r*1.1)*.5;
 float light=line*(.8+1.9*comet)+thin*.28+ticks*.4+wave;
 gl_FragColor=vec4((color*light+color*color*pool)*smoothstep(r,r+.3,power*2.6),1.);${output}
 }`,
    }),
  )
  disc.rotation.x = -Math.PI / 2
  disc.position.y = 0.07
  const emitter = new T.Mesh(
    merged(
      turned(
        [
          [0.9, -0.09],
          [1.7, -0.02],
          [1.76, 0.02],
          [1.74, 0.05],
          [1.5, 0.05],
          [1.48, 0.03],
          [0, 0.03],
        ],
        low ? 48 : 96,
      ).map((g) => tinted(g, '#0c101b')),
    ),
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.1,
      envMapIntensity: 0.18,
    }),
  )
  emitter.receiveShadow = true
  pad.add(emitter, disc)
  const lift = motes(pad, low ? 10 : 26, {
    vertex: `
 float life=fract(seed.x+clock*(.1+.12*seed.y));
 float a=6.2831853*seed.z,r=.5+1.05*sqrt(seed.w);
 center=vec3(r*cos(a),.1+life*.75,r*sin(a));
 size=.008+.012*seed.y;
 glow=sin(3.1416*life)*amount;`,
    fragment: 'light=vec4(color*vGlow*pow(1.-d,1.6)*1.4,1.);',
  })

  // Route: departure and arrival pins with the flight path arching behind the robot.
  const from = new T.Vector3(-2.3, -1.62, 0.35),
    to = new T.Vector3(2.32, -1.3, -0.35)
  const crest = new T.CubicBezierCurve3(
    from,
    new T.Vector3(-2.3, 1.5, -1.9),
    new T.Vector3(2.1, 1.9, -1.9),
    to,
  )
  const course = trail(root, crest.getPoints(low ? 60 : 120), false, {
    width: 0.036,
    length: 0.3,
    base: 0.75,
    gain: 2.4,
    dashes: 46,
  })
  const enamel = new T.MeshStandardMaterial({ roughness: 0.28, metalness: 0.15 })
  const dot = new T.MeshStandardMaterial({ color: '#f5f8ff', roughness: 0.3 })
  const profile: number[][] = [[0.0005, -0.29]]
  for (let i = 0; i <= 14; i++) {
    const a = -0.72 + (i / 14) * (Math.PI / 2 + 0.72)
    profile.push([Math.max(0.0005, 0.13 * Math.cos(a)), 0.13 * Math.sin(a)])
  }
  const drop = new T.LatheGeometry(
    profile.map(([px, py]) => new T.Vector2(px, py)),
    32,
  )
  const pins = [from, to].map((p) => {
    const pin = group(root, p.x, p.y, p.z)
    const head = new T.Mesh(drop, enamel)
    head.castShadow = true
    const eye = new T.Mesh(
      new T.CylinderGeometry(0.052, 0.052, 0.02, 24).rotateX(Math.PI / 2).translate(0, 0, 0.125),
      dot,
    )
    const ripple = new T.Mesh(
      new T.RingGeometry(0.13, 0.142, 40).rotateX(-Math.PI / 2).translate(0, -0.3, 0),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
    pin.add(head, eye, ripple)
    return { pin, ripple, home: p.y + 0.3 }
  })

  const jet = group(root)
  const fuselage: number[][] = [
    [0.0005, 0.5],
    [0.025, 0.485],
    [0.05, 0.44],
    [0.06, 0.36],
    [0.06, -0.2],
    [0.045, -0.36],
    [0.018, -0.5],
    [0.0005, -0.51],
  ]
  const wing = (points: number[][], depth: number) =>
    new T.ExtrudeGeometry(outline(points), {
      depth,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.004,
      bevelSegments: 1,
    })
  const mirror = (points: number[][]) => [
    ...points,
    ...[...points].reverse().map(([px, py]) => [-px, py]),
  ]
  const plane = new T.Mesh(
    merged([
      tinted(
        new T.LatheGeometry(
          [...fuselage].reverse().map(([px, py]) => new T.Vector2(px, py)),
          20,
        ),
        '#eef3fb',
      ),
      tinted(
        wing(
          mirror([
            [0.03, 0.16],
            [0.5, -0.12],
            [0.5, -0.19],
            [0.03, -0.05],
          ]),
          0.008,
        ).translate(0, 0, -0.02),
        '#dbe3f0',
      ),
      tinted(
        wing(
          mirror([
            [0.02, -0.36],
            [0.19, -0.46],
            [0.19, -0.5],
            [0.02, -0.46],
          ]),
          0.006,
        ),
        '#dbe3f0',
      ),
      tinted(
        wing(
          [
            [0.03, -0.32],
            [0.2, -0.46],
            [0.2, -0.52],
            [0.03, -0.49],
          ],
          0.008,
        ).rotateY(-Math.PI / 2),
        '#e2543c',
      ),
      ...[-1, 1].map((s) =>
        tinted(
          new T.CylinderGeometry(0.026, 0.02, 0.13, 14).translate(s * 0.21, 0.05, -0.045),
          '#8b97ab',
        ),
      ),
    ]),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.2 }),
  )
  plane.castShadow = true
  jet.add(plane)
  const beacon = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.6,
    }),
  )
  jet.add(beacon)
  beacon.position.set(0, -0.5, 0)
  beacon.scale.setScalar(0.22)

  const point = new T.Vector3(),
    ahead = new T.Vector3(),
    bank = new T.Vector3(),
    basis = new T.Matrix4()
  return {
    group: root,
    update({ t, still, amount, travel, follow, tint }) {
      root.visible = amount > 0.003
      if (!root.visible) return
      const time = still ? 3 : t
      const land = span(amount, 0.12, 0.72),
        settle = pop((amount - 0.12) / 0.62)
      const float = still ? 0 : 0.028 * Math.sin(time * 1.15)
      // Swings in from behind the pad, over its edge
      carton.position.set(0, -1.23 + float + 0.55 * Math.sin(Math.PI * land), -3.4 * (1 - land))
      carton.rotation.set(
        0.26 + (1 - land) * 0.7,
        0.42 + 0.16 * Math.sin(time * 0.31) + follow * 0.08 - (1 - land) * 1.7,
        0.03 + 0.012 * Math.sin(time * 0.8),
      )
      carton.scale.setScalar(Math.max(0.0001, settle))
      tape.color.copy(tint).multiplyScalar(0.55)
      enamel.color.copy(tint).multiplyScalar(0.72)
      const power = span(amount, 0, 0.5)
      pad.rotation.set(0.1, 0, 0)
      pad.scale.setScalar(Math.max(0.0001, power))
      disc.material.uniforms.color.value.copy(tint)
      disc.material.uniforms.clock.value = time
      disc.material.uniforms.power.value = span(amount, 0.2, 0.75)
      lift.material.uniforms.color.value.copy(tint)
      lift.material.uniforms.clock.value = time
      lift.material.uniforms.amount.value = power

      const at = (time * 0.085 + 0.12) % 1
      const drawn = span(amount, 0.45, 0.95)
      course.material.uniforms.color.value.copy(tint)
      course.material.uniforms.reveal.value = drawn
      course.material.uniforms.head.value = Math.min(at, 0.9999)
      crest.getPoint(Math.max(0, at - 0.01), point)
      crest
        .getPoint(Math.min(1, at + 0.01), ahead)
        .sub(point)
        .normalize()
      bank.set(0, 0.55, 1)
      basis.lookAt(point.set(0, 0, 0), bank, ahead)
      jet.quaternion.setFromRotationMatrix(basis)
      crest.getPoint(at, jet.position)
      const ends = span(at, 0, 0.07) * (1 - span(at, 0.93, 1))
      jet.scale.setScalar(Math.max(0.0001, 0.52 * ends * span(amount, 0.7, 1)))
      beacon.material.color.copy(tint)

      pins.forEach(({ pin, ripple, home }, i) => {
        const k = pop((amount - 0.4 - i * 0.15) / 0.35)
        pin.scale.setScalar(Math.max(0.0001, k))
        pin.position.y = home + (still ? 0 : 0.03 * Math.sin(time * 1.7 + i * 2)) + (1 - k) * 0.6
        const wave = (time * 0.45 + i * 0.5) % 1
        ripple.scale.setScalar(0.5 + 1.5 * wave)
        ripple.material.color.copy(tint)
        ripple.material.opacity = 0.7 * (1 - wave) * k
      })
      for (let i = 0; i < minis; i++) {
        const a = time * 0.16 + (i / minis) * TAU + 0.9 + travel
        const r = 2.18 + (i % 2) * 0.16
        const size = (0.34 - i * 0.06) * Math.max(0.0001, pop((amount - 0.5 - i * 0.1) / 0.3))
        pose.position.set(
          r * Math.cos(a),
          -0.82 - 1.42 * Math.sin(a) + 0.06 * Math.sin(time * 0.9 + i * 2),
          1.35 * Math.sin(a),
        )
        pose.rotation.set(0.35 + 0.2 * Math.sin(time * 0.4 + i), time * 0.24 + i * 1.9, 0.2)
        pose.scale.set(size * (i === 1 ? 1.3 : 1), size * (i === 2 ? 1.25 : 0.86), size)
        pose.updateMatrix()
        small.setMatrixAt(i, pose.matrix)
        bands.setMatrixAt(i, pose.matrix)
        tags.setMatrixAt(i, pose.matrix)
      }
      for (const m of fleet) m.instanceMatrix.needsUpdate = true
    },
  }
}
