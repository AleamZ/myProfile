import * as T from 'three'
import type { createMascot } from '../studio/mascot'
import { ease } from './journey'
export function scenery(m: ReturnType<typeof createMascot>, low: boolean) {
  const { scene, group, part, ball, box, disk, paint, rubber, edge, shine, led, map } = m
  const studio = group(scene)
  const sets = Array.from({ length: 11 }, () => group(studio))
  const [home, test, land, sea, record, graph, , , , skills, contact] = sets
  const mat = (color: string) => new T.MeshStandardMaterial({ color, roughness: 0.48 })
  const light = (color: string, opacity = 1) =>
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: T.DoubleSide,
    })
  const glow = new T.SpriteMaterial({
    map,
    color: 0x5bffdb,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  function star(o: T.Object3D, x: number, y: number, z: number, r: number) {
    const dot = ball(o, led, r, x, y, z)
    const flare = new T.Sprite(glow)
    flare.scale.setScalar(r * 10)
    dot.add(flare)
    return dot
  }
  function hoop(g: T.Object3D, r: number, thickness: number, material: T.Material) {
    return part(g, new T.TorusGeometry(r, thickness, 6, 100), material, 0, 0, 0)
  }
  const mint = light('#77ffe3', 0.46)
  const arcs = [0, 1, 2].map((i) => {
    const orbit = group(home, 0.54, -0.34, -4.65)
    orbit.rotation.set(1.02 + i * 0.09, i * 0.11, 0.39 + i * 0.08, 'ZXY')
    const r = 3.42 + i * 0.32
    hoop(orbit, r, i === 0 ? 0.009 : 0.004, mint)
    const sat = group(orbit)
    star(sat, r, 0, 0, 0.045 + i * 0.012)
    return sat
  })
  const stars = new T.BufferGeometry()
  const xyz = new Float32Array((low ? 320 : 1050) * 3)
  for (let i = 0; i < xyz.length; i += 3) {
    xyz[i] = (Math.random() - 0.5) * 34
    xyz[i + 1] = (Math.random() - 0.5) * 19
    xyz[i + 2] = -Math.random() * 14
  }
  stars.setAttribute('position', new T.BufferAttribute(xyz, 3))
  const dust = new T.Points(
    stars,
    new T.PointsMaterial({
      color: '#c9fffb',
      size: 0.043,
      transparent: true,
      opacity: 0.67,
      map,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(dust)
  // Luminous traces running through the API, storage and browser nodes.
  function network(parent: T.Group, workflow: boolean) {
    const dots = Array.from({ length: workflow ? 5 : 16 }, (_, i) => {
      const a = i * 2.4,
        r = 1.78 + i * 0.064
      const node = group(parent)
      if (workflow) node.position.set((i - 2) * 1.16, [0, 0.65, 0, -0.65, 0][i] - 0.95, 0.3)
      else node.position.set(r * Math.cos(a), r * Math.sin(a), Math.sin(i * 1.4) * 1.45)
      if (workflow) {
        box(node, rubber, 0.89, 0.89, 0.15, 0.12, 0, 0, 0)
        box(node, light('#48f2fc', 0.26), 0.82, 0.82, 0.06, 0.09, 0, 0, 0.09)
        if (i === 2) for (let j = -1; j <= 1; j++) disk(node, led, 0.19, 0.08, 0, j * 0.129, 0.16)
        else if (i === 4) {
          box(node, led, 0.08, 0.27, 0.06, 0.025, -0.13, -0.06, 0.15).rotation.z = 0.7
          box(node, led, 0.08, 0.48, 0.06, 0.025, 0.065, 0.015, 0.15).rotation.z = -0.65
        } else
          for (let j = -1; j <= 1; j++)
            box(node, led, 0.33 + j * 0.09, 0.05, 0.04, 0.015, 0, j * 0.15, 0.15)
      } else ball(node, i % 3 ? paint : shine, 0.105 + (i % 4) * 0.023, 0, 0, 0)
      return node
    })
    const paths = dots.slice(1).map((n, i) => {
      const A = dots[workflow ? i : Math.floor(i * 0.58)].position,
        B = n.position
      const curve = new T.CubicBezierCurve3(
        A,
        new T.Vector3((A.x + B.x) / 2, A.y, A.z),
        new T.Vector3((A.x + B.x) / 2, B.y, B.z),
        B,
      )
      part(parent, new T.TubeGeometry(curve, 22, 0.015, 5, false), mint, 0, 0, 0)
      return { curve, pulse: star(parent, 0, 0, 0, 0.047) }
    })
    return (t: number) =>
      paths.forEach(({ curve, pulse }, i) => curve.getPoint((t * 0.72 + i * 0.28) % 1, pulse.position))
  }
  const workflow = network(test, true),
    flow = network(graph, false)
  graph.position.z = -2.35
  graph.position.y = -0.32
  const island = group(land, 0, -1.32)
  const grass = mat('#579f32'),
    pine = mat('#146345'),
    wood = mat('#a55b35'),
    rock = mat('#664537'),
    gold = mat('#eb8e25')
  part(island, new T.CylinderGeometry(2.36, 0.91, 1.36, 9), rock, 0, -0.75, 0)
  part(island, new T.CylinderGeometry(2.32, 2.43, 0.29, 9), grass, 0, 0, 0)
  const lake = disk(island, mat('#2fd9fe'), 1.06, 0.06, 0.43, 0.155, 0.56)
  lake.scale.z = 0.63
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const tree = group(island, 1.92 * Math.cos(a), 0.12, 1.9 * Math.sin(a))
    tree.scale.setScalar(0.42 + (i % 4) * 0.18)
    disk(tree, wood, 0.08, 0.61, 0, 0.25, 0)
    for (let k = 0; k < 3; k++)
      part(
        tree,
        new T.ConeGeometry(0.43 - 0.076 * k, 0.72, 7),
        i % 3 ? pine : gold,
        0,
        0.69 + k * 0.29,
        0,
      )
  }
  const hut = group(island, -0.95, 0.15, 0.35)
  box(hut, mat('#ffe1a1'), 0.88, 0.69, 0.82, 0.03, 0, 0.34, 0)
  part(hut, new T.ConeGeometry(0.86, 0.67, 4), mat('#ce5226'), 0, 1, 0).rotation.y = Math.PI / 4
  box(hut, wood, 0.25, 0.46, 0.05, 0.02, 0, 0.23, 0.415)
  const leaves = Array.from({ length: 22 }, (_, i) =>
    part(land, new T.OctahedronGeometry(0.09), i % 2 ? gold : grass, 0, 0, 0),
  )
  const school = Array.from({ length: 6 }, (_, i) => {
    const fish = group(sea),
      skin = i % 2 ? gold : mat('#33cadd')
    const body = ball(fish, skin, 0.32, 0, 0, 0)
    body.scale.set(1.8, 0.98, 0.74)
    const fin = part(fish, new T.ConeGeometry(0.33, 0.46, 4), skin, -0.66, 0, 0)
    fin.rotation.z = -Math.PI / 2
    fin.scale.z = 0.22
    for (const sign of [-1, 1]) {
      ball(fish, shine, 0.087, 0.31, 0.075, 0.18 * sign)
      ball(fish, rubber, 0.05, 0.33, 0.082, 0.24 * sign)
    }
    fish.scale.setScalar(0.46 + 0.11 * i)
    return { fish, fin }
  })
  const bubbles = Array.from({ length: 26 }, () => hoop(sea, 0.065, 0.007, mint))
  const vinyl = group(record, 0, -0.39, 0)
  disk(vinyl, rubber, 2.04, 0.14, 0, 0, 0, 'z')
  for (let i = 0; i < 22; i++) hoop(vinyl, 0.72 + i * 0.058, 0.008, edge).position.z = 0.075
  disk(vinyl, paint, 0.67, 0.04, 0, 0, 0.08, 'z')
  disk(vinyl, rubber, 0.12, 0.07, 0, 0, 0.1, 'z')
  box(vinyl, shine, 0.22, 0.08, 0.03, 0.014, 0, 0.41, 0.11)
  const bars = Array.from({ length: 42 }, (_, i) =>
    box(record, led, 0.057, 1, 0.06, 0.026, (i - 20.5) * 0.14, -1.09, 1.37),
  )
  const tunnel = group(studio)
  const markers = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6
    const stripe = box(
      tunnel,
      mint,
      0.012,
      0.012,
      20,
      0.004,
      3.12 * Math.cos(a),
      3.12 * Math.sin(a),
      -10,
    )
    return stripe
  })
  const loops = Array.from({ length: 16 }, (_, i) => {
    const loop = group(tunnel)
    hoop(loop, 3.12, i % 4 ? 0.014 : 0.034, i % 4 ? mint : paint)
    star(loop, 3.12, 0, 0, 0.055)
    return loop
  })
  for (let i = 0; i < 3; i++) {
    const rail = hoop(skills, 2.6 + i * 0.14, 0.009, mint)
    rail.rotation.set(0.55 + i * 0.2, 0.13, i * 1.05, 'ZXY')
  }
  disk(contact, rubber, 1.97, 0.22, 0, -1.96, 0)
  for (const r of [1.4, 1.93]) hoop(contact, r, 0.026, led).rotation.x = Math.PI / 2
  contact.children.slice(-2).forEach((o) => (o.position.y = -1.82))
  const letter = group(contact, 0, -0.6, 1.06)
  const glass = light('#36dacf', 0.54)
  box(letter, glass, 1.45, 0.88, 0.04, 0.02, 0, 0, 0)
  for (const side of [-1, 1]) {
    box(letter, led, 1.45, 0.025, 0.04, 0.01, 0, 0.43 * side, 0.04)
    box(letter, led, 0.025, 0.88, 0.04, 0.01, 0.71 * side, 0, 0.04)
  }
  const flap = group(letter, 0, 0.44, 0.04)
  for (const s of [-1, 1]) {
    box(flap, led, 0.89, 0.04, 0.04, 0.017, 0.36 * s, -0.24, 0).rotation.z = 0.58 * s
    box(letter, led, 0.89, 0.03, 0.04, 0.01, 0.36 * s, -0.19, 0.04).rotation.z = -0.58 * s
  }
  const plane = group(scene)
  for (const s of [-1, 1]) {
    const g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          -0.99,
          0,
          0,
          0.62,
          0.08,
          s * 0.73,
          0.34,
          -0.15,
          0,
          0.34,
          -0.15,
          0,
          0.58,
          -0.44,
          0,
          -0.99,
          0,
          0,
        ],
        3,
      ),
    )
    g.computeVertexNormals()
    part(plane, g, light(s === 1 ? '#feffff' : '#69fbd9'), 0, 0, 0)
  }
  const trail = Array.from({ length: 14 }, (_, i) => ball(scene, led, 0.045 - i * 0.002, 0, 0, 0))
  function update(t: number, step: number, depth: number, launch: number, width: number) {
    const index = Math.round(step)
    const amount = ease(1 - Math.abs(step - index) * 2)
    sets.forEach((g, i) => {
      g.visible = i === index && amount > 0.005
      if (g.visible) g.scale.setScalar(amount)
    })
    dust.rotation.z = t * 0.012 + step * 0.13
    dust.position.z = 2 * Math.sin(step * Math.PI)
    arcs.forEach((o, i) => (o.rotation.z = t * (0.27 + i * 0.08) + i * 2.1))
    if (index === 1) {
      workflow(t)
      test.rotation.y = 0.19 * Math.sin(t)
      test.rotation.x = 0.12
    }
    if (index === 2) {
      island.rotation.set(0.29, 0.41 * Math.sin(t * 0.42) + depth, 0.01)
      leaves.forEach((o, i) => {
        o.position.set(
          2.76 * Math.cos(i * 7 + t * 0.58),
          3 - ((i * 0.86 + t * 0.8) % 5.6),
          1.15 * Math.sin(i + t * 0.45) - 0.86,
        )
        o.rotation.set(i + t * 2, i + t, 1)
        o.scale.set(0.48, 1.42, 0.22)
      })
    }
    if (index === 3) {
      school.forEach(({ fish, fin }, i) => {
        const a = t * (0.37 + i * 0.055) + i * 2.72
        fish.position.set(
          Math.sin(a) * 2.45,
          Math.cos(i * 1.6) * 1.78 - 0.32 + 0.24 * Math.sin(3 * a),
          Math.cos(a) * 1.18 - 0.4,
        )
        fish.rotation.y = a
        fish.rotation.z = 0.13 * Math.sin(a * 4)
        fin.rotation.x = 0.56 * Math.sin(t * 9 + i)
      })
      bubbles.forEach((o, i) => {
        o.position.set(
          Math.sin(i * 86 + t * 0.19) * 2.57,
          ((i * 1.83 + t * 0.63) % 5.8) - 2.9,
          Math.sin(i),
        )
        o.scale.setScalar(0.5 + (i % 4) * 0.32)
      })
    }
    if (index === 4) {
      vinyl.rotation.set(0.2, -0.48, t * 1.14, 'YXZ')
      bars.forEach(
        (o, i) =>
          (o.scale.y =
            0.08 + 0.87 * Math.pow(Math.abs(Math.cos(4 * t + i * 0.37) * Math.sin(i * 0.83 + t)), 1.4)),
      )
    }
    if (index === 5) {
      flow(t)
      graph.rotation.set(t * 0.13, t * 0.24, 0)
    }
    tunnel.visible = index >= 6 && index <= 8
    if (tunnel.visible) {
      tunnel.scale.setScalar(Math.min(1, amount + Number(step >= 6 && step <= 8)))
      markers.forEach((o) => (o.scale.z = 0.94 + 0.05 * Math.sin(t + depth)))
      loops.forEach((o, i) => {
        o.position.z = 1 - ((i * 1.48 + 48 - step * 6 - t * 0.35 + 2400) % 23.68)
        o.rotation.z = i * 0.65 + t * 0.22
      })
    }
    skills.rotation.z = t * 0.13
    flap.rotation.x = -2.86 * ease((step - 9.58) / 0.4)
    letter.visible = launch < 0 || launch > 1.6
    const path = (o: T.Object3D, u: number) => {
      o.visible = u >= 0 && u < 1.25
      if (o.visible)
        o.position.set(
          studio.position.x - width * u * u * 0.91,
          studio.position.y - 0.5 + 2.6 * Math.sin(u * 3.2) + u,
          1.5 + u * 3,
        )
    }
    path(plane, launch)
    plane.rotation.set(0.54, -0.32, -0.42 + launch * 0.6)
    trail.forEach((o, i) => path(o, launch - (i + 1) * 0.014))
  }
  return {
    studio,
    dust,
    update,
    dispose() {
      glow.dispose()
    },
  }
}
