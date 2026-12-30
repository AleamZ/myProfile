import * as T from 'three'
import { expect, it, vi } from 'vitest'
import { createCutout, ROBOT } from './cutout'

function setup() {
  const domElement = document.createElement('canvas')
  Object.defineProperties(domElement, {
    clientWidth: { value: 1440 },
    clientHeight: { value: 900 },
  })
  domElement.width = 2160
  domElement.height = 1350
  const masks: number[] = []
  const renderer = {
    domElement,
    getPixelRatio: () => 1.5,
    setClearColor() {},
    setRenderTarget() {},
    setViewport: vi.fn(),
    setScissor: vi.fn(),
    setScissorTest: vi.fn(),
    render: (_: T.Scene, camera: T.Camera) => void masks.push(camera.layers.mask),
  }
  const camera = new T.PerspectiveCamera(33, 1.6, 0.1, 60)
  const onto = document.createElement('canvas'),
    drawImage = vi.fn()
  onto.getContext = (() => ({ drawImage })) as unknown as typeof onto.getContext
  const cutout = createCutout(renderer as unknown as T.WebGLRenderer, new T.Scene(), camera)
  return { renderer, camera, onto, drawImage, cutout, masks }
}

it('draws only the robot and leaves the camera and the renderer as they were', () => {
  const { renderer, camera, onto, drawImage, cutout, masks } = setup()
  const before = camera.projectionMatrix.clone()
  camera.updateProjectionMatrix()
  before.copy(camera.projectionMatrix)
  cutout.draw(onto, 700, 500, 100, false)
  expect(masks).toEqual([1 << ROBOT])
  expect(camera.layers.mask).toBe(1)
  expect(camera.projectionMatrix.equals(before)).toBe(true)
  expect(renderer.setScissorTest).toHaveBeenLastCalledWith(false)
  expect(renderer.setViewport).toHaveBeenLastCalledWith(0, 0, 1440, 900)
  // The lower left corner of the drawing buffer, onto the whole sheet.
  const side = onto.width
  expect(drawImage).toHaveBeenCalledWith(
    renderer.domElement,
    0,
    1350 - side,
    side,
    side,
    0,
    0,
    side,
    side,
  )
  expect(onto.style.transform).toBe('translate3d(580px,380px,0)')
})
it('keeps the sheet when the robot gets smaller, and never outgrows the screen', () => {
  const { onto, cutout } = setup()
  cutout.draw(onto, 700, 500, 200, false)
  const side = onto.width
  cutout.draw(onto, 700, 500, 80, false)
  expect(onto.width).toBe(side)
  cutout.draw(onto, 700, 500, 5000, false)
  expect(onto.width).toBe(1350)
})
