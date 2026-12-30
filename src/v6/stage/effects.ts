import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clamp, ease } from '../../v3/journey'
import { pulsePeriod } from './rig'
import { square } from './studio'
import { ROBOT } from './cutout'
import type { Actor, Effects } from './types'

const noise = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float vnoise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`
// Multisampling evaluates varyings slightly outside the triangle, and a single NaN in the float
// target blooms into a black and white block. Never let one out.
const finish = /* glsl */ `
    gl_FragColor = max(gl_FragColor, vec4(0.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
`

// Premultiplied output: rgb is light added, alpha is how much of the background it covers.
function luminous(
  uniforms: Record<string, T.IUniform>,
  vertexShader: string,
  fragmentShader: string,
  side: T.Side = T.FrontSide,
) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: square + fragmentShader,
    side,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
  })
}

const plumeVertex = /* glsl */ `
  attribute float power;
  attribute float seed;
  varying vec3 vPos;
  flat varying vec3 vEye;
  flat varying vec3 vBend;
  flat varying float vPower;
  flat varying float vSeed;
  uniform vec3 wind;
  void main() {
    mat4 world = modelMatrix * instanceMatrix;
    mat4 local = inverse(world);
    vEye = (local * vec4(cameraPosition, 1.0)).xyz;
    vBend = (local * vec4(wind, 0.0)).xyz;
    vPos = position;
    vPower = power;
    vSeed = seed;
    gl_Position = projectionMatrix * viewMatrix * world * vec4(position, 1.0);
  }
`
// The exhaust is marched as a small volume, so it holds up from the side and from behind.
const plumeFragment = /* glsl */ `
  uniform float time;
  uniform vec3 tint;
  varying vec3 vPos;
  flat varying vec3 vEye;
  flat varying vec3 vBend;
  flat varying float vPower;
  flat varying float vSeed;
  ${noise}
  void main() {
    vec3 dir = normalize(vPos - vEye);
    // Cylinder of radius 1 between y = -1 and 0.
    float a = dot(dir.xz, dir.xz), b = dot(vEye.xz, dir.xz), c = dot(vEye.xz, vEye.xz) - 1.0;
    float h = b * b - a * c;
    if (h <= 0.0 || a < 1e-7) discard;
    h = sqrt(h);
    vec2 span = vec2(-b - h, -b + h) / a;
    float ya = (-1.0 - vEye.y) / dir.y, yb = -vEye.y / dir.y;
    span = vec2(max(span.x, min(ya, yb)), min(span.y, max(ya, yb)));
    if (span.y <= span.x) discard;
    float stride = (span.y - span.x) / float(STEPS);
    float weight = stride * length(vec3(dir.x, dir.y * 1.5, dir.z)) * 3.0;
    float at = span.x + stride * (0.35 + 0.3 * fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5));
    vec3 light = vec3(0.0);
    float throttle = smoothstep(0.0, 0.5, vPower);
    for (int i = 0; i < STEPS; i++) {
      vec3 p = vEye + dir * at;
      at += stride;
      float s = clamp(-p.y, 0.0, 1.0);
      vec2 q = p.xz - vBend.xz * s * s;
      float turbulence = vnoise(vec3(q * 3.4, p.y * 5.0 + time * 11.0 + vSeed * 17.0)) - 0.5;
      float r = length(q) * 3.0 + turbulence * (0.25 + 1.5 * s) * 0.8;
      // The jet necks in after each shock cell.
      float cell = s * mix(3.0, 5.5, throttle);
      float w = (0.78 + 0.55 * s) * (0.88 + 0.16 * cos(6.2832 * cell) * (1.0 - s));
      float fade = (1.0 - s) * (1.0 - s);
      float core = exp(-sq(r / (w * 0.46))) * fade;
      float diamond = exp(-sq(r / (w * 0.3))) * pow(0.5 + 0.5 * cos(6.2832 * (cell - 0.42)), 5.0)
        * exp(-2.4 * s) * (1.0 - s) * throttle;
      float sheath = exp(-1.5 * sq(r / w)) * fade * (0.45 + 0.9 * (turbulence + 0.5));
      float haze = exp(-0.5 * r * r) * fade * 0.16;
      light += (mix(tint, vec3(1.0), 0.12 + 0.7 * throttle) * (core * 2.3 + diamond * 4.2)
        + tint * (sheath * 0.95 + haze)) * weight;
    }
    gl_FragColor = vec4(light * vPower, 0.0);
    ${finish}
  }
`

const ribbonVertex = /* glsl */ `
  attribute vec3 strand; // progress, side, ribbon
  uniform vec4 path[POINTS * 2];
  uniform float width;
  varying vec2 vUv;
  varying float vHeat;
  void main() {
    int base = int(strand.z) * POINTS;
    int i = int(strand.x * float(POINTS - 1) + 0.5);
    vec4 here = path[base + i];
    vec3 along = path[base + max(i - 1, 0)].xyz - path[base + min(i + 1, POINTS - 1)].xyz;
    float stretch = length(along);
    vec3 view = normalize(cameraPosition - here.xyz);
    vec3 across = cross(along, view);
    across *= inversesqrt(max(dot(across, across), 1e-8));
    float k = strand.x;
    // Seen end-on the band has no width of its own, so let it go instead of folding.
    float edge = length(cross(along, view)) / max(stretch, 1e-5);
    float w = width * (0.35 + 0.9 * smoothstep(0.0, 0.25, k)) * (1.0 - 0.5 * k);
    vUv = vec2(k, strand.y);
    vHeat = here.w * smoothstep(0.02, 0.16, stretch / width) * smoothstep(0.04, 0.25, edge);
    gl_Position = projectionMatrix * viewMatrix * vec4(here.xyz + across * strand.y * w, 1.0);
  }
`
const ribbonFragment = /* glsl */ `
  uniform vec3 tint;
  uniform float time;
  varying vec2 vUv;
  varying float vHeat;
  void main() {
    float k = vUv.x, x = vUv.y;
    float drift = 0.16 * sin(k * 13.0 - time * 7.0) * k;
    float thread = exp(-sq((x - drift) * 9.0)) + 0.4 * exp(-sq((x + drift * 1.8) * 12.0));
    float veil = exp(-3.2 * x * x) * (1.0 - x * x);
    float fade = pow(max(0.0, 1.0 - k), 1.9) * smoothstep(0.0, 0.07, k) * vHeat;
    vec3 light = mix(tint, vec3(1.0), 0.6 * (1.0 - k)) * thread * 0.8 + tint * veil * 0.13;
    gl_FragColor = vec4(light * fade, 0.0);
    ${finish}
  }
`

const sparkVertex = /* glsl */ `
  attribute vec4 seed;
  uniform vec4 path[POINTS * 2];
  uniform float time;
  uniform float width;
  varying vec2 vUv;
  varying float vGlow;
  void main() {
    float life = fract(seed.x + time * (0.55 + 0.5 * seed.y));
    float at = life * float(POINTS - 1);
    int i = int(at);
    int base = seed.w > 0.5 ? POINTS : 0;
    vec4 a = path[base + i], b = path[base + min(i + 1, POINTS - 1)];
    vec4 here = mix(a, b, fract(at));
    float turn = seed.z * 6.2832 + time * (seed.y - 0.5) * 3.0;
    vec3 offset = vec3(cos(turn), sin(turn), cos(turn * 1.7 + seed.x * 9.0));
    here.xyz += offset * width * (0.25 + 2.1 * life * seed.y);
    vGlow = here.w * smoothstep(0.0, 0.1, life) * pow(1.0 - life, 1.4)
      * (0.65 + 0.35 * sin(time * 17.0 + seed.z * 40.0)) * smoothstep(0.1, 0.5, length(b.xyz - a.xyz) / width * 6.0);
    vUv = uv * 2.0 - 1.0;
    vec4 view = viewMatrix * vec4(here.xyz, 1.0);
    view.xy += vUv * width * (0.07 + 0.13 * seed.y * seed.y) * (1.0 - 0.5 * life);
    gl_Position = projectionMatrix * view;
  }
`
const sparkFragment = /* glsl */ `
  uniform vec3 tint;
  varying vec2 vUv;
  varying float vGlow;
  void main() {
    float r = dot(vUv, vUv);
    float light = exp(-r * 9.0) * 1.5 + exp(-r * 2.6) * 0.22 * (1.0 - min(r, 1.0));
    gl_FragColor = vec4(mix(tint, vec3(1.0), exp(-r * 12.0)) * light * vGlow, 0.0);
    ${finish}
  }
`

const flatVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
// Pressure front. Splitting the three channels by a hair reads as bent light.
const ringFragment = /* glsl */ `
  uniform float age;
  uniform vec3 tint;
  varying vec2 vUv;
  void main() {
    float r = length(vUv), a = atan(vUv.y, vUv.x);
    float k = 1.0 - pow(1.0 - clamp(age / 0.85, 0.0, 1.0), 3.0);
    float front = mix(0.16, 0.9, k) + 0.0022 * sin(a * 5.0 + 1.3);
    float thin = mix(0.02, 0.008, k), split = 0.011 * k;
    vec3 d = (vec3(r) - front - vec3(split, 0.0, -split)) / thin;
    vec3 crest = exp(-d * d);
    float wake = smoothstep(front - 0.32, front, r) * step(r, front) * 0.045;
    float echo = exp(-sq((r - front * 0.72) / (thin * 1.6))) * 0.12;
    float fade = pow(1.0 - clamp(age / 0.95, 0.0, 1.0), 1.7) * smoothstep(1.0, 0.94, r);
    vec3 light = crest * mix(tint, vec3(1.0), 0.55) * 0.95 + tint * (wake + echo);
    gl_FragColor = vec4(light * fade, 0.05 * crest.g * fade);
    ${finish}
  }
`

const burstVertex = /* glsl */ `
  attribute vec4 seed;
  uniform float age;
  uniform float water;
  uniform float gold;
  uniform float scale;
  varying vec2 vUv;
  varying float vLife;
  varying float vSeed;
  varying float vFlip;
  void main() {
    if (gold > 0.5) {
      // Confetti: thrown up, slowed by the air, then fluttering down.
      float angle = seed.x * 6.2832, air = 1.0 - exp(-age * 2.6);
      vec3 p = vec3(cos(angle) * (0.5 + 3.9 * seed.w), 0.4, sin(angle) * 1.1) * air;
      p.y += (3.2 + 3.4 * seed.y) * air - (1.7 + seed.z) * age * age;
      p.x += 0.16 * sin(age * 7.0 + seed.z * 20.0);
      float turn = age * (5.0 + 7.0 * seed.y) + seed.z * 12.0, spin = seed.w * 9.0 + age * 3.0;
      vFlip = abs(cos(turn));
      vLife = smoothstep(1.7, 1.25, age) * smoothstep(0.0, 0.06, age);
      vSeed = fract(seed.x * 7.3 + seed.y);
      vUv = uv * 2.0 - 1.0;
      vec2 corner = vUv * vec2(0.125, 0.075 * max(0.12, vFlip)) * (0.8 + 0.6 * seed.z);
      vec4 view = viewMatrix * vec4((modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz + p * scale, 1.0);
      view.xy += mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * corner * scale;
      gl_Position = projectionMatrix * view;
      return;
    }
    vFlip = 0.0;
    float u = clamp(age * (0.62 + 0.42 * seed.y) - seed.z * 0.12, 0.0, 1.0);
    float out_ = 1.0 - pow(1.0 - u, 3.0);
    float turn = seed.x * 6.2832;
    float reach = mix(0.55 + 1.75 * out_ * (0.4 + 0.6 * seed.w), 0.25 + 0.75 * seed.w + 0.25 * sin(u * 9.0 + turn), water);
    vec3 p = vec3(cos(turn) * reach, 0.0, sin(turn) * reach * 0.6);
    p.y = mix(0.1 + 0.42 * out_ * seed.z, u * (1.5 + 2.6 * seed.y) - 0.1, water);
    float size = mix((0.2 + 0.3 * seed.w) * (0.35 + out_), (0.045 + 0.1 * seed.w * seed.w) * smoothstep(0.0, 0.15, u), water);
    vLife = u;
    vSeed = seed.x;
    vUv = uv * 2.0 - 1.0;
    vec4 view = viewMatrix * vec4((modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz + p * scale, 1.0);
    view.xy += vUv * size * scale;
    gl_Position = projectionMatrix * view;
  }
`
const burstFragment = /* glsl */ `
  uniform float water;
  uniform float gold;
  uniform vec3 tint;
  varying vec2 vUv;
  varying float vLife;
  varying float vSeed;
  varying float vFlip;
  ${noise}
  void main() {
    if (gold > 0.5) {
      vec3 foil = vSeed < 0.6 ? vec3(1.0, 0.56, 0.13) : vSeed < 0.84 ? vec3(0.9, 0.93, 1.0) : vec3(0.16, 0.3, 1.0);
      gl_FragColor = vec4(foil * (0.3 + 1.7 * vFlip * vFlip * vFlip), 1.0) * vLife;
      ${finish}
      return;
    }
    float r = length(vUv);
    if (r > 1.0) discard;
    float fade = vLife <= 0.0 ? 0.0 : pow(1.0 - vLife, 1.3);
    float cloud = vnoise(vec3(vUv * 1.7 + vSeed * 31.0, vLife * 1.6))
      + 0.5 * vnoise(vec3(vUv * 4.1 - vSeed * 17.0, vLife * 3.0));
    float puff = smoothstep(1.0, 0.1, r + 0.55 * (cloud - 0.75)) * 0.3 * fade;
    vec3 sand = mix(vec3(0.5, 0.36, 0.2), vec3(0.95, 0.8, 0.56), clamp(0.5 + 0.5 * vUv.y + 0.4 * (cloud - 0.75), 0.0, 1.0));
    float rim = pow(r, 5.0) * smoothstep(1.0, 0.92, r);
    float glint = exp(-26.0 * dot(vUv - vec2(-0.38, 0.42), vUv - vec2(-0.38, 0.42)))
      + 0.35 * exp(-34.0 * dot(vUv - vec2(0.4, -0.45), vUv - vec2(0.4, -0.45)));
    float pop = smoothstep(1.0, 0.8, vLife) * smoothstep(0.0, 0.08, vLife);
    vec4 bubble = vec4(mix(tint, vec3(0.85, 1.0, 1.0), 0.5) * (rim * 0.75 + glint * 0.95 + 0.04), 0.1 * rim) * pop;
    gl_FragColor = mix(vec4(sand * puff, puff), bubble, water);
    ${finish}
  }
`

const glassVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = -view.xyz;
    vNormal = normalMatrix * normal;
    vLocal = position;
    gl_Position = projectionMatrix * view;
  }
`
const glassFragment = /* glsl */ `
  uniform vec3 tint;
  uniform float amount;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  float softbox(vec3 r, vec3 at, vec3 up, vec2 size) {
    vec3 side = normalize(cross(up, at));
    vec3 top = cross(at, side);
    float front = dot(r, at);
    vec2 p = abs(vec2(dot(r, side), dot(r, top)) / max(front, 1e-3)) - size;
    float d = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0);
    return smoothstep(0.05, -0.03, d) * step(0.0, front);
  }
  void main() {
    vec3 n = normalize(vNormal), v = normalize(vView);
    float inside = gl_FrontFacing ? 0.0 : 1.0;
    n = mix(n, -n, inside);
    float facing = clamp(dot(n, v), 0.0, 1.0);
    float rim = pow(1.0 - facing, 4.2);
    vec3 r = reflect(-v, n);
    float key = softbox(r, normalize(vec3(-0.62, 0.62, 0.48)), vec3(0.0, 1.0, 0.0), vec2(0.3, 0.42));
    float bar = softbox(r, normalize(vec3(0.86, 0.2, 0.46)), vec3(0.0, 1.0, 0.0), vec2(0.07, 0.62));
    // A mullion splits the big light like a window.
    vec3 side = normalize(vec3(0.62, 0.0, 0.62));
    key *= 1.0 - 0.75 * smoothstep(0.035, 0.0, abs(dot(r, side) + 0.09));
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + rim * 0.9 + vLocal.y * 0.12));
    vec3 light = mix(tint, vec3(0.82, 0.95, 1.0), 0.55) * rim * 0.3 + film * rim * (1.0 - rim) * 0.4;
    light += (key * 0.3 + bar * 0.34) * (0.35 + 0.65 * (1.0 - facing));
    light *= 1.0 - 0.8 * inside;
    gl_FragColor = vec4(light, rim * 0.2 * (1.0 - inside)) * amount;
    ${finish}
  }
`

// Packets thrown from the palm towards the agent or the chosen logo.
const beamFragment = /* glsl */ `
  uniform float phase;
  uniform float amount;
  uniform float ratio; // length over height
  uniform vec3 tint;
  varying vec2 vUv;
  void main() {
    float x = (vUv.x * 0.5 + 0.5) * ratio, y = vUv.y * 0.5;
    float ends = smoothstep(0.0, 0.35, x) * smoothstep(ratio, ratio - 0.7, x);
    vec3 light = tint * exp(-sq(y * 46.0)) * 0.12 * (0.5 + 0.5 * sin(x * 26.0 - phase * 6.2832)) * ends;
    for (int i = 0; i < 2; i++) {
      float u = (phase + float(i)) * 0.5;
      float at = ratio * (1.0 - pow(1.0 - u, 1.7));
      float d = x - at;
      float show = smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.82, u);
      float head = exp(-(d * d * 420.0 + y * y * 620.0));
      float tail = exp(-sq(y * mix(30.0, 90.0, clamp(-d, 0.0, 1.0)))) * exp(d * 3.4) * step(d, 0.0);
      // Rings in perspective: tall and thin, widening as the packet leaves the hand.
      float size = 0.12 + 0.26 * smoothstep(0.0, 0.5, u);
      float ring = length(vec2((d + 0.1) / 0.3, y) / size);
      ring = exp(-sq((ring - 1.0) * 17.0)) * (1.0 - 0.55 * smoothstep(0.0, 0.8, u));
      light += (mix(tint, vec3(1.0), 0.75) * head * 2.3 + tint * (tail * 0.75 + ring * 0.6)) * show;
    }
    gl_FragColor = vec4(light * amount, 0.0);
    ${finish}
  }
`

const fract = (x: number) => x - Math.floor(x)
const hash = (n: number) => fract(Math.sin(n * 91.345 + 3.1) * 47453.5453)

export function createEffects(actor: Actor, low: boolean): Effects {
  const { scene, root, head, legs, arms, nozzles, shell, rubber, paint } = actor
  const tint = new T.Color('#63ffcf'),
    time = { value: 0 },
    color = { value: tint }
  const place = (geometry: T.BufferGeometry, material: T.Material, order: number) => {
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    mesh.visible = false
    scene.add(mesh)
    return mesh
  }
  const quads = (count: number, salt: number) => {
    const plane = new T.PlaneGeometry(1, 1),
      quad = new T.InstancedBufferGeometry()
    quad.index = plane.index
    quad.setAttribute('position', plane.getAttribute('position'))
    quad.setAttribute('uv', plane.getAttribute('uv'))
    const seeds = Float32Array.from({ length: count * 4 }, (_, i) => hash(i + salt))
    quad.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4))
    quad.instanceCount = count
    return quad
  }

  // ---- Exhaust: one draw call for the pack and both boots
  const jets = nozzles.length + legs.length
  const plumeShape = new T.CylinderGeometry(1, 1, 1, low ? 8 : 14, 1).translate(0, -0.5, 0)
  const power = new T.InstancedBufferAttribute(new Float32Array(jets), 1)
  power.setUsage(T.DynamicDrawUsage)
  plumeShape.setAttribute('power', power)
  plumeShape.setAttribute(
    'seed',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: jets }, (_, i) => hash(i)),
      1,
    ),
  )
  const wind = { value: new T.Vector3() }
  const plumeSkin = luminous({ time, tint: color, wind }, plumeVertex, plumeFragment)
  plumeSkin.defines = { STEPS: low ? 6 : 14 }
  const plume = new T.InstancedMesh(plumeShape, plumeSkin, jets)
  plume.instanceMatrix.setUsage(T.DynamicDrawUsage)
  plume.frustumCulled = false
  plume.renderOrder = 6
  plume.visible = false
  plume.layers.enable(ROBOT)
  scene.add(plume)

  // ---- Flight path: two ribbons and the sparks they shed share one history
  const points = low ? 18 : 36,
    interval = 0.9 / points
  const path = Array.from({ length: points * 2 }, () => new T.Vector4())
  const trail = { tint: color, time, width: { value: 0.1 }, path: { value: path } }
  const strand: number[] = [],
    index: number[] = []
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < points; i++) {
      const n = strand.length / 3
      strand.push(i / (points - 1), -1, r, i / (points - 1), 1, r)
      if (i < points - 1) index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
    }
  const band = new T.BufferGeometry()
  band.setAttribute('strand', new T.Float32BufferAttribute(strand, 3))
  band.setAttribute('position', new T.BufferAttribute(new Float32Array(strand.length), 3))
  band.setIndex(index)
  const ribbonSkin = luminous(trail, ribbonVertex, ribbonFragment, T.DoubleSide)
  const sparkSkin = luminous(trail, sparkVertex, sparkFragment)
  ribbonSkin.defines = { POINTS: points }
  sparkSkin.defines = { POINTS: points }
  const ribbon = place(band, ribbonSkin, 4)
  const sparks = place(quads(low ? 22 : 64, 5), sparkSkin, 5)

  // ---- Landing
  const age = { value: 9 },
    water = { value: 0 },
    gold = { value: 0 },
    burstScale = { value: 1 }
  const ring = place(
    new T.PlaneGeometry(1, 1),
    luminous({ age, tint: color }, flatVertex, ringFragment, T.DoubleSide),
    3,
  )
  const burst = place(
    quads(low ? 26 : 90, 211),
    luminous({ age, water, gold, scale: burstScale, tint: color }, burstVertex, burstFragment),
    7,
  )

  // ---- Helmet
  const helmet = new T.Group()
  head.add(helmet)
  const radius = 1.65,
    squash = 0.89,
    seat = -1.05
  const bubble = new T.SphereGeometry(
    radius,
    low ? 32 : 56,
    low ? 20 : 36,
    0,
    Math.PI * 2,
    0,
    Math.acos(seat / (radius * squash)),
  ).scale(1, squash, 1)
  const clarity = { value: 0 }
  const glassUniforms = { tint: color, amount: clarity }
  for (const side of [T.BackSide, T.FrontSide]) {
    const dome = new T.Mesh(bubble, luminous(glassUniforms, glassVertex, glassFragment, side))
    dome.renderOrder = side === T.BackSide ? 8 : 9
    helmet.add(dome)
  }
  const lathe = (profile: [number, number][]) =>
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      low ? 36 : 72,
    )
  const collar = lathe([
    [1.02, -1.2],
    [1.17, -1.19],
    [1.225, -1.14],
    [1.225, -1.07],
    [1.19, -1.03],
    [1.13, -1.02],
    [1.1, -1.05],
  ])
  const gasket = mergeGeometries([
    lathe([
      [1.13, -1.03],
      [1.17, -1],
      [1.14, -0.97],
      [1.1, -0.99],
    ]),
    lathe([
      [0.9, -1.16],
      [1.03, -1.21],
      [1.03, -1.17],
    ]),
  ])
  const accent = lathe([
    [1.222, -1.135],
    [1.24, -1.12],
    [1.24, -1.09],
    [1.222, -1.075],
  ])
  const metal: [T.BufferGeometry, T.Material][] = [
    [collar, shell],
    [gasket, rubber],
    [accent, paint],
  ]
  for (const [geometry, material] of metal) {
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = material !== paint
    helmet.add(mesh)
  }
  helmet.visible = false

  // ---- Pulses to the agent
  const phase = { value: 0 },
    strength = { value: 0 },
    ray = { value: new T.Color() },
    ratio = { value: 4 }
  const beam = place(
    new T.PlaneGeometry(1, 1).translate(0.5, 0, 0),
    luminous({ phase, amount: strength, ratio, tint: ray }, flatVertex, beamFragment),
    7,
  )

  const matrix = new T.Matrix4(),
    size = new T.Vector3(),
    point = new T.Vector3(),
    velocity = new T.Vector3(),
    previous = new T.Vector3(),
    impact = new T.Vector3(),
    along = new T.Vector3(),
    across = new T.Vector3(),
    face = new T.Vector3()
  const heads = [new T.Vector3(), new T.Vector3()]
  let thrust = 0,
    boots = 0,
    clock = 0,
    heat = 0,
    lastLanded = Infinity,
    fresh = true

  function exhaust(unit: number) {
    plume.visible = thrust > 0.01 || boots > 0.01
    if (!plume.visible) return
    for (let i = 0; i < jets; i++) {
      const boot = i - nozzles.length,
        source = boot < 0 ? nozzles[i] : legs[boot].ankle,
        level = boot < 0 ? thrust : boots
      source.updateWorldMatrix(true, false)
      matrix.copy(source.matrixWorld)
      if (boot >= 0) matrix.multiply(sole)
      const flicker = 1 + 0.07 * Math.sin(time.value * 47 + i * 2.1) * level
      if (boot < 0) size.set(0.5, (0.3 + 2.1 * level) * flicker, 0.5)
      else size.set(0.62, (0.42 + 0.85 * level) * flicker, 0.62)
      matrix.scale(size)
      plume.setMatrixAt(i, matrix)
      power.setX(i, level)
    }
    plume.instanceMatrix.needsUpdate = true
    power.needsUpdate = true
    wind.value
      .copy(velocity)
      .multiplyScalar(-0.035)
      .clampLength(0, unit * 0.5)
  }

  // Halfway to the body, so a turning torso does not whip the trail around.
  function origin(nozzle: T.Object3D) {
    point.set(0, -0.35, 0).applyMatrix4(nozzle.matrixWorld).lerp(root.position, 0.45)
  }
  function remember(dt: number, unit: number, dive: number) {
    for (let r = 0; r < 2; r++) {
      const nozzle = nozzles[r ? nozzles.length - 1 : 0] ?? root
      nozzle.updateWorldMatrix(true, false)
      origin(nozzle)
      const start = r * points
      if (fresh) {
        for (let i = 0; i < points; i++) path[start + i].set(point.x, point.y, point.z, 0)
        heads[r].copy(point)
      }
    }
    clock += dt
    const shift = Math.min(points, Math.floor(clock / interval))
    clock -= shift * interval
    if (clock > interval) clock = 0
    for (let r = 0; r < 2; r++) {
      const nozzle = nozzles[r ? nozzles.length - 1 : 0] ?? root,
        start = r * points
      origin(nozzle)
      if (shift > 0)
        for (let i = points - 1; i > 0; i--) {
          const p = path[start + i]
          if (i > shift) p.copy(path[start + i - shift])
          else {
            // Fill the gap left by a long frame along the straight line it covered.
            const k = i / (shift + 1)
            p.set(
              point.x + (heads[r].x - point.x) * k,
              point.y + (heads[r].y - point.y) * k,
              point.z + (heads[r].z - point.z) * k,
              heat,
            )
          }
        }
      path[start].set(point.x, point.y, point.z, heat)
      heads[r].copy(point)
      // In the tunnel the world rushes past, so the wake streams towards the camera.
      for (let i = 1; i < points; i++) {
        path[start + i].z += dive * 10 * dt
        path[start + i].y -= unit * 0.12 * dt
      }
    }
    trail.width.value = root.scale.x * (0.22 - 0.07 * dive)
  }

  return {
    update(input) {
      const { still, unit, progress } = input,
        dt = still ? 0 : clamp(input.dt),
        scale = root.scale.x
      time.value = still ? 0 : input.t % 1000
      tint.copy(input.tint)
      if (root.position.distanceTo(previous) > unit * 4) fresh = true
      if (fresh || still) velocity.set(0, 0, 0)
      else if (dt > 0) {
        point
          .copy(root.position)
          .sub(previous)
          .multiplyScalar(1 / dt)
        velocity.lerp(point, 1 - Math.exp(-dt * 12))
      }
      previous.copy(root.position)

      const push = still ? 0 : clamp((input.energy - 0.16) / 0.74),
        hover =
          0.2 * clamp(input.energy / 0.1) * (1 - input.dive) + 0.5 * push * (1 - 0.7 * input.dive)
      const chase = (from: number, to: number) =>
        still || fresh ? to : from + (to - from) * (1 - Math.exp(-dt * (to > from ? 15 : 6)))
      thrust = chase(thrust, push)
      boots = chase(boots, hover)
      // Only real travel draws a wake; tricks on the spot do not.
      const rush = clamp(Math.abs(input.speed) * 2.2 + input.dive)
      heat = clamp((thrust - 0.12) * 1.5) * rush
      exhaust(unit)
      remember(dt, unit, input.dive)
      let warm = 0
      for (let i = 0; i < points; i += 3) warm = Math.max(warm, path[i].w)
      ribbon.visible = sparks.visible = !still && Math.max(warm, heat) > 0.01

      if (!still && input.landed < lastLanded && input.landed < 0.3) impact.copy(root.position)
      lastLanded = still ? Infinity : input.landed
      age.value = input.landed
      ring.visible = !still && input.landed < 0.95 && input.dive < 0.2
      burst.visible = !still && input.landed < 1.7 && [2, 3, 9].includes(input.chapter)
      if (ring.visible || burst.visible) {
        // The robot is still gliding into place while the wave leaves.
        impact.lerp(root.position, input.landed < 0.3 ? 1 - Math.exp(-dt * 14) : 0)
        point.copy(impact)
        point.y -= 1.72 * scale
        ring.position.copy(point)
        ring.rotation.set(-1.2, 0, 0)
        ring.scale.setScalar(5.4 * scale)
        burst.position.copy(point)
        burstScale.value = scale
        water.value = input.chapter === 3 ? 1 : 0
        gold.value = input.chapter === 9 ? 1 : 0
        if (burst.geometry instanceof T.InstancedBufferGeometry)
          burst.geometry.instanceCount = low ? (gold.value ? 26 : 16) : gold.value ? 90 : 38
      }

      const space = ease(progress - 12)
      helmet.visible = space > 0.01
      // Drops over the head and seats with a slight overshoot.
      const v = space - 1
      helmet.scale.setScalar(Math.max(0.01, 1 + v * v * (2.1 * v + 1.1)))
      helmet.position.y = 0.9 * (1 - space)
      clarity.value = ease(space * 1.4)

      const agent = ease(1 - Math.abs(progress - 11) * 4),
        { link } = input
      strength.value = Math.max(agent, link.power)
      beam.visible = strength.value > 0.01
      if (beam.visible) {
        const aiming = link.power > agent
        const { wrist } = arms[aiming ? link.arm : 1]
        wrist.updateWorldMatrix(true, false)
        point.set(0, -0.34, 0).applyMatrix4(wrist.matrixWorld)
        ray.value.copy(aiming ? link.tint : tint)
        if (aiming) ray.value.multiplyScalar(1.6)
        // Stop at the surface of the logo.
        if (aiming) along.subVectors(link.at, point).multiplyScalar(0.88)
        else along.set(Math.max(scale, root.position.x + 5.4 * scale - point.x), 0, 0)
        const length = Math.max(0.01, along.length())
        along.divideScalar(length)
        // Turn the strip along the ray, keeping its face towards the camera.
        face.set(0, 0, 1).addScaledVector(along, -along.z).normalize()
        beam.quaternion.setFromRotationMatrix(
          matrix.makeBasis(along, across.crossVectors(face, along), face),
        )
        beam.position.copy(point)
        // The small conductor needs a bolder ray than the full-size robot.
        const girth = (aiming ? 2.7 : 1.15) * scale
        beam.scale.set(length, girth, 1)
        ratio.value = length / girth
        phase.value = still ? 0.55 : fract(input.t / pulsePeriod)
      }
      fresh = false
    },
    dispose() {
      for (const mesh of [plume, ribbon, sparks, ring, burst, beam]) {
        mesh.removeFromParent()
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      plume.dispose()
      helmet.removeFromParent()
      for (const mesh of helmet.children as T.Mesh<T.BufferGeometry, T.Material>[]) {
        mesh.geometry.dispose()
        if (mesh.material instanceof T.ShaderMaterial) mesh.material.dispose()
      }
    },
  }
}
// Exhaust of a boot leaves through its sole.
const sole = new T.Matrix4().makeTranslation(0, -0.13, 0.05)
