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
  glaze,
  hash,
  light,
  place,
  smooth,
  steel,
  tile,
  titanium,
} from './pipeline'

const bpm = 112
const rpm = 33.333
const flat = -Math.PI / 2
const pivot = new T.Vector3(1.5, 0.3, -0.92)
const platter = { x: -0.44, z: 0, y: 0.2, r: 1.36 }

// Kick on every beat, snare on two and four, hats in between; `band` 0 is bass, 1 is air.
function level(beat: number, band: number, seed: number) {
  const kick = Math.exp(-(((beat % 1) + 1) % 1) * 5.2)
  const snare = Math.exp(-((((beat + 1) % 2) + 2) % 2) * 4.4)
  const hat = Math.exp(-((((beat * 2) % 1) + 1) % 1) * 3.4)
  const low = Math.exp(-((band - 0.05) ** 2) * 14),
    mid = Math.exp(-((band - 0.45) ** 2) * 16),
    high = Math.exp(-((band - 0.95) ** 2) * 9)
  const melody = 0.5 + 0.5 * Math.sin(beat * 1.31 + seed * 5.1) * Math.sin(beat * 0.47 + band * 7)
  return clamp(
    (0.72 + 0.4 * kick) *
      (low * (0.25 + 0.75 * kick) +
        mid * (0.18 + 0.5 * melody + 0.32 * snare) +
        high * (0.12 + 0.3 * hat + 0.22 * melody)),
  )
}

// Vinyl keeps the standard lighting (so the arm and robot cast on it) and adds the anisotropic
// highlight of circular grooves, which stays fixed to the lights while the disc turns.
function vinylMaterial(tint: T.IUniform<T.Color>, turn: T.IUniform<number>) {
  const material = new T.MeshStandardMaterial({ color: '#030408', roughness: 0.5, metalness: 0 })
  const sweep = { value: 0 }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { discTint: tint, discTurn: turn, sweep })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDisc;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDisc = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vDisc;
        uniform vec3 discTint;
        uniform float discTurn, sweep;
        uniform mat4 modelMatrix;
        float grain(float n) { return fract(sin(n * 91.7) * 4375.85); }
        float noise(float x) {
          float i = floor(x);
          return mix(grain(i), grain(i + 1.0), smoothstep(0.0, 1.0, x - i));
        }
        float strand(vec3 T_, vec3 L, vec3 V, float power) {
          float d = dot(T_, normalize(L + V));
          return pow(max(0.0, 1.0 - d * d), power);
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        float r = length(vDisc.xz);
        float angle = atan(vDisc.z, vDisc.x + 1e-5);
        float turned = angle + discTurn;
        float groove = smoothstep(0.445, 0.47, r) * smoothstep(1.3, 1.285, r);
        // Wider silent bands between the tracks.
        float gap = 1.0;
        gap *= 1.0 - 0.85 * smoothstep(0.011, 0.005, abs(r - 0.66));
        gap *= 1.0 - 0.85 * smoothstep(0.011, 0.005, abs(r - 0.83));
        gap *= 1.0 - 0.85 * smoothstep(0.011, 0.005, abs(r - 1.02));
        gap *= 1.0 - 0.85 * smoothstep(0.011, 0.005, abs(r - 1.17));
        // Micro-grooves fade out before they reach the pixel grid.
        float footprint = fwidth(r);
        float fine = mix(noise(r * 420.0), 0.5, smoothstep(0.0006, 0.0022, footprint));
        float broad = mix(noise(r * 96.0), 0.5, smoothstep(0.003, 0.010, footprint));
        vec3 tangent = normalize(vec3(-vDisc.z, 0.0, vDisc.x + 1e-5));
        vec3 wide = normalize((viewMatrix * modelMatrix * vec4(tangent, 0.0)).xyz);
        vec3 eye = normalize(vViewPosition);
        vec3 lampA = normalize(vec3(-0.55 + 0.35 * sin(sweep), 0.75, 0.25));
        vec3 lampB = normalize(vec3(0.7, 0.5, -0.55 + 0.3 * cos(sweep * 0.7)));
        float wobble = 0.82 + 0.36 * noise(turned * 3.0 + r * 2.0 + 20.0);
        float a = strand(wide, lampA, eye, 190.0) + strand(wide, lampA, eye, 22.0) * 0.1;
        float b = strand(wide, lampB, eye, 120.0) + strand(wide, lampB, eye, 16.0) * 0.07;
        float grooves = groove * gap * (0.35 + 0.8 * fine + 0.4 * broad);
        // A breath of diffraction at the flanks of the highlight.
        vec3 prism = 0.5 + 0.5 * cos(6.2831 * (r * 3.2 + a * 0.7 + vec3(0.0, 0.33, 0.67)));
        vec3 sheen = mix(vec3(0.95, 0.98, 1.0), prism, 0.28) * a * 0.62;
        sheen += mix(discTint, vec3(1.0), 0.05) * b * 0.62;
        outgoingLight *= 1.0 - 0.72 * groove;
        outgoingLight += sheen * grooves * wobble;
        outgoingLight *= mix(1.0, 0.72, groove * (1.0 - gap));

        // Centre label: two-tone split so the rotation reads.
        float aa = max(footprint, 0.002);
        float label = smoothstep(0.415 + aa, 0.415 - aa, r);
        vec2 q = vec2(cos(turned), sin(turned)) * r;
        vec3 paper = discTint * 0.42 + 0.03;
        paper = mix(paper, vec3(0.8, 0.84, 0.9), smoothstep(-aa, aa, q.y - 0.055));
        float hoop = smoothstep(aa, -aa, abs(r - 0.345) - 0.006);
        paper = mix(paper, vec3(0.02, 0.03, 0.05), hoop);
        float dotted = smoothstep(aa, -aa, length(q - vec2(0.0, -0.2)) - 0.055);
        paper = mix(paper, vec3(0.9), dotted);
        float shade = 0.35 + 0.65 * clamp(dot(reflectedLight.directDiffuse, vec3(20.0)), 0.0, 1.0);
        outgoingLight = mix(outgoingLight, paper * shade * 0.85, label);
        #include <opaque_fragment>`,
      )
  }
  return { material, sweep }
}

export const record: SetFactory = (kit, low) => {
  const group = new T.Group()
  group.name = 'Music Together'
  const stage = kit.group(group)
  stage.scale.setScalar(0.94)
  const tint = { value: new T.Color('#fe8ac6') }
  const beatGlow = { value: 1 }
  const solid = finished(tint)
  const pulsing = finished(tint, beatGlow)

  const table = kit.group(stage, 0, -1.42, 0)
  table.name = 'Turntable'
  const deck = kit.part(
    table,
    fuse([
      finish(place(tile(4.1, 3.06, 0.2, 0.34, 0.07, 10), 0, 0, 0, [flat, 0, 0]), ceramic),
      finish(place(tile(3.86, 2.82, 0.03, 0.26, 0.012, 10), 0, 0.105, 0, [flat, 0, 0]), titanium),
      finish(place(tile(3.7, 2.66, 0.16, 0.26, 0.05, 8), 0, -0.14, 0, [flat, 0, 0]), titanium),
      // Well the platter turns in.
      finish(place(drum(platter.r + 0.07, 0.03, 0.01, 72), platter.x, 0.12, 0), glaze),
      ...[-1.6, 1.6].flatMap((x) =>
        [-1.05, 1.05].map((z) => finish(place(drum(0.2, 0.16, 0.05, 24), x, -0.27, z), titanium)),
      ),
      // Tonearm base, pitch fader and controls.
      finish(place(drum(0.27, 0.1, 0.03, 32), pivot.x, 0.16, pivot.z), steel),
      finish(place(drum(0.17, 0.14, 0.03, 32), pivot.x, 0.24, pivot.z), titanium),
      finish(place(tile(0.09, 0.95, 0.02, 0.04, 0.008), 1.62, 0.125, 0.62, [flat, 0, 0]), glaze),
      finish(place(tile(0.24, 0.13, 0.09, 0.04, 0.02), 1.62, 0.16, 0.5, [flat, 0, 0]), ceramic),
      finish(place(drum(0.13, 0.07, 0.025, 32), 1.2, 0.15, 1.12), steel),
      finish(place(drum(0.09, 0.05, 0.02, 32), -1.72, 0.14, 1.2), steel),
    ]),
    solid,
  )
  deck.castShadow = deck.receiveShadow = true
  const strip = kit.part(
    table,
    fuse([
      finish(place(tile(3.1, 0.03, 0.02, 0.014, 0.004), 0, -0.02, 1.53), light(1.25)),
      finish(
        place(new T.TorusGeometry(platter.r + 0.075, 0.012, 6, 90), platter.x, 0.135, 0, [
          flat,
          0,
          0,
        ]),
        light(1.1),
      ),
      finish(
        place(new T.TorusGeometry(0.1, 0.01, 6, 32), 1.2, 0.187, 1.12, [flat, 0, 0]),
        light(1.2),
      ),
      finish(place(new T.SphereGeometry(0.022, 10, 8), 1.62, 0.21, 0.5), light(1.5)),
    ]),
    pulsing,
  )
  strip.name = 'Deck lights'

  const spinner = kit.group(table, platter.x, platter.y, platter.z)
  const rim: T.BufferGeometry[] = [
    finish(drum(platter.r, 0.13, 0.03, low ? 64 : 96), steel),
    finish(place(drum(platter.r - 0.03, 0.03, 0.01, 72), 0, 0.07, 0), glaze),
  ]
  const studs = low ? 36 : 72
  for (let i = 0; i < studs; i++) {
    const a = (i / studs) * Math.PI * 2
    rim.push(
      finish(
        place(
          new T.SphereGeometry(0.02, 8, 6),
          Math.cos(a) * platter.r,
          0,
          Math.sin(a) * platter.r,
          [0, Math.PI / 2 - a, 0],
        ),
        light(i % 6 ? 0.5 : 1.5),
      ),
    )
  }
  const wheel = kit.part(spinner, fuse(rim), solid)
  wheel.castShadow = wheel.receiveShadow = true
  const turn = { value: 0 }
  const { material: vinyl, sweep } = vinylMaterial(tint, turn)
  const disc = kit.part(table, drum(1.31, 0.035, 0.012, low ? 72 : 128), vinyl, platter.x, 0.305)
  disc.receiveShadow = true
  const spindle = kit.part(
    table,
    fuse([
      finish(place(drum(0.03, 0.14, 0.012, 16), 0, 0.05, 0), steel),
      finish(place(drum(0.055, 0.03, 0.01, 20), 0, 0.01, 0), steel),
    ]),
    solid,
    platter.x,
    0.32,
  )
  spindle.castShadow = true

  // Modelled along +Z from the pivot; the yaw that puts the stylus on a radius is solved below.
  const reach = 1.78
  const arm = kit.group(table, pivot.x, 0.44, pivot.z)
  const tube = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, -0.1),
    new T.Vector3(0, 0.01, 0.5),
    new T.Vector3(0.07, 0.01, 1.05),
    new T.Vector3(0, 0, 1.55),
  ])
  const wand = kit.part(
    arm,
    fuse([
      finish(new T.TubeGeometry(tube, 28, 0.027, 10), steel),
      finish(place(drum(0.115, 0.24, 0.03, 28), 0, 0, -0.3, [Math.PI / 2, 0, 0]), titanium),
      finish(place(drum(0.118, 0.04, 0.012, 28), 0, 0, -0.2, [Math.PI / 2, 0, 0]), steel),
      finish(place(tile(0.2, 0.16, 0.16, 0.05, 0.03), 0, 0, 0), steel),
      finish(place(tile(0.17, 0.33, 0.045, 0.05, 0.015), 0, -0.012, 1.63, [flat, 0, 0]), ceramic),
      finish(place(tile(0.12, 0.2, 0.08, 0.03, 0.015), 0, -0.06, 1.68, [flat, 0, 0]), titanium),
      finish(place(new T.SphereGeometry(0.02, 10, 8), 0, -0.085, 1.79), light(1.8)),
      finish(
        place(new T.CylinderGeometry(0.008, 0.008, 0.2, 6), 0.12, 0.02, 1.7, [0, 0, 1.2]),
        steel,
      ),
    ]),
    solid,
  )
  wand.castShadow = true
  const bearing = Math.atan2(platter.x - pivot.x, platter.z - pivot.z)
  const span = Math.hypot(platter.x - pivot.x, platter.z - pivot.z)
  const yawAt = (radius: number) =>
    bearing + Math.acos(clamp((span ** 2 + reach ** 2 - radius ** 2) / (2 * span * reach), -1, 1))

  // Spectrum: a crown of capsules round the back of the deck, bass in the middle.
  const count = low ? 25 : 47
  const bar = tile(0.066, 1, 0.066, 0.032, 0.03, low ? 2 : 4)
  bar.translate(0, 0.5, 0)
  const energy = new T.InstancedBufferAttribute(new Float32Array(count), 1)
  bar.setAttribute('energy', energy)
  const barMaterial = new T.ShaderMaterial({
    uniforms: { tint },
    vertexShader: `
      attribute float energy;
      varying float vUp, vEnergy, vFace;
      void main() {
        vUp = position.y;
        vEnergy = energy;
        vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vFace = normalize(normalMatrix * mat3(instanceMatrix) * normal).z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      varying float vUp, vEnergy, vFace;
      uniform vec3 tint;
      void main() {
        vec3 low = tint * tint * 0.06;
        vec3 high = tint * tint * 0.3 + tint * (0.25 + vEnergy * 1.3);
        vec3 color = mix(low, high, pow(clamp(vUp, 0.0, 1.0), 1.6));
        color *= 0.45 + 0.55 * clamp(vFace, 0.0, 1.0);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const bars = new T.InstancedMesh(bar, barMaterial, count)
  bars.frustumCulled = false
  const crown = kit.group(stage, 0, -1.36, 0)
  crown.add(bars)
  // The crown stands on a slim rail hugging the deck.
  const sleeper = new T.CatmullRomCurve3(
    Array.from({ length: 25 }, (_, i) => {
      const a = (i / 12 - 1) * 1.56
      return new T.Vector3(Math.sin(a) * 2.14, -0.03, -Math.cos(a) * 1.66 - 0.12)
    }),
  )
  const rail = kit.part(crown, finish(new T.TubeGeometry(sleeper, 80, 0.045, 8), titanium), solid)
  rail.receiveShadow = true

  // Listeners: little helmets wearing headphones, nodding to the same beat.
  const listeners = [
    [-1.72, 0.42, -0.2, 0.42, '#c3ccdb'],
    [1.74, 0.56, -0.35, -0.42, '#c3ccdb'],
    [-1.5, 1.55, -0.75, 0.3, '#2a3348'],
    [1.52, 1.66, -0.8, -0.3, '#2a3348'],
  ] as const
  const helmet = (color: string) =>
    fuse([
      finish(tile(0.5, 0.4, 0.36, 0.17, 0.16, low ? 4 : 7), { ...ceramic, color }),
      finish(place(tile(0.4, 0.29, 0.06, 0.12, 0.028, 7), 0, 0, 0.165), glaze),
      ...[-1, 1].flatMap((s) => [
        finish(place(tile(0.042, 0.095, 0.02, 0.02, 0.008, 4), s * 0.078, 0.005, 0.2), light(1.5)),
        finish(
          place(drum(0.115, 0.085, 0.03, 24), s * 0.272, -0.01, 0, [0, 0, Math.PI / 2]),
          titanium,
        ),
        finish(
          place(new T.TorusGeometry(0.075, 0.012, 6, 28), s * 0.318, -0.01, 0, [0, Math.PI / 2, 0]),
          light(1.1),
        ),
      ]),
      finish(place(new T.TorusGeometry(0.272, 0.024, 8, 32, Math.PI), 0, 0.01, 0), titanium),
    ])
  const friends = listeners.slice(0, low ? 2 : 4).map(([x, y, z, yaw, color], i) => {
    const mesh = kit.part(kit.group(stage, x, y, z), helmet(color), solid)
    mesh.castShadow = true
    mesh.parent!.rotation.y = yaw
    return { mesh, i }
  })

  // Notes drift up from the record.
  const noteCount = low ? 4 : 6
  const note = fuse([
    place(new T.SphereGeometry(0.055, 14, 10).scale(1.25, 0.9, 0.7), 0, 0, 0, [0, 0, 0.35]),
    place(new T.CapsuleGeometry(0.013, 0.25, 3, 8), 0.066, 0.15, 0),
    place(new T.CapsuleGeometry(0.016, 0.1, 3, 8), 0.106, 0.245, 0, [0, 0, 0.75]),
  ])
  const notes = new T.InstancedMesh(
    note,
    new T.MeshBasicMaterial({ transparent: true, toneMapped: false }),
    noteCount,
  )
  notes.frustumCulled = false
  stage.add(notes)
  const noteColor = (notes.material as T.MeshBasicMaterial).color
  const dummy = new T.Object3D()

  return {
    group,
    update({ t, still, amount, travel, depth, follow, tint: color }) {
      group.visible = amount > 0.002
      tint.value.copy(color)
      const now = still ? 4.02 : t
      const beat = (now * bpm) / 60
      const kick = Math.exp(-(((beat % 1) + 1) % 1) * 5.2)
      beatGlow.value = 0.75 + (still ? 0.25 : 0.55 * kick)
      stage.rotation.set(
        travel * 0.12,
        follow * 0.08 + (depth - 0.5) * 0.12 + (still ? 0 : Math.sin(t * 0.4) * 0.05),
        0,
      )
      const deckIn = arrive(amount, 0, 0.55, 1.2)
      table.scale.setScalar(Math.max(0.0001, deckIn))
      table.position.y = -1.42 - (1 - deckIn) * 0.9
      table.rotation.set(0.6 + (1 - deckIn) * 0.5, -0.12, 0)
      crown.rotation.copy(table.rotation)

      const drop = arrive(amount, 0.22, 0.4, 1.3)
      spinner.position.y = platter.y + (1 - drop) * 0.7
      spinner.scale.setScalar(Math.max(0.0001, drop))
      disc.position.y = 0.305 + (1 - drop) * 1.05
      disc.scale.setScalar(Math.max(0.0001, drop))
      spindle.scale.setScalar(Math.max(0.0001, drop))
      // Playing starts with the needle, so the disc is slower while the scene assembles.
      const angle = ((now * rpm) / 60) * Math.PI * 2 + (1 - amount) * 5
      spinner.rotation.y = -angle
      turn.value = angle % (Math.PI * 2)
      sweep.value = still ? 0.4 : t * 0.5

      const cue = smooth((amount - 0.55) / 0.4)
      const side = still ? 0.35 : (((now / 46) % 1) + 1) % 1
      const radius = 1.24 - 0.68 * smooth(side / 0.94) + 0.68 * smooth((side - 0.94) / 0.06)
      const lifted = Math.max(1 - cue, side > 0.93 ? Math.sin(((side - 0.93) / 0.07) * Math.PI) : 0)
      arm.rotation.set(
        -0.13 * lifted + 0.022 + (still ? 0 : 0.0035 * Math.sin(angle * 2)),
        T.MathUtils.lerp(-0.05, yawAt(radius), cue),
        0,
        'YXZ',
      )
      arm.scale.setScalar(Math.max(0.0001, arrive(amount, 0.3, 0.3)))

      for (let i = 0; i < count; i++) {
        const u = (i / (count - 1)) * 2 - 1,
          band = Math.abs(u),
          a = u * 1.5
        const grown = arrive(amount, 0.42 + band * 0.24, 0.32, 1.5)
        const v = level(beat - band * 0.12, band, hash(i))
        dummy.position.set(Math.sin(a) * 2.14, 0, -Math.cos(a) * 1.66 - 0.12)
        dummy.rotation.set(-0.42, -a * 0.6, 0)
        const foot = Math.max(0.0001, Math.min(1, grown * 3))
        dummy.scale.set(foot, Math.max(0.0001, (0.07 + v * (0.5 + 0.5 * band)) * grown), foot)
        dummy.updateMatrix()
        bars.setMatrixAt(i, dummy.matrix)
        energy.setX(i, v)
      }
      bars.instanceMatrix.needsUpdate = energy.needsUpdate = true

      for (const { mesh, i } of friends) {
        const come = arrive(amount, 0.4 + i * 0.08, 0.34, 2)
        const nod = still ? 0.2 : Math.exp(-((((beat - i * 0.06) % 1) + 1) % 1) * 4)
        mesh.scale.setScalar(Math.max(0.0001, come * (i > 1 ? 0.95 : 1.2)))
        mesh.position.set(0, (still ? 0 : Math.sin(t * 0.9 + i * 2.1) * 0.05) - nod * 0.035, 0)
        mesh.rotation.set(
          nod * 0.2 - 0.04,
          (1 - come) * 3,
          still ? 0.06 : Math.sin(beat * Math.PI * 0.5 + i) * 0.09,
        )
      }

      noteColor.copy(color).lerp(kit.shine.color, 0.08).multiplyScalar(1.1)
      for (let i = 0; i < noteCount; i++) {
        const life = (((now * 0.16 + i / noteCount) % 1) + 1) % 1
        const way = i % 2 ? 1 : -1
        const swell = Math.sin(Math.PI * Math.min(1, life * 1.06)) ** 0.6
        dummy.position.set(
          way * (0.5 + life * (0.62 + hash(i) * 0.35)) + Math.sin(life * 9 + i) * 0.07,
          -0.95 + life * (1.9 + hash(i + 4) * 0.5),
          0.5 - life * 0.9,
        )
        dummy.rotation.set(0, Math.sin(life * 6 + i) * 0.5, Math.sin(life * 8 + i * 2) * 0.22)
        dummy.scale.setScalar(Math.max(0.0001, swell * smooth((amount - 0.6) / 0.4)))
        dummy.updateMatrix()
        notes.setMatrixAt(i, dummy.matrix)
      }
      notes.instanceMatrix.needsUpdate = true
    },
  }
}
