import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { planets } from './catalog'
import marks from './marks.json'

// Brand contours from Simple Icons 14 (https://github.com/simple-icons/simple-icons).
// SQL is an original database symbol. Keep vendor-neutral SQL distinct from product logos.
const loader = new SVGLoader()
export function buildLogo(index: number) {
  const name = planets[index].name
  const { path, color } = marks[name as keyof typeof marks]
  const svg = loader.parse(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="' + path + '"/></svg>',
  )
  const geometry = new T.ExtrudeGeometry(
    svg.paths.flatMap((p) => p.toShapes()),
    {
      depth: 2.4,
      bevelEnabled: false,
      curveSegments: name === 'Next.js' || name === 'SQL' ? 18 : 5,
    },
  )
  // SVG coordinates run downwards. Rotate the mesh to keep the front face winding intact.
  geometry.rotateX(Math.PI)
  geometry.center()
  geometry.scale(1 / 24, 1 / 24, 1 / 24)
  const tint = new T.Color(color)
  const colors = new Float32Array(geometry.attributes.position.count * 3)
  for (const group of geometry.groups) {
    const shade = tint.clone().multiplyScalar(group.materialIndex === 1 ? 0.32 : 1)
    for (let i = group.start; i < group.start + group.count; i++) shade.toArray(colors, i * 3)
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  geometry.clearGroups()
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.15,
    roughness: 0.38,
    emissive: tint,
    emissiveIntensity: 0.11,
  })
  const logo = new T.Mesh(geometry, material)
  logo.name = name
  return logo
}
