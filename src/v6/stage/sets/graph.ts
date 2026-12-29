import * as T from 'three'
import type { SetFactory } from '../types'
import {
  arrive,
  ceramic,
  clamp,
  finish,
  finished,
  fuse,
  glaze,
  hash,
  light,
  place,
  smooth,
  tile,
} from './pipeline'

type Node = {
  kind: number // 0 package cube, 1 file card, 2 function sphere
  parent: number
  home: T.Vector3
  at: T.Vector3
  size: number
  order: number // 0..1 distance from the root, drives the build-in
  heat: number
}
// Packages in depth round the robot: x, y, z, size, number of files. Uneven on purpose, a few
// heavy modules in front and light ones far behind.
const packages = [
  [-1.72, 1.22, 0.75, 0.5, 3],
  [1.5, 1.72, -1.5, 0.36, 2],
  [2.02, -0.2, 0.65, 0.45, 3],
  [0.82, -1.86, 1.15, 0.4, 2],
  [-1.42, -1.42, -0.35, 0.42, 2],
  [-0.5, 2.05, -2.5, 0.32, 1],
]
const contact = [0.48, 0.56, 0.85] // node radius at which a wire attaches, by kind
const seconds = 3.4 // time each path stays lit

function layout(low: boolean) {
  const nodes: Node[] = []
  const add = (kind: number, parent: number, home: T.Vector3, size: number, order: number) =>
    nodes.push({ kind, parent, home, at: new T.Vector3(), size, order, heat: 0 }) - 1
  packages.forEach(([x, y, z, size, count], p) => {
    const files = low ? 1 : count
    const cube = add(0, -1, new T.Vector3(x, y, z), size, p * 0.07)
    const outward = Math.atan2(y, x)
    for (let f = 0; f < files; f++) {
      const seed = p * 7 + f
      const a = outward + (f - (files - 1) / 2) * 1.12 + (hash(seed) - 0.5) * 0.4
      const reach = 0.56 + size * 0.75 + hash(seed + 60) * 0.22
      const file = add(
        1,
        cube,
        new T.Vector3(
          clamp(x + Math.cos(a) * reach, -2.5, 2.5),
          clamp(y + Math.sin(a) * reach, -2.2, 2.3),
          z + (hash(seed + 90) - 0.55) * 1.3,
        ),
        size * (0.74 + hash(seed + 30) * 0.34),
        p * 0.07 + 0.2,
      )
      const calls = low || f % 3 === 1 ? 1 : 2
      for (let c = 0; c < calls; c++) {
        const from = nodes[file].home,
          b = a + (c - (calls - 1) / 2) * 2.2 + (hash(file * 3 + c) - 0.5) * 0.9,
          out = 0.51 + hash(file * 19 + c) * 0.2
        add(
          2,
          file,
          new T.Vector3(
            clamp(from.x + Math.cos(b) * out, -2.7, 2.7),
            clamp(from.y + Math.sin(b) * out, -2.5, 2.5),
            from.z + (hash(file * 13 + c) - 0.4) * 0.9,
          ),
          0.05 + hash(file * 17 + c) * 0.055,
          p * 0.07 + 0.36,
        )
      }
    }
  })
  return nodes
}

export const graph: SetFactory = (kit, low) => {
  const group = new T.Group()
  group.name = 'GenFlow graph'
  const stage = kit.group(group)
  stage.scale.setScalar(0.88)
  const tint = { value: new T.Color('#b7a0ff') }
  const nodes = layout(low)

  const shapes = [
    // Package: ceramic panels round a light core that shows through the seams.
    fuse([
      finish(tile(0.9, 0.9, 0.9, 0.2, 0.16, 5), light(0.8)),
      ...[0, 1, 2].flatMap((axis) =>
        [1, -1].map((s) =>
          finish(
            place(
              tile(0.72, 0.72, 0.09, 0.15, 0.04, 5),
              axis === 0 ? s * 0.45 : 0,
              axis === 1 ? s * 0.45 : 0,
              axis === 2 ? s * 0.45 : 0,
              axis === 0
                ? [0, (s * Math.PI) / 2, 0]
                : axis === 1
                  ? [(-s * Math.PI) / 2, 0, 0]
                  : [0, s > 0 ? 0 : Math.PI, 0],
            ),
            ceramic,
          ),
        ),
      ),
    ]),
    // File: a thick page with lines of code.
    fuse([
      finish(tile(0.94, 1.2, 0.12, 0.14, 0.04, 5), ceramic),
      finish(place(tile(0.8, 1.06, 0.02, 0.1, 0.008, 4), 0, 0, 0.056), glaze),
      ...[
        [0.36, 0.34, -0.14, 1],
        [0.24, 0.14, 0.02, 0.35],
        [0.42, -0.06, -0.02, 0.35],
        [0.3, -0.26, -0.08, 1],
      ].map(([w, y, x, glow]) =>
        finish(place(tile(w, 0.075, 0.03, 0.035, 0.012, 2), x, y, 0.075), light(glow)),
      ),
    ]),
    // Function: a small dark gem that lights up from inside.
    finish(new T.SphereGeometry(1, low ? 14 : 22, low ? 10 : 14), {
      color: '#39415c',
      rough: 0.16,
      metal: 0.55,
      glow: 0.55,
    }),
  ]
  const material = finished(tint, 'instance')
  const meshes = shapes.map((shape, kind) => {
    const count = nodes.filter((n) => n.kind === kind).length
    const power = new T.InstancedBufferAttribute(new Float32Array(count).fill(1), 1)
    shape.setAttribute('power', power)
    const mesh = new T.InstancedMesh(shape, material, count)
    // Per-instance colour is part of the shader, so it has to exist before the first build.
    mesh.setColorAt(0, new T.Color('#fff'))
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = kind < 2
    stage.add(mesh)
    return { mesh, power }
  })

  // Tree edges plus a few cross-package imports that pass behind the robot.
  const edges = nodes.flatMap((n, i) => (n.parent < 0 ? [] : [[n.parent, i]]))
  const roots = nodes.flatMap((n, i) => (n.kind ? [] : [i]))
  roots.forEach((r, i) => edges.push([r, roots[(i + 1) % roots.length]]))
  edges.push([roots[0], roots[2]], [roots[1], roots[4]], [roots[3], roots[5]])
  // Imports whose straight line would cross the robot swing far behind it.
  const bends = edges.map(([a, b]) => {
    const A = nodes[a],
      B = nodes[b]
    if (A.kind || B.kind) return 0.08
    const x = (A.home.x + B.home.x) / 2,
      y = (A.home.y + B.home.y) / 2
    return Math.abs(x) < 1 && Math.abs(y) < 1.6 ? 3.6 : 0.7
  })
  const link = (a: number, b: number) =>
    edges.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))
  const child = (i: number, nth = 0) => {
    const found = nodes.flatMap((n, j) => (n.parent === i ? [j] : []))
    return found[Math.min(nth, found.length - 1)]
  }
  // Each path runs from a leaf call through its file and package to another package's leaf.
  const paths = [
    [0, 1, 0],
    [2, 3, 1],
    [4, 5, 0],
    [1, 4, 1],
    [5, 0, 1],
    [3, 5, 0],
  ].map(([from, to, nth]) => {
    const a = roots[from],
      b = roots[to],
      fileA = child(a, nth),
      fileB = child(b, nth)
    return [child(fileA, nth), fileA, a, b, fileB, child(fileB, 1 - nth)]
  })
  const routes = paths.map((path) => path.slice(1).map((n, i) => link(path[i], n)))

  // Camera-facing ribbons bent in the vertex shader: one draw call for every edge.
  const strip = new T.InstancedBufferGeometry()
  const ribbon = new T.PlaneGeometry(1, 1, low ? 12 : 24, 1)
  strip.index = ribbon.index
  strip.setAttribute('position', ribbon.attributes.position)
  strip.instanceCount = edges.length
  const ends = [0, 1].map(
    () => new T.InstancedBufferAttribute(new Float32Array(edges.length * 3), 3),
  )
  const signal = new T.InstancedBufferAttribute(new Float32Array(edges.length * 4), 4)
  strip.setAttribute('from', ends[0])
  strip.setAttribute('to', ends[1])
  strip.setAttribute('state', signal) // pulse head, heat, growth, bend
  const wires = new T.Mesh(
    strip,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { tint },
      vertexShader: `
        attribute vec3 from, to;
        attribute vec4 state;
        varying vec2 vUv;
        varying vec4 vState;
        varying float vFar;
        vec3 path(float u) {
          vec3 middle = (from + to) * 0.5;
          vec3 bend = middle + vec3(-(to.y - from.y), to.x - from.x, 0.0) * 0.2;
          bend.z -= state.w;
          return mix(mix(from, bend, u), mix(bend, to, u), u);
        }
        void main() {
          float u = position.x + 0.5;
          vec4 here = modelViewMatrix * vec4(path(u), 1.0);
          vec4 next = modelViewMatrix * vec4(path(u + 0.02), 1.0);
          vec2 along = normalize(next.xy - here.xy + 1e-5);
          float width = 0.016 + state.y * 0.026;
          here.xy += vec2(-along.y, along.x) * position.y * width * 2.0;
          vUv = vec2(u, position.y * 2.0);
          vState = state;
          vFar = smoothstep(-15.5, -12.0, here.z);
          gl_Position = projectionMatrix * here;
        }`,
      fragmentShader: `
        varying vec2 vUv;
        varying vec4 vState;
        varying float vFar;
        uniform vec3 tint;
        void main() {
          if (vUv.x > vState.z) discard;
          float side = 1.0 - abs(vUv.y);
          float gap = vState.x - vUv.x;
          float pulse = (gap > 0.0 ? exp(-gap * 7.0) : exp(gap * 40.0)) * step(0.0, vState.x);
          pulse *= 0.55 + vState.y * 0.8;
          float body = smoothstep(0.0, 0.55, side);
          vec3 deep = tint * tint;
          vec3 color = mix(tint * 0.62, deep * 1.25, vState.y) + (tint + 0.25) * pulse * 1.8;
          float alpha = body * (0.5 + 0.4 * vFar + vState.y * 0.4 + pulse);
          gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  wires.frustumCulled = false
  wires.renderOrder = 1
  stage.add(wires)

  const dummy = new T.Object3D()
  const haze = new T.Color()
  const ray = new T.Vector3()
  const next = [0, 0, 0]
  return {
    group,
    update({ t, still, amount, travel, depth, follow, tint: color }) {
      group.visible = amount > 0.002
      tint.value.copy(color)
      const now = still ? seconds * 0.8 : Math.max(0, t)
      const yaw = still ? 0 : Math.sin(t * 0.21) * 0.34
      const swing = yaw + follow * 0.12 + (depth - 0.5) * 0.25,
        cos = Math.cos(swing),
        sin = Math.sin(swing)
      stage.rotation.set(travel * 0.14, 0, still ? 0 : Math.sin(t * 0.17) * 0.04)
      const active = Math.floor(now / seconds) % paths.length
      const phase = (now % seconds) / seconds
      const path = paths[active],
        route = routes[active]
      // The signal crosses five edges, holds, then fades before the next path starts.
      const front = still ? 9 : (phase / 0.62) * 5
      const fade = 1 - smooth((phase - 0.82) / 0.18)

      next.fill(0)
      nodes.forEach((n, i) => {
        const breathe = still ? 0 : Math.sin(t * 0.8 + i * 1.9) * 0.045
        const come = arrive(amount, n.order, 0.36, 1.6)
        const push = 1 + (still ? 0 : 0.018 * Math.sin(t * 0.6 + n.order * 9))
        let x = (n.home.x * cos + n.home.z * sin) * push,
          y = n.home.y * push + breathe,
          z = n.home.z * cos - n.home.x * sin
        // Keep the robot's silhouette clear: anything not well behind it slides round an ellipse.
        const near = smooth((z + 1.5) / 0.7)
        const inside = Math.hypot(x / 1.24, (y - 0.12) / 1.52)
        if (inside < 1 && near > 0) {
          const out = 1 + (1 / Math.max(0.2, inside) - 1) * near
          x *= out
          y = 0.12 + (y - 0.12) * out
        }
        if (n.parent >= 0) {
          // Children grow out of their parent.
          const p = nodes[n.parent].at
          x = p.x + (x - p.x) * come
          y = p.y + (y - p.y) * come
          z = p.z + (z - p.z) * come
        } else {
          x *= 0.35 + 0.65 * come
          y *= 0.35 + 0.65 * come
        }
        n.at.set(x, y, z)
        const hop = path.indexOf(i)
        n.heat = hop < 0 ? 0 : smooth((front - hop) * 3.5 + 0.4) * fade
        const kick = hop < 0 || still ? 0 : Math.exp(-Math.max(0, front - hop) * 2.2) * n.heat
        dummy.position.copy(n.at)
        if (n.kind === 0) dummy.rotation.set(0.42, 0.6 + (still ? 0 : t * 0.16) + i, 0.1)
        else if (n.kind === 1)
          dummy.rotation.set(-y * 0.07, x * 0.16 + (still ? 0 : Math.sin(t * 0.5 + i) * 0.2), 0.05)
        else dummy.rotation.set(i, still ? 0 : t * 0.5 + i, 0)
        dummy.rotation.y += (1 - come) * 2.5
        dummy.scale.setScalar(Math.max(0.0001, n.size * come * (1 + 0.24 * kick + 0.1 * n.heat)))
        dummy.updateMatrix()
        const { mesh, power } = meshes[n.kind]
        mesh.setMatrixAt(next[n.kind], dummy.matrix)
        // Distance drains the light, so the far clusters fall back.
        mesh.setColorAt(next[n.kind], haze.setScalar(0.3 + 0.7 * smooth((z + 3) / 3.4)))
        power.setX(next[n.kind]++, (0.4 + n.heat * 1.1 + kick * 0.8) * haze.r)
      })
      for (const { mesh, power } of meshes) {
        mesh.instanceMatrix.needsUpdate = power.needsUpdate = true
        mesh.instanceColor!.needsUpdate = true
      }

      edges.forEach(([a, b], i) => {
        const A = nodes[a],
          B = nodes[b]
        const hop = route.indexOf(i)
        const reversed = hop >= 0 && path[hop] !== a
        const from = reversed ? B : A,
          to = reversed ? A : B
        // Wires meet the surface of a node, not its centre, so they never cross a page.
        ray.subVectors(to.at, from.at)
        const length = Math.max(0.001, ray.length())
        for (let side = 0; side < 2; side++) {
          const n = side ? to : from
          const trim = ((side ? -1 : 1) * n.size * contact[n.kind]) / length
          ends[side].setXYZ(i, n.at.x + ray.x * trim, n.at.y + ray.y * trim, n.at.z + ray.z * trim)
        }
        const lit = hop < 0 ? 0 : smooth(front - hop) * fade
        const idle = still ? -1 : ((now * 0.22 + hash(i)) % 1.9) * 1.25 - 0.1
        const head = hop < 0 ? idle : front - hop
        const grown = smooth((amount - Math.max(A.order, B.order) - 0.08) / 0.24)
        signal.setXYZW(i, head > 1.3 ? -1 : head, lit, grown * 1.02, bends[i])
      })
      ends[0].needsUpdate = ends[1].needsUpdate = signal.needsUpdate = true
    },
  }
}
