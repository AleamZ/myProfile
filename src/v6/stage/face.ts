import * as T from 'three'
import type { Face, Mood } from './types'

// One expression. Distances are head units; eyes are mirrored, so +x always points outwards.
type Eye = {
  w: number // half width
  h: number // half height
  bend: number // > 0 arches the stroke up (^), < 0 sags it (u)
  round: number // corner radius
  x: number
  y: number
  lid: number // 0..1 share cut from the top
  slope: number // lid angle, > 0 lowers the inner corner
  heart: number
  spiral: number
}
type Look = {
  left: Eye
  right: Eye
  mouth: number // half width
  smile: number
  open: number // depth of the lower lip
  crown: number // height of the upper lip
  y: number
  x: number
  stroke: number
  wave: number
  tilt: number
  blush: number
  pink: number
  scan: number
  level: number
}
const eye = (v: Partial<Eye> = {}): Eye => ({
  w: 0.138,
  h: 0.25,
  bend: 0,
  round: 0.128,
  x: 0,
  y: 0,
  lid: 0,
  slope: 0,
  heart: 0,
  spiral: 0,
  ...v,
})
const look = (
  both: Partial<Eye>,
  v: Partial<Omit<Look, 'left' | 'right'>>,
  right: Partial<Eye> = both,
): Look => ({
  left: eye(both),
  right: eye(right),
  mouth: 0.15,
  smile: 0.075,
  open: 0,
  crown: 0,
  y: -0.36,
  x: 0,
  stroke: 0.023,
  wave: 0,
  tilt: 0,
  blush: 0,
  pink: 0,
  scan: 0,
  level: 1,
  ...v,
})
const arc = { w: 0.2, h: 0.046, bend: 0.78, round: 0.045, y: -0.02 }
const expressions: Record<Mood, Look> = {
  neutral: look({}, {}),
  happy: look(arc, { mouth: 0.19, smile: 0.11, blush: 0.75 }),
  joy: look(
    { ...arc, w: 0.225, h: 0.054, bend: 1, y: 0.03 },
    { mouth: 0.2, smile: 0.02, open: 0.2, y: -0.3, blush: 1, level: 1.08 },
  ),
  curious: look(
    { w: 0.122, h: 0.19, round: 0.118, y: -0.04, lid: 0.08 },
    { mouth: 0.05, smile: 0, open: 0.024, crown: 0.022, x: 0.05, y: -0.35 },
    { w: 0.168, h: 0.285, round: 0.16, y: 0.05 },
  ),
  focus: look(
    { w: 0.178, h: 0.138, round: 0.095, lid: 0.12, slope: 0.08 },
    { mouth: 0.075, smile: 0.012, scan: 1, y: -0.31 },
  ),
  surprised: look(
    { w: 0.205, h: 0.235, round: 0.204, y: 0.05 },
    { mouth: 0.062, smile: 0, open: 0.085, crown: 0.075, y: -0.38, level: 1.08 },
  ),
  wink: look({}, { mouth: 0.18, smile: 0.09, tilt: 0.16, x: 0.03, blush: 0.45 }, { ...arc, y: 0 }),
  sleepy: look(
    { w: 0.19, h: 0.036, bend: -0.46, round: 0.035, y: -0.06 },
    { mouth: 0.042, smile: 0, open: 0.038, crown: 0.034, y: -0.34, level: 0.72 },
  ),
  love: look(
    { w: 0.2, h: 0.2, round: 0.19, heart: 1, y: 0.03 },
    { mouth: 0.18, smile: 0.1, open: 0.05, pink: 1, blush: 0.9 },
  ),
  determined: look(
    { w: 0.168, h: 0.225, round: 0.13, lid: 0.24, slope: 0.4, y: 0.01 },
    { mouth: 0.15, smile: 0.05, tilt: 0.13, stroke: 0.026, y: -0.35 },
  ),
  dizzy: look(
    { w: 0.2, h: 0.2, round: 0.19, spiral: 1 },
    { mouth: 0.17, smile: 0, wave: 0.032, y: -0.36, level: 0.92 },
  ),
}
const VECTORS = 9
function pack(e: Look) {
  const pair = [e.left, e.right].flatMap((v) => [
    ...[v.w, v.h, v.bend, v.round],
    ...[v.x, v.y, v.lid, v.slope],
  ])
  return Float32Array.from([
    ...pair,
    ...[e.left.heart, e.right.heart, e.left.spiral, e.right.spiral],
    ...[e.mouth, e.smile, e.open, e.crown],
    ...[e.x, e.y, e.stroke, e.wave],
    ...[e.tilt, e.blush, e.pink, e.scan],
    ...[e.level, 0, 0, 0],
  ])
}

const vertex = /* glsl */ `
varying vec3 vSpot;
varying vec3 vToEye;
#include <common>
#include <logdepthbuf_pars_vertex>
void main() {
  vSpot = position;
  vToEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz - position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  #include <logdepthbuf_vertex>
}`

const fragment = /* glsl */ `
uniform vec4 p[${VECTORS}];
uniform vec2 gaze;
uniform float shut, power, clock, fine;
varying vec3 vSpot;
varying vec3 vToEye;
#include <common>
#include <logdepthbuf_pars_fragment>

float smax(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return max(a, b) + h * h * k * .25;
}
float slab(vec2 q, vec2 b, float r) {
  vec2 d = abs(q) - b + r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
float heart(vec2 q) {
  q.x = abs(q.x);
  if (q.x + q.y > 1.) return length(q - vec2(.25, .75)) - .35355;
  vec2 a = q - vec2(0., 1.);
  vec2 b = q - .5 * max(q.x + q.y, 0.);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(q.x - q.y);
}
float swirl(vec2 q, float turn) {
  float r = length(q);
  float ring = abs(fract(r / .088 - (atan(q.y, q.x) + turn) / 6.28318) - .5) * .088 - .021;
  return smax(ring, r - .225, .02);
}
// Steep curves overstate their vertical distance. Correct it near the edge only, or the halo
// smears along the slope.
float settle(float d, float slope) {
  return d / sqrt(1. + slope * slope * exp(-max(d, 0.) * 26.));
}
float eye(vec2 q, float side, vec4 a, vec4 b, float love, float dizzy, float lift) {
  // The far eye narrows as the gaze slides round the dome.
  float w = a.x * (1. - .17 * max(0., gaze.x * side));
  float open = (1. - shut) * lift;
  float h = mix(.02, a.y, open);
  q -= vec2(side * (.43 + b.x), .07 + b.y) + gaze * vec2(.2, .13);
  q.x *= side;
  float bend = a.z * mix(.25, 1., open);
  float k = q.x / max(w, .01);
  k = clamp(k, -1.2, 1.2);
  vec2 e = vec2(q.x, q.y + bend * w * (k * k - .45));
  float d = slab(e, vec2(w * (1. + .16 * shut), h), min(a.w, min(w, h)));
  d = settle(d, 2. * bend * k);
  if (b.z > .001) {
    float top = h * (1. - 2. * b.z) + b.w * q.x;
    d = smax(d, (q.y - top) / sqrt(1. + b.w * b.w), .07);
  }
  if (love > .001) {
    float beat = 1. + .07 * pow(max(0., sin(clock * 5.2)), 4.);
    float s = .43 * beat;
    d = mix(d, heart(vec2(q.x, q.y / max(open, .08)) / s + vec2(0., .56)) * s, love);
  }
  if (dizzy > .001) d = mix(d, swirl(vec2(q.x, q.y / max(open, .08)), clock * -4.6 * side), dizzy);
  return d;
}
float mouth(vec2 q) {
  vec4 a = p[5], b = p[6];
  q -= vec2(b.x, b.y) + gaze * vec2(.15, .09);
  float x = clamp(q.x, -a.x, a.x);
  float k = x / a.x;
  float swell = sqrt(max(0., 1. - k * k));
  float line = a.y * (k * k - .5) + p[7].x * x + b.w * sin(x * 46. + clock * 5.);
  float top = line + a.w * swell;
  float bottom = line - a.z * swell;
  float d = max(q.y - top, bottom - q.y);
  float slope = 2. * a.y * k / a.x + p[7].x + b.w * 46. * cos(x * 46. + clock * 5.) * .7;
  d = d > 0. ? length(vec2(q.x - x, settle(d, slope))) : max(d, abs(q.x) - a.x);
  if (a.w > .001) {
    vec2 r = vec2(a.x, max((a.w + a.z) * .5, .01));
    vec2 o = q - vec2(0., (a.w - a.z) * .5);
    float ring = length(o / r);
    d = mix(d, ring * (ring - 1.) / max(length(o / (r * r)), .001), smoothstep(0., .03, a.w));
  }
  return d - b.z;
}
void main() {
  #include <logdepthbuf_fragment>
  // The panel sits a few millimetres behind the glass, so the face slides with the viewpoint.
  vec2 q = vSpot.xy - vToEye.xy / max(vToEye.z, .6) * .05;
  float px = max(fwidth(q.x), fwidth(q.y));

  // Power-on: a bright line opens across the glass, then a beam uncovers the picture.
  float wire = smoothstep(0., .34, power);
  float beam = smoothstep(.3, .78, power);
  float lift = smoothstep(.55, 1., power);
  lift *= 1. + .12 * sin(lift * PI);

  float left = eye(q, -1., p[0], p[1], p[4].x, p[4].z, lift);
  float right = eye(q, 1., p[2], p[3], p[4].y, p[4].w, lift);
  float eyes = min(left, right);
  float lips = mouth(q);
  float d = min(eyes, lips);

  vec3 cyan = vec3(.05, .7, 1.);
  vec3 rose = vec3(1., .13, .37);
  vec3 ink = mix(cyan, rose, p[7].z);

  // LED matrix. It fades to its own average before the dots get smaller than a pixel.
  vec2 cell = q / .0205;
  vec2 dots = abs(fract(cell) - .5);
  float near = fine * (1. - smoothstep(.22, .5, px / .0205));
  float matrix = mix(.8, 1.12 * smoothstep(.56, .3, length(dots)) + .22, near);

  float aa = px * .75;
  float shape = 1. - smoothstep(-aa, aa, d);
  float core = smoothstep(0., -.09, d);
  float tone = 1.12 + .3 * core + .4 * smoothstep(-.25, .34, q.y);
  vec3 lit = mix(ink, vec3(1.), .02 + .07 * core);
  // Quiet travelling highlight; brighter bar while reading.
  float sweep = fract(clock * .42) * 1.5 - .75;
  tone += p[7].w * .9 * exp(-abs(q.x - sweep) * 13.) * step(eyes, lips);
  // Open mouths darken towards the lower lip so they read as depth.
  tone *= 1. - .42 * step(lips, eyes) * smoothstep(.0, -.045, lips);
  vec3 color = lit * tone * matrix * shape;

  float halo = exp(-max(d, 0.) * 17.) * .17 + exp(-max(d, 0.) * 5.) * .035;
  color += ink * halo * mix(1., matrix, .6) * (1. - shape);

  // Cheeks: two clusters of slanted ticks.
  vec2 c = vec2(abs(q.x - gaze.x * .13) - .72, q.y + .2 - gaze.y * .08);
  float ticks = abs(fract((c.x - c.y * .45) / .078 + .5) - .5) * .078 - .0185;
  float cheek = 1. - smoothstep(-aa, aa, smax(ticks, slab(c, vec2(.115, .062), .03), .015));
  color += mix(rose, ink, .25) * cheek * p[7].y * 1.05 * matrix;

  // The panel itself: a barely lit field so the glass has a depth when it is on.
  float field = smoothstep(1.05, .1, length(q / vec2(1.12, .8)));
  color += cyan * (.005 + .006 * near * smoothstep(.42, .2, length(dots))) * field;
  color *= p[8].x * (.965 + .035 * sin(clock * 2.1)) * (1. - .05 * near * sin(q.y * 34. - clock * 3.));

  float reach = beam * .88;
  color *= 1. - smoothstep(reach - .02, reach + .02, abs(q.y));
  float flash = exp(-abs(abs(q.y) - reach) * 70.) * (1. - smoothstep(.9, 1., beam));
  color += cyan * flash * 2.1 * smoothstep(wire * 1.02, wire * 1.02 - .1, abs(q.x)) * step(.001, wire) * smoothstep(1.1, .9, length(q / vec2(1.15, .82)));
  color *= step(.002, power);

  gl_FragColor = vec4(color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// `glass` is the visor geometry in head space. The picture is projected along Z onto a copy of
// it, so expressions keep their proportions from the front and wrap with the dome from the side.
export function createFace(glass: T.BufferGeometry, low: boolean) {
  const packed = Object.fromEntries(
    Object.entries(expressions).map(([key, value]) => [key, pack(value)]),
  ) as Record<Mood, Float32Array>
  const values = packed.neutral.slice(),
    from = packed.neutral.slice()
  const material = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      p: { value: values },
      gaze: { value: new T.Vector2() },
      shut: { value: 0 },
      power: { value: 1 },
      clock: { value: 0 },
      fine: { value: low ? 0 : 1 },
    },
    transparent: true,
    depthWrite: false,
    // Adds light and leaves destination alpha alone, like a panel seen through its own glass.
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
  })
  const geometry = glass.clone()
  const position = geometry.attributes.position,
    normal = geometry.attributes.normal
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(
      i,
      position.getX(i) + normal.getX(i) * 0.004,
      position.getY(i) + normal.getY(i) * 0.004,
      position.getZ(i) + normal.getZ(i) * 0.004,
    )
  }
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Robot face'
  mesh.renderOrder = 2
  const u = material.uniforms
  const CROSS = 0.34
  let current: Mood = 'neutral',
    age = CROSS,
    lids = 0
  const target = new T.Vector2()
  const face: Face = {
    mood(next) {
      if (next === current) return
      current = next
      from.set(values)
      age = 0
    },
    look(x, y) {
      target.set(T.MathUtils.clamp(x, -1, 1), T.MathUtils.clamp(y, -1, 1))
    },
    blink(amount) {
      lids = T.MathUtils.clamp(amount, 0, 1)
    },
    boot(amount) {
      u.power.value = T.MathUtils.clamp(amount, 0, 1)
    },
    update(t, dt, still) {
      age = still ? CROSS : Math.min(CROSS, age + dt)
      const k = age / CROSS,
        v = k - 1
      // Back-out so shapes overshoot a touch and settle.
      const mix = 1 + v * v * (2.2 * v + 1.2)
      const goal = packed[current]
      for (let i = 0; i < values.length; i++) values[i] = from[i] + (goal[i] - from[i]) * mix
      // A half blink hides the in-between of a change.
      u.shut.value = Math.max(lids, k < 1 ? 0.62 * Math.sin(Math.PI * k) : 0)
      u.gaze.value.copy(target)
      if (still) {
        u.clock.value = 1.1
        return
      }
      u.clock.value = t % 3600
      // Tiny saccades: hold, dart, hold.
      const beat = Math.floor(t * 0.7)
      u.gaze.value.x += 0.045 * Math.sin(beat * 12.9898)
      u.gaze.value.y += 0.035 * Math.sin(beat * 78.233)
    },
  }
  return {
    mesh,
    face,
    get power() {
      return u.power.value as number
    },
  }
}
