import * as T from 'three'
import { ease } from '../../v3/journey'

type Piece = {
  mesh: T.Mesh
  home: T.Vector3
  scale: T.Vector3
  angle: number
  radius: number
  height: number
  depth: number
  delay: number
}

// The robot builds itself: every part spirals in from a wide ring, feet first, and lands with a
// small overshoot. Only mesh transforms are touched, so joints can already animate underneath.
export function assembly(root: T.Object3D) {
  const length = 2.1,
    flight = 1.15
  const pieces: Piece[] = []
  const world = new T.Vector3()
  root.updateMatrixWorld(true)
  root.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return
    const n = pieces.length
    mesh.getWorldPosition(world)
    const rank = T.MathUtils.clamp((world.y + 2) / 4.2, 0, 1)
    pieces.push({
      mesh,
      home: mesh.position.clone(),
      scale: mesh.scale.clone(),
      angle: n * 2.399963,
      radius: 3.1 + (n % 5) * 0.62,
      height: Math.sin(n * 1.7) * 1.9,
      depth: Math.cos(n * 2.9) * 1.7,
      delay: (length - flight - 0.05) * (rank * 0.8 + (n % 4) * 0.05),
    })
  })
  let done = false
  return {
    length,
    get done() {
      return done
    },
    update(t: number) {
      done = t >= length
      for (const p of pieces) {
        const u = done ? 1 : T.MathUtils.clamp((t - p.delay) / flight, 0, 1)
        // Back-out: passes home by a few percent, then seats.
        const v = u - 1
        const travel = 1 + v * v * (2.35 * v + 1.35)
        const loose = 1 - travel
        const angle = p.angle + (1 - u) * 2.6
        p.mesh.position.set(
          p.home.x + Math.cos(angle) * p.radius * loose,
          p.home.y + (Math.sin(angle) * p.radius * 0.72 + p.height) * loose,
          p.home.z + p.depth * loose,
        )
        p.mesh.scale.copy(p.scale).multiplyScalar(done ? 1 : 0.02 + 0.98 * ease(u * 2.2))
      }
    },
  }
}
