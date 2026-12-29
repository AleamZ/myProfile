import * as T from 'three'
import type { Kit } from '../kit'
import { square } from '../studio'
import type { SetFactory } from '../types'
import {
  band,
  lineShader,
  merged,
  motes,
  noise,
  output,
  pop,
  span,
  tinted,
  trailMaterial,
  turned,
} from './orbits'

const TAU = Math.PI * 2
const deckY = -1.87,
  letterZ = 1.06

// Profiles below run from the centre outwards and down; the lathe wants them the other way.
const down = (profile: number[][], ...rest: [number, number?, number?]) =>
  turned([...profile].reverse(), ...rest)

function deckLights() {
  return new T.ShaderMaterial({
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
 float ring(float r,float at,float half_,float px){
 return 1.-smoothstep(half_,half_+px,abs(r-at));
 }
 void main(){
 float r=length(p),a=atan(p.y,p.x)/6.2831853+.5;
 float px=length(vec2(length(dFdx(p)),length(dFdy(p))))*.7;
 float on=smoothstep(r,r+.25,power*2.1);
 float led=ring(r,1.33,.017,px)*1.9;
 // Two comets chase each other around the second ring.
 float comet=pow(fract(a*2.-clock*.32),3.);
 float cell=smoothstep(.0,.04,.4-abs(fract(a*72.)-.5));
 led+=ring(r,1.13,.026,px)*cell*(.16+2.1*comet);
 led+=ring(r,.62,.008,px)*.9;
 float tick=1.-smoothstep(.004,.004+px,abs(fract(a*48.)-.5)*6.2831853*r/48.);
 led+=tick*step(.66,r)*step(r,.72)*.6;
 // Chevrons point the way in.
 float sector=(fract(a*4.+.5)-.5)*1.5707963;
 float along=r*cos(sector),side=abs(r*sin(sector));
 for(int i=0;i<3;i++){
 float k=.78+float(i)*.085;
 float lit=.35+1.3*pow(.5+.5*cos(6.2831853*(clock*.7+float(i)*.22)),4.);
 led+=(1.-smoothstep(.013,.013+px,abs(along-k-side*.6)))*step(side,.085)*lit;
 }
 float pool=exp(-r*r*1.4)*.03+exp(-abs(r-1.33)*13.)*.13+exp(-abs(r-1.13)*16.)*.07;
 gl_FragColor=vec4(color*(led+pool)*on,1.);${output}
 }`,
  })
}
const W = 0.725,
  H = 0.44,
  foldY = -0.07,
  tipY = -0.42
// Holographic glass drawn from distance fields: soft body, crisp seams, a halo around them.
// Alpha blended, so it reads the same over the dark visor and the white shell.
const hologram = (shape: string, uniforms: Record<string, T.IUniform> = {}) =>
  new T.ShaderMaterial({
    ...lineShader(T.NormalBlending),
    uniforms: {
      color: { value: new T.Color() },
      clock: { value: 0 },
      warm: { value: 0 },
      gain: { value: 1 },
      ...uniforms,
    },
    vertexShader: `
 varying vec2 p;
 void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec2 p;
 uniform vec3 color;
 uniform float clock,warm,gain;
 ${square}
 float segment(vec2 q,vec2 a,vec2 b){
 vec2 d=b-a;
 return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));
 }
 void main(){
 float px=fwidth(p.x)+fwidth(p.y);
 vec2 m=vec2(sqrt(p.x*p.x+.0016)-.02,p.y);
 float body=0.,seam=0.,halo=0.;
 ${shape}
 float sheen=sq(max(0.,1.-abs(fract(p.x*.42+p.y*.3-clock*.09)-.5)*7.))*step(.001,body);
 body*=.94+.06*sin(p.y*150.-clock*3.);
 float a=min(.92,body+sheen*.07+seam*.85+halo*.2);
 vec3 light=color*(body*.72+halo*.22)+mix(color,vec3(1.),.4)*(seam*1.28+sheen*.1);
 light+=color*warm*.16*exp(-sq((p.y-${H.toFixed(2)})*7.))*step(.001,body);
 gl_FragColor=vec4(light/max(a,.002),a*gain);${output}
 }`,
  })
const pocketShape = `
 vec2 q=abs(p)-vec2(${W}-.05,${H}-.05);
 float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-.05;
 float inside=1.-smoothstep(-px,0.,edge);
 float fold=segment(m,vec2(0.,${foldY}),vec2(${W}-.015,${H}-.02));
 float below=smoothstep(-.01,.01,mix(${foldY},${H},m.x/${W})-p.y);
 float reach=1.-smoothstep(.16,.42,distance(m,vec2(${W},-${H})));
 float corner=segment(m,vec2(${W}-.02,-${H}+.02),vec2(.36,-.17));
 body=inside*(.07+.2*exp(edge*11.)+.07*below+.05*below*exp(-fold*14.));
 seam=(1.-smoothstep(.0045,.0045+px,abs(edge)));
 seam=max(seam,inside*(1.-smoothstep(.0035,.0035+px,fold))*.85);
 seam=max(seam,inside*(1.-smoothstep(.002,.002+px,corner))*reach*.6);
 halo=exp(-abs(edge)*42.)+.5*inside*exp(-fold*40.);`
const flapShape = `
 float half_=${W}-.03;
 float slope=segment(m,vec2(0.,${tipY}),vec2(half_,0.));
 float line=mix(${tipY},0.,m.x/half_);
 float inside=smoothstep(line-px,line+px,p.y)*(1.-step(0.,p.y));
 body=inside*(.13+.24*exp(-slope*11.));
 seam=(1.-smoothstep(.0045,.0045+px,slope));
 halo=exp(-slope*42.);
 // Seal: a ring around a small cut gem, straddling the tip.
 vec2 c=p-vec2(0.,${tipY}+.05);
 float ring=abs(length(c)-.062);
 float gem=abs(c.x)+abs(c.y);
 float disc=1.-smoothstep(.062,.062+px,length(c));
 body=mix(body,.5,disc);
 seam=mix(seam,0.,disc);
 seam=max(seam,1.-smoothstep(.006,.006+px,ring));
 seam=max(seam,(1.-smoothstep(.028,.028+px,gem))*(.55+.45*step(0.,c.x)));
 halo=max(halo,exp(-ring*40.));`

export const dock: SetFactory = (kit, low) => {
  const { group, map } = kit
  const root = new T.Group()
  root.name = 'Contact dock'
  const sides = low ? 56 : 120
  const pad = group(root, 0, deckY, 0)
  const metal = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.66,
    metalness: 0.25,
    envMapIntensity: 0.28,
  })
  const ceramic = new T.MeshStandardMaterial({ color: '#dfe5ee', roughness: 0.26, metalness: 0.22 })
  const graphite = '#121a28',
    panel = '#182130',
    deep = '#070b13'
  const strip = (color: string, profile: number[][]) =>
    down(profile, sides).map((g) => tinted(g, color))
  const parts = [
    ...strip(panel, [
      [0, 0],
      [0.56, 0],
      [0.57, -0.012],
      [0.6, -0.012],
      [0.61, 0],
      [1.08, 0],
      [1.09, -0.02],
      [1.17, -0.02],
      [1.18, 0],
      [1.29, 0],
    ]),
    ...strip(deep, [
      [1.29, 0],
      [1.3, -0.03],
      [1.36, -0.03],
      [1.37, 0],
      [1.4, 0],
      [1.42, -0.05],
      [1.86, -0.05],
      [1.86, -0.2],
      [1.79, -0.2],
      [1.79, -0.27],
    ]),
    ...strip(graphite, [
      [1.79, -0.27],
      [1.87, -0.27],
      [1.89, -0.29],
      [1.89, -0.32],
      [1.8, -0.36],
      [1.2, -0.47],
      [1.14, -0.52],
      [0.8, -0.56],
      [0.78, -0.62],
      [0.52, -0.66],
      [0, -0.6],
    ]),
  ]
  // Radial seams, so the deck reads as plates.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU
    parts.push(
      tinted(
        new T.BoxGeometry(0.012, 0.004, 0.4).translate(0, 0.0005, 0.86).rotateY(a + TAU / 48),
        deep,
      ),
    )
  }
  const base = new T.Mesh(merged(parts), metal)
  base.receiveShadow = true
  pad.add(base)
  const plates = 8
  const rim = new T.Mesh(
    merged(
      Array.from({ length: plates }, (_, i) => {
        const gap = 0.02
        return down(
          [
            [1.44, -0.05],
            [1.45, 0.012],
            [1.47, 0.022],
            [1.6, 0.022],
            [1.605, 0.012],
            [1.615, 0.012],
            [1.62, 0.022],
            [1.83, 0.022],
            [1.9, -0.02],
            [1.92, -0.05],
            [1.92, -0.165],
            [1.9, -0.185],
            [1.84, -0.19],
          ],
          low ? 8 : 16,
          (i / plates) * TAU + gap,
          TAU / plates - gap * 2,
        )
      }).flat(),
    ),
    ceramic,
  )
  rim.castShadow = rim.receiveShadow = true
  pad.add(rim)
  const deck = new T.Mesh(new T.CircleGeometry(1.42, 96), deckLights())
  deck.rotation.x = -Math.PI / 2
  deck.position.y = 0.006
  pad.add(deck)
  // Lit band under the ceramic rim: cells with a wave running around.
  const band_ = new T.Mesh(
    new T.CylinderGeometry(1.8, 1.8, 0.07, sides, 1, true).translate(0, -0.235, 0),
    new T.ShaderMaterial({
      uniforms: { color: { value: new T.Color() }, clock: { value: 0 }, power: { value: 1 } },
      vertexShader: `
 varying vec2 q;
 void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec2 q;
 uniform vec3 color;
 uniform float clock,power;
 void main(){
 float x=abs(fract(q.x*64.)-.5),y=abs(q.y-.5);
 float px=fwidth(q.x*64.);
 float cell=(1.-smoothstep(.36,.36+px,x))*(1.-smoothstep(.3,.42,y));
 float wave=pow(fract(q.x*3.-clock*.21),4.);
 gl_FragColor=vec4(color*(.03+cell*(.3+1.9*wave)*power),1.);${output}
 }`,
    }),
  )
  pad.add(band_)
  const beaconColor = new T.Color()
  const beacons = new T.InstancedMesh(
    new T.SphereGeometry(0.026, 10, 6, 0, TAU, 0, Math.PI / 2),
    new T.MeshBasicMaterial({ toneMapped: false }),
    16,
  )
  const place = new T.Matrix4()
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU
    beacons.setMatrixAt(i, place.makeTranslation(1.74 * Math.cos(a), 0.02, 1.74 * Math.sin(a)))
    beacons.setColorAt(i, beaconColor)
  }
  pad.add(beacons)
  const lift = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.42,
    }),
  )
  lift.position.set(0, -0.72, 0)
  lift.scale.set(3.4, 0.9, 1)
  pad.add(lift)

  // Projector: a small turret at the front of the deck.
  const turret = group(pad, 0, 0, letterZ)
  const housing = new T.Mesh(
    merged([
      ...down(
        [
          [0.19, 0],
          [0.18, 0.03],
          [0.14, 0.05],
          [0.13, 0.085],
          [0.1, 0.09],
          [0.085, 0.07],
          [0, 0.065],
        ],
        32,
      ).map((g) => tinted(g, graphite)),
      ...down(
        [
          [0.15, 0.047],
          [0.148, 0.064],
          [0.133, 0.068],
        ],
        32,
      ).map((g) => tinted(g, '#dfe5ee')),
    ]),
    metal,
  )
  housing.castShadow = true
  turret.add(housing)
  const lens = new T.Mesh(
    new T.CircleGeometry(0.08, 24).rotateX(-Math.PI / 2).translate(0, 0.078, 0),
    new T.MeshBasicMaterial({ toneMapped: false }),
  )
  turret.add(lens)

  const beamTop = 0.92
  const cone = new T.CylinderGeometry(1, 1, 1, 40, 14, true).translate(0, 0.5, 0)
  const at = cone.attributes.position as T.BufferAttribute
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i)
    at.setXYZ(
      i,
      at.getX(i) * (0.07 + 0.66 * y),
      0.075 + y * beamTop,
      at.getZ(i) * (0.07 + 0.03 * y),
    )
  }
  cone.computeVertexNormals()
  const beam = new T.Mesh(
    cone,
    new T.ShaderMaterial({
      ...lineShader(),
      uniforms: { color: { value: new T.Color() }, clock: { value: 0 }, power: { value: 1 } },
      vertexShader: `
 varying vec2 q;
 varying float across;
 void main(){
 q=uv;across=position.x/(.07+.66*uv.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
      fragmentShader: `
 varying vec2 q;
 varying float across;
 uniform vec3 color;
 uniform float clock,power;
 ${noise}
 void main(){
 float x=abs(across);
 float rays=.5+.8*noise(vec2(across*7.,clock*.25));
 float edge=.1+.4*smoothstep(.8,.99,x)*(1.-smoothstep(.99,1.,x));
 float rise=.75+.25*sin(q.y*46.-clock*5.);
 float fade=mix(1.,.24,pow(max(0.,q.y),.6))*(1.-smoothstep(.8,1.,q.y));
 float open=smoothstep(q.y,q.y+.1,power*1.1);
 gl_FragColor=vec4(color*(edge+.17*rays)*rise*fade*open,1.);${output}
 }`,
    }),
  )
  turret.add(beam)

  const letter = group(root, 0, -0.6, letterZ)
  letter.name = 'Letter'
  root.userData.letter = letter
  // Margins leave room for the halo.
  const face = new T.PlaneGeometry(W * 2 + 0.3, H * 2 + 0.3)
  const pocket = new T.Mesh(face, hologram(pocketShape))
  pocket.position.z = 0.03
  // Faint enough for the robot's emblem and hands to read through it.
  pocket.material.uniforms.gain.value = 0.55
  const back = new T.Mesh(face, hologram(pocketShape))
  back.position.z = -0.05
  back.material.uniforms.gain.value = 0.3
  const sheet = new T.Mesh(
    new T.PlaneGeometry(1.24, 0.72),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  )
  sheet.position.z = -0.01
  // The flap hangs from the top edge and folds towards the viewer.
  const flap = group(letter, 0, H - 0.005, 0.036)
  const lid = new T.Mesh(
    new T.PlaneGeometry(W * 2 + 0.2, 0.72).translate(0, tipY / 2, 0),
    hologram(flapShape),
  )
  flap.add(lid)
  letter.add(back, sheet, pocket)
  const sheets = [back, pocket, lid]
  ;[back, sheet, pocket, lid].forEach((mesh, i) => (mesh.renderOrder = i + 1))
  const breath = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.4,
    }),
  )
  breath.position.set(0, 0.34, -0.02)
  letter.add(breath)
  const dust = motes(root, low ? 12 : 34, {
    vertex: `
 float life=fract(seed.x+clock*(.09+.1*seed.y));
 float w=mix(.05,.8,min(1.,life*1.5));
 center=vec3((seed.z*2.-1.)*w+.03*sin(clock+seed.w*9.),mix(-1.75,.35,life),1.06+(seed.w-.5)*.2);
 size=.009+.011*seed.w;
 glow=sin(3.1416*life)*amount;`,
    fragment: 'light=vec4(color*vGlow*pow(1.-d,1.6)*1.5,1.);',
  })

  return {
    group: root,
    update({ t, still, amount, travel, follow, tint, direct }) {
      root.visible = amount > 0.003
      if (!root.visible) return
      const time = still ? 4.2 : t
      const rise = span(amount, 0, 0.55),
        power = span(amount, 0.3, 0.8),
        projected = span(amount, 0.45, 0.82),
        open = span(amount, 0.78, 1)
      pad.position.y = deckY - (1 - rise) * 1.1
      pad.rotation.set(0.1, follow * 0.12 + travel * 0.9, 0)
      pad.scale.setScalar(Math.max(0.0001, 0.55 + 0.45 * rise) * span(amount, 0, 0.12))
      deck.material.uniforms.color.value.copy(tint)
      deck.material.uniforms.clock.value = time
      deck.material.uniforms.power.value = power
      band_.material.uniforms.color.value.copy(tint)
      band_.material.uniforms.clock.value = time
      band_.material.uniforms.power.value = power
      for (let i = 0; i < 16; i++) {
        const wave = ((i / 16) * 2 - time * 0.5) % 1
        beacons.setColorAt(
          i,
          beaconColor
            .copy(tint)
            .multiplyScalar((0.55 + 2.2 * (wave < 0 ? wave + 1 : wave) ** 5) * power),
        )
      }
      beacons.instanceColor!.needsUpdate = true
      lift.material.color.copy(tint)
      lift.material.opacity = 0.34 * power
      lens.material.color.copy(tint).multiplyScalar(0.4 + 2 * projected)
      beam.material.uniforms.color.value.copy(tint).multiplyScalar(direct ? 0.4 : 1)
      beam.material.uniforms.clock.value = time
      beam.material.uniforms.power.value = projected
      beam.visible = projected > 0.002
      const bob = still ? 0 : 0.022 * Math.sin(time * 1.3)
      const shown = pop((amount - 0.5) / 0.34)
      letter.position.y = -1.62 + 0.92 * projected + bob
      letter.scale.set(
        Math.max(0.0001, 0.12 + 0.88 * shown),
        Math.max(0.0001, shown),
        Math.max(0.0001, shown),
      )
      // Small enough to stay below the chin once the flap is open.
      letter.scale.multiplyScalar(0.78)
      letter.rotation.set(-0.05, follow * 0.1 + 0.05 * Math.sin(time * 0.6), 0)
      flap.rotation.x = -2.42 * open
      sheet.position.y = 0.13 * open
      sheet.material.color.copy(tint).lerp(white, 0.6).multiplyScalar(0.8)
      sheet.material.opacity = 0.02 + 0.07 * open
      for (const { material: m } of sheets) {
        m.uniforms.color.value.copy(tint)
        m.uniforms.clock.value = time
        m.uniforms.warm.value = open
      }
      breath.material.color.copy(tint)
      breath.material.opacity = 0.34 * open * (1 + (still ? 0 : 0.18 * Math.sin(time * 1.9)))
      breath.scale.set(1.9, 0.62, 1)
      dust.material.uniforms.color.value.copy(tint)
      dust.material.uniforms.clock.value = time
      dust.material.uniforms.amount.value = projected
    },
  }
}
const white = new T.Color('#fff')

// ---- Paper plane ---------------------------------------------------------------------------
const flightTime = 1.3
function foldedPaper() {
  const v: number[] = []
  const tri = (...p: number[][]) => p.forEach((q) => v.push(...q))
  for (const s of [-1, 1]) {
    const nose = [0, 0.015, 0.74],
      crease = [s * 0.055, 0.045, -0.56],
      keel = [0, -0.2, -0.46],
      tip = [s * 0.44, 0.075, -0.6],
      winglet = [s * 0.53, 0.2, -0.56],
      lead = [s * 0.165, 0.04, 0.24]
    tri(nose, crease, keel)
    tri(nose, lead, crease)
    tri(lead, tip, crease)
    tri(lead, winglet, tip)
    // Second layer of the folded wing sits just above the first.
    const up = (p: number[], y: number) => [p[0], p[1] + y, p[2]]
    tri(up(nose, 0.004), [s * 0.2, 0.082, -0.6], up(crease, 0.012))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return g
}
export function paperPlane(kit: Kit): {
  group: T.Group
  update(flight: number, origin: T.Vector3, width: number): void
} {
  const root = new T.Group()
  root.name = 'Paper plane'
  root.visible = false
  const craft = kit.group(root)
  const paper = new T.Mesh(
    foldedPaper(),
    new T.MeshStandardMaterial({
      color: '#f6fbff',
      emissive: '#4fbfae',
      emissiveIntensity: 0.16,
      roughness: 0.7,
      side: T.DoubleSide,
      flatShading: true,
    }),
  )
  craft.add(paper)
  const steps = 48
  const wakes = [-1, 1, 0].map((side) => {
    const geometry = band(
      Array.from({ length: steps }, () => new T.Vector3()),
      false,
    )
    const material = trailMaterial({
      width: side ? 0.035 : 0.17,
      length: 1,
      base: 0,
      gain: side ? 1.5 : 0.5,
    })
    material.uniforms.head.value = 0.9999
    material.uniforms.color.value.set('#7dffe4')
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    root.add(mesh)
    return { geometry, side }
  })
  const here = new T.Vector3(),
    ahead = new T.Vector3(),
    wing = new T.Vector3(),
    matrix = new T.Matrix4(),
    up = new T.Vector3()
  const path = (u: number, width: number, out: T.Vector3) => {
    const k = Math.max(0, u)
    // A short dip gathers speed, then a long climbing sweep.
    return out.set(
      0.3 * Math.sin(Math.min(1, k / 0.34) * Math.PI) - width * (0.05 * k + 0.86 * k * k),
      -0.6 - 0.34 * Math.sin(Math.min(1, k / 0.4) * Math.PI) + 4.1 * k ** 1.7,
      1.3 + 2.4 * k,
    )
  }
  const attitude = (u: number, width: number) => {
    path(u, width, here)
    path(u + 0.02, width, ahead)
    const roll = 0.75 * Math.sin(Math.min(1, u / 0.7) * Math.PI) + 0.25
    up.set(Math.sin(roll), Math.cos(roll), 0.35)
    matrix.lookAt(ahead, here, up)
  }
  return {
    group: root,
    update(flight, origin, width) {
      root.visible = flight >= 0 && flight < flightTime
      if (!root.visible) return
      root.position.copy(origin)
      for (const { geometry, side } of wakes) {
        const position = geometry.attributes.position as T.BufferAttribute,
          heading = geometry.attributes.heading as T.BufferAttribute
        for (let i = 0; i < steps; i++) {
          const u = flight - (1 - i / (steps - 1)) * Math.min(0.42, flight)
          attitude(u, width)
          wing
            .set(side * 0.48, side ? 0.16 : -0.02, -0.52)
            .applyMatrix4(matrix)
            .add(here)
          ahead.sub(here).normalize()
          for (let s = 0; s < 2; s++) {
            position.setXYZ(i * 2 + s, wing.x, wing.y, wing.z)
            heading.setXYZ(i * 2 + s, ahead.x, ahead.y, ahead.z)
          }
        }
        position.needsUpdate = heading.needsUpdate = true
      }
      attitude(flight, width)
      craft.position.copy(here)
      craft.quaternion.setFromRotationMatrix(matrix)
      craft.scale.setScalar(0.3 + 0.7 * span(flight, 0, 0.18))
    },
  }
}
