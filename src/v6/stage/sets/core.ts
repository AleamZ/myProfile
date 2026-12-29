import * as T from 'three'
import { square } from '../studio'
import type { SetFactory } from '../types'
import { dial, lineShader, merged, motes, noise, output, span, turned } from './orbits'

const TAU = Math.PI * 2

export const core: SetFactory = (kit, low) => {
  const { group } = kit
  const root = new T.Group()
  root.name = 'Skills core'
  const cage = group(root, 0, 0, -0.9)
  const graphite = new T.MeshStandardMaterial({
    color: '#26364a',
    roughness: 0.34,
    metalness: 0.82,
    envMapIntensity: 0.7,
  })
  // Three nested gimbals: [radius, width, ticks, major, tilt axis phase]
  const rings = [
    [2.88, 0.075, 240, 20],
    [2.75, 0.06, 144, 12],
    [2.63, 0.05, 90, 15],
  ].map(([radius, width, ticks, major], i) => {
    const gimbal = group(cage)
    const inner = radius - width,
      c = 0.012,
      h = 0.022
    const hoop = merged(
      turned(
        [
          [inner, -h + c],
          [inner + c, -h],
          [radius - c, -h],
          [radius, -h + c],
          [radius, h - c],
          [radius - c, h],
          [inner + c, h],
          [inner, h - c],
          [inner, -h + c],
        ],
        low ? 72 : 144,
      ),
    )
    const pins = [-1, 1].map((s) =>
      new T.CylinderGeometry(0.026, 0.026, 0.075, 16)
        .translate(0, s * (radius + 0.028), 0)
        .rotateX(-Math.PI / 2),
    )
    const body = new T.Mesh(merged([hoop.toNonIndexed(), ...pins.map((g) => g.toNonIndexed())]))
    body.material = graphite
    body.rotation.x = Math.PI / 2
    gimbal.add(body)
    const scale = dial(gimbal, inner + 0.008, radius - 0.008, ticks, major, 0.42 - i * 0.08)
    scale.position.z = h + 0.003
    return { gimbal, scale }
  })
  const field = new T.Mesh(
    new T.PlaneGeometry(5, 5),
    new T.ShaderMaterial({
      ...lineShader(),
      uniforms: { color: { value: new T.Color() }, clock: { value: 0 }, amount: { value: 1 } },
      vertexShader: `
 varying vec2 p;
 void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec2 p;
 uniform vec3 color;
 uniform float clock,amount;
 ${square}
 ${noise}
 void main(){
 float r=length(p);
 float edge=smoothstep(2.5,1.7,r)*smoothstep(.35,.9,r);
 float swirl=noise(vec2(atan(p.y,p.x)*3.+r*1.4-clock*.1,r*3.-clock*.22));
 swirl*=smoothstep(3.14,2.6,abs(atan(p.y,p.x)));
 float px=fwidth(r);
 float d=abs(fract(r*4.)-.5)/4.;
 float line=(1.-smoothstep(.0,px*1.3,d))*(.35+.65*swirl);
 float wave=exp(-sq((r-mod(clock*.34,3.4))*5.));
 float core=exp(-r*r*2.6)*.16;
 gl_FragColor=vec4(color*(core+edge*(.018+line*.075+wave*.05+swirl*.016))*amount,1.);${output}
 }`,
    }),
  )
  field.position.z = -0.1
  cage.add(field)
  const sparks = motes(cage, low ? 14 : 36, {
    vertex: `
 float a=6.2831853*(seed.x+clock*(.006+.016*seed.y));
 float r=1.1+1.45*sqrt(seed.z);
 center=vec3(r*cos(a),r*sin(a),(seed.w-.5)*1.2);
 size=.008+.014*seed.w;
 glow=amount*(.4+.6*sin(clock*(.5+seed.y)+seed.x*40.));`,
    fragment: 'light=vec4(color*max(0.,vGlow)*sq(1.-d)*1.1,1.);',
  })
  return {
    group: root,
    update({ t, still, amount, travel, follow, tint, direct }) {
      root.visible = amount > 0.003
      if (!root.visible) return
      const time = still ? 5 : t
      cage.rotation.set(0.1 + travel * 0.4, follow * 0.1, 0)
      rings.forEach(({ gimbal, scale }, i) => {
        const shown = span(amount, i * 0.14, 0.66 + i * 0.16)
        const sway = 0.3 + i * 0.13
        // Slow precession: each ring leans towards a point that travels around the cage.
        const a = time * (0.13 + i * 0.045) * (i % 2 ? -1 : 1) + i * 2.1
        gimbal.rotation.set(
          sway * Math.cos(a) + (1 - shown) * 1.35 * (i % 2 ? -1 : 1),
          sway * Math.sin(a) + (1 - shown) * 0.8,
          time * 0.03 * (i % 2 ? -1 : 1) + (1 - shown) * 1.6,
        )
        gimbal.scale.setScalar(Math.max(0.0001, shown * (0.7 + 0.3 * shown)))
        const { uniforms } = scale.material
        uniforms.color.value.copy(tint)
        uniforms.reveal.value = shown
        uniforms.glint.value = (time * (0.05 + i * 0.022)) % (TAU * 100)
      })
      field.material.uniforms.color.value.copy(tint)
      field.material.uniforms.clock.value = time
      field.material.uniforms.amount.value = span(amount, 0.3, 1) * (direct ? 0.45 : 1)
      sparks.material.uniforms.color.value.copy(tint)
      sparks.material.uniforms.clock.value = time
      sparks.material.uniforms.amount.value = span(amount, 0.5, 1)
    },
  }
}
