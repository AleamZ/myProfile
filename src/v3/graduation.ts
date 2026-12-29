import * as T from 'three'
import type { createMascot } from '../studio/mascot'

type Wearer = Pick<
  ReturnType<typeof createMascot>,
  'head' | 'aerial' | 'group' | 'disk' | 'box' | 'part' | 'ball'
>
export function graduation(m: Wearer) {
  const { head, group, disk, box, part, ball } = m
  const cap = group(head, 0, 0.84, 0)
  const velvet = new T.MeshStandardMaterial({ color: '#13294a', roughness: 0.66 })
  const gold = new T.MeshStandardMaterial({
    color: '#ffbd53',
    metalness: 0.42,
    roughness: 0.28,
    emissive: '#492000',
  })
  disk(cap, velvet, 0.94, 0.44, 0, 0.17, 0).scale.z = 0.91
  disk(cap, gold, 0.948, 0.046, 0, 0.06, 0).scale.z = 0.91
  const board = group(cap, 0, 0.43, 0)
  board.rotation.y = Math.PI / 4
  box(board, gold, 2.58, 0.06, 2.58, 0.025, 0, -0.05, 0)
  box(board, velvet, 2.61, 0.115, 2.61, 0.045, 0, 0.03, 0)
  disk(cap, gold, 0.104, 0.077, 0, 0.55, 0)
  const cord = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.55, 0),
    new T.Vector3(0.91, 0.55, 0.14),
    new T.Vector3(1.55, 0.53, 0.29),
    new T.Vector3(1.62, 0.41, 0.3),
  ])
  part(cap, new T.TubeGeometry(cord, 20, 0.03, 8, false), gold, 0, 0, 0)
  const tassel = group(cap, 1.62, 0.41, 0.3)
  disk(tassel, gold, 0.027, 0.63, 0, -0.3, 0)
  ball(tassel, gold, 0.08, 0, -0.62, 0)
  part(tassel, new T.CylinderGeometry(0.052, 0.126, 0.42, 16), gold, 0, -0.87, 0)
  disk(tassel, velvet, 0.075, 0.048, 0, -0.72, 0)
  return (amount: number, time: number) => {
    cap.visible = amount > 0.002
    cap.scale.setScalar(amount)
    cap.position.y = 0.84 + 1.1 * (1 - amount)
    cap.rotation.set(0.12, -0.16, -0.075)
    tassel.rotation.z = 0.14 * Math.sin(2.3 * time) + 0.09
    m.aerial.scale.setScalar(1 - amount)
  }
}
