import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
// @lobehub/icons-static-svg 1.107.0, distributed under logos/LICENSE.
import claude from './logos/claude-color.svg?raw'
import codex from './logos/codex-color.svg?raw'
import gemini from './logos/gemini-color.svg?raw'
import deepseek from './logos/deepseek-color.svg?raw'

export async function loadLogos() {
  const loader = new SVGLoader()
  return Promise.all(
    [claude, codex, gemini, deepseek].map(async (svg, i) => {
      // First path is the full silhouette. Additional paths paint the gradients and Codex glyph.
      const shape = loader.parse(svg).paths[0].toShapes()
      const art = new Image()
      art.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/1em/g, '512'))
      await art.decode()
      const texture = new T.Texture(art)
      texture.colorSpace = T.SRGBColorSpace
      texture.needsUpdate = true
      const geometry = new T.ExtrudeGeometry(shape, {
        depth: 3.5,
        curveSegments: 8,
        bevelSize: 0.08,
        bevelThickness: 0.18,
        bevelSegments: 2,
      })
      const position = geometry.getAttribute('position')
      const uv = geometry.getAttribute('uv')
      for (let j = 0; j < position.count; j++)
        uv.setXY(j, position.getX(j) / 24, 1 - position.getY(j) / 24)
      geometry.translate(-12, -12, -1.75)
      const front = new T.MeshBasicMaterial({ map: texture, alphaTest: 0.25 })
      const edge = new T.MeshStandardMaterial({
        color: ['#f29770', '#9ebaff', '#77cfff', '#6c91ff'][i],
        roughness: 0.27,
        metalness: 0.38,
      })
      const mesh = new T.Mesh(geometry, [front, edge])
      const scale = [10.4, 10, 11.8, 13][i] / 24
      mesh.scale.set(scale, -scale, scale)
      return { mesh, texture, edge }
    }),
  )
}
