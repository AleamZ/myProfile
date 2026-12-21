import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { LOGO_PATH } from '../components/logo/aleamPath'

export function chestEmblem() {
  const svg = new SVGLoader().parse(
    '<svg xmlns="http://www.w3.org/2000/svg"><path d="' + LOGO_PATH + '"/></svg>',
  )
  const geometry = new T.ExtrudeGeometry(svg.paths[0].toShapes(), {
    depth: 224,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelThickness: 29,
    bevelSize: 32,
    curveSegments: 6,
  })
  // Bake the size into the geometry; the robot assembly animation owns mesh scale.
  geometry.center()
  const positions = geometry.attributes.position
  let radius = 0
  for (let i = 0; i < positions.count; i++) {
    radius = Math.max(radius, Math.hypot(positions.getX(i), positions.getY(i)))
  }
  const scale = 0.237 / radius
  geometry.scale(scale, scale, scale)
  geometry.clearGroups()
  const badge = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color: '#f4ffff',
      emissive: '#c3ffff',
      emissiveIntensity: 0.55,
      metalness: 0.4,
      roughness: 0.23,
    }),
  )
  badge.name = 'AleamZ chest emblem'
  return badge
}
