import * as T from 'three'
import { prepare } from './warm'

/** What belongs to the robot, for the frames that show nothing else. */
export const ROBOT = 1

const vertexShader = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
// Colours are premultiplied, and only a plain colour can go through the tone curve.
const fragmentShader = `
varying vec2 vUv;
uniform sampler2D frame;
void main(){
  vec4 c=texture2D(frame,vUv);
  gl_FragColor=vec4(c.rgb/max(c.a,1e-3),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*c.a,c.a);
}`

/**
 * Draws the robot alone on a clear background and copies it to a canvas above the page. It uses the
 * renderer, the lights and the shaders of the stage, so nothing has to be built twice.
 */
export function createCutout(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.PerspectiveCamera,
) {
  let target: T.WebGLRenderTarget | null = null
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { frame: { value: null } },
    blending: T.NoBlending,
    depthTest: false,
    depthWrite: false,
  })
  const triangle = new T.BufferGeometry()
  triangle.setAttribute(
    'position',
    new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
  )
  triangle.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))
  const screen = new T.Mesh(triangle, material)
  screen.frustumCulled = false
  const stage = new T.Scene().add(screen)
  const lens = new T.Camera()
  const layers = new T.Layers()
  let onto: HTMLCanvasElement | null = null,
    sheet: CanvasRenderingContext2D | null = null,
    side = 0
  return {
    compile: () => prepare(renderer, stage, lens),
    /** `x`, `y`: the centre in pixels. `reach`: half the side of the square that holds it. */
    draw(canvas: HTMLCanvasElement, x: number, y: number, reach: number, hdr: boolean) {
      const w = renderer.domElement.clientWidth,
        h = renderer.domElement.clientHeight,
        ratio = renderer.getPixelRatio()
      if (onto !== canvas) {
        onto = canvas
        sheet = canvas.getContext('2d')
        side = 0
      }
      if (!sheet) return
      // Resizing a canvas is slow, so it only grows, and in coarse steps.
      const room = Math.min(w, h),
        wanted = Math.min(room, Math.ceil((reach * 2) / 48) * 48)
      if (wanted > side || side > room) {
        side = wanted
        canvas.style.width = canvas.style.height = side + 'px'
      }
      const pixels = Math.min(renderer.domElement.width, Math.floor(side * ratio)),
        size = pixels / ratio
      if (canvas.width !== pixels) canvas.width = canvas.height = pixels
      const left = Math.round(x - size / 2),
        top = Math.round(y - size / 2)
      camera.setViewOffset(w, h, left, top, size, size)
      layers.mask = camera.layers.mask
      camera.layers.set(ROBOT)
      const { background } = scene
      scene.background = null
      renderer.setClearColor(0, 0)
      if (hdr) {
        target ??= new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 })
        if (target.width !== pixels) target.setSize(pixels, pixels)
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
        renderer.setRenderTarget(null)
      }
      renderer.setViewport(0, 0, size, size)
      renderer.setScissor(0, 0, size, size)
      renderer.setScissorTest(true)
      if (hdr) {
        material.uniforms.frame.value = target!.texture
        renderer.render(stage, lens)
      } else renderer.render(scene, camera)
      renderer.setScissorTest(false)
      renderer.setViewport(0, 0, w, h)
      scene.background = background
      camera.layers.mask = layers.mask
      camera.clearViewOffset()
      const from = renderer.domElement
      sheet.globalCompositeOperation = 'copy'
      sheet.drawImage(from, 0, from.height - pixels, pixels, pixels, 0, 0, pixels, pixels)
      canvas.style.transform = `translate3d(${left}px,${top}px,0)`
    },
    dispose() {
      target?.dispose()
      material.dispose()
      triangle.dispose()
    },
  }
}
