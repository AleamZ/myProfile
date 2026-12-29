import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import compass from './logos/greenwich.svg?raw'
import type { createMascot } from '../studio/mascot'

export function compassRelief() {
  const shapes = new SVGLoader().parse(compass).paths.flatMap((path) => path.toShapes())
  const geometry = new T.ExtrudeGeometry(shapes, {
    depth: 10,
    curveSegments: 10,
    bevelSize: 0.48,
    bevelThickness: 0.85,
    bevelSegments: 2,
  })
  geometry.scale(1 / 183, 1 / 183, 1 / 183)
  return geometry
}

export function greenwichMedallion(
  m: Pick<ReturnType<typeof createMascot>, 'scene' | 'group' | 'disk' | 'part'>,
  // Metal and clear coat need an environment map to reflect.
  studio = false,
) {
  const badge = m.group(m.scene)
  const blue = studio
    ? new T.MeshPhysicalMaterial({
        color: '#22399c',
        roughness: 0.3,
        metalness: 0.55,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      })
    : new T.MeshStandardMaterial({
        color: '#293882',
        roughness: 0.38,
        metalness: 0.16,
        emissive: '#0a1032',
      })
  const rim = new T.MeshStandardMaterial({
    color: '#efb865',
    roughness: studio ? 0.16 : 0.24,
    metalness: studio ? 1 : 0.7,
  })
  const enamel = new T.MeshStandardMaterial({
    color: '#ffffff',
    emissive: studio ? '#1a2038' : '#505873',
    roughness: 0.3,
    metalness: 0.12,
  })
  m.disk(badge, rim, 1.14, 0.12, 0, 0, -0.08, 'z')
  m.disk(badge, blue, 1.109, 0.16, 0, 0, -0.04, 'z')
  m.part(badge, new T.TorusGeometry(1.072, 0.009, 8, 128), rim, 0, 0, 0.042)
  const mark = m.part(badge, compassRelief(), enamel, 0, 0, 0.05)
  mark.scale.y = -1
  return (
    amount: number,
    t: number,
    x: number,
    y: number,
    unit: number,
    yaw: number,
    pitch: number,
  ) => {
    badge.visible = amount > 0.002
    if (!badge.visible) return
    badge.position.set(x, y - unit * (0.9 + 0.045 * Math.sin(t * 1.85)), 0)
    badge.scale.setScalar(1.28 * unit * amount)
    badge.rotation.set(
      0.07 * Math.sin(t * 0.92) + pitch * 0.18,
      (studio ? 0.3 * Math.sin(t * 0.78) - 0.2 : 0.19 * Math.sin(t * 0.78)) +
        yaw * 0.32 +
        (1 - amount) * 1.2,
      0,
    )
  }
}
