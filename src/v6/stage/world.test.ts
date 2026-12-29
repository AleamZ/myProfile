import { afterEach, expect, it, vi } from 'vitest'
import * as T from 'three'
import { planets } from '../../v5/catalog'
import { world } from './world'
import { sceneProgress } from '../../v3/journey'
import type { Signal } from '../../v5/motion'

const rendered = vi.hoisted(() => vi.fn())
vi.mock('three', async (importOriginal) => {
  const original = await importOriginal<typeof import('three')>()
  return {
    ...original,
    WebGLRenderer: class {
      extensions = { has: () => false }
      shadowMap = { enabled: false, type: 0 }
      debug = {}
      setPixelRatio() {}
      setSize() {}
      render = rendered
      dispose() {}
    },
    PMREMGenerator: class {
      fromScene() {
        return { texture: null, dispose() {} }
      }
      dispose() {}
    },
  }
})
vi.mock('../../v5/gameModels', () => ({
  gameModels: () => ({ version: 0, update() {}, dispose() {} }),
}))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  rendered.mockClear()
})

it.each([
  [1440, 900],
  [1442, 785],
  [820, 1024],
  [3440, 1440],
  [390, 844],
])(
  'runs the full Three scene in both directions at %i x %i',
  (width, height) => {
    let next: FrameRequestCallback = () => {}
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
      next = fn
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', () => {})
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
      beginPath() {},
      arc() {},
      fill() {},
      fillText() {},
    } as unknown as CanvasRenderingContext2D)
    const canvas = document.createElement('canvas')
    Object.defineProperties(canvas, {
      clientWidth: { value: width },
      clientHeight: { value: height },
    })
    const panel = document.createElement('div')
    panel.getBoundingClientRect = () => new DOMRect(20, 100, Math.min(500, width - 40), 360)
    const signal: Signal = {
      sales: 0,
      guilink: 0,
      workspace: 0,
      quality: -1,
      rgb: 0,
      busy: false,
      hover: false,
      step: 0,
      education: 0,
      arrival: 0,
      progress: 0,
      bases: Array(14).fill(width < 761 ? -2 : 0),
      activity: 0,
      project: false,
      planet: panel,
      board: panel,
      depth: 0.5,
      x: 0,
      y: 0,
      piloting: false,
      spin: 0,
      wave: 0,
      launch: 0,
      zoom: false,
      focus: -1,
      look: -1,
      offset: 0.5,
      still: false,
      angle: 0,
      tiles: Array(11).fill(panel),
      tap: 0,
      near: false,
    }
    const firstFrame = vi.fn()
    const dispose = world(
      canvas,
      signal,
      () => {
        throw Error('lost context')
      },
      firstFrame,
    )
    expect(firstFrame).not.toHaveBeenCalled()
    let now = 100
    for (let j = 0; j <= 260; j++) {
      const p = 13 - Math.abs(130 - j) / 10
      const scene = sceneProgress(p)
      Object.assign(signal, {
        sales: j === 50 ? 1 : 0,
        workspace: j === 0 ? 1 : 0,
        progress: p,
        step: scene.step,
        education: scene.education,
        activity: j,
      })
      next((now += 50))
      expect(firstFrame).toHaveBeenCalledTimes(1)
      const [stage, camera] = rendered.mock.lastCall as [T.Scene, T.Camera]
      const robot = stage.children.find((child) => child instanceof T.Group)!
      if (p === 4) {
        stage.updateMatrixWorld(true)
        camera.updateMatrixWorld(true)
        const music = stage.getObjectByName('Music Together')!
        const disc = music.getObjectByName('Turntable')!
        const bounds = new T.Box3()
          .setFromObject(music, true)
          .applyMatrix4(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse))
        expect(bounds.max.x).toBeLessThan(1)
        expect(bounds.min.y).toBeGreaterThan(-1)
        const deck = new T.Box3().setFromObject(disc, true)
        const bot = new T.Box3().setFromObject(robot, true)
        expect(deck.max.y).toBeLessThan(bot.min.y)
      }
      if (j === 50) expect(stage.getObjectByName('Sales chart')?.visible).toBe(true)
      const tunnel = stage.getObjectByName('Quantum passage')!
      if ([6.4, 6.5, 6.6, 7.4, 7.5, 7.6].some((v) => Math.abs(v - p) < 0.001)) {
        const material = (tunnel as T.Mesh<T.PlaneGeometry, T.ShaderMaterial>).material
        expect(material.uniforms.dive.value).toBe(1)
        expect(camera.position.z).toBeLessThan(6)
        expect(Math.abs(robot.position.clone().project(camera).x)).toBeLessThan(0.23)
        expect(tunnel.visible).toBe(true)
        expect(robot.position.z).toBeLessThan(-8)
      }
      if (p === 6 || p === 7 || p === 8) expect(robot.position.z).toBeCloseTo(0)
      if (p <= 5 || p >= 9) expect(tunnel.visible).toBe(false)
      if (j === 260) {
        const badge = robot.getObjectByName('AleamZ chest emblem') as T.Mesh
        expect(badge.geometry.type).toBe('ExtrudeGeometry')
        expect(badge.scale.x).toBeCloseTo(1)
        badge.geometry.computeBoundingBox()
        const bounds = badge.geometry.boundingBox!
        expect(badge.position.z + bounds.min.z).toBeGreaterThan(0.619)
        expect(bounds.max.z - bounds.min.z).toBeGreaterThan(0.02)
        const vertices = badge.geometry.attributes.position
        let radius = 0
        for (let n = 0; n < vertices.count; n++)
          radius = Math.max(radius, Math.hypot(vertices.getX(n), vertices.getY(n)))
        expect(radius).toBeLessThan(0.255)
        expect(radius).toBeGreaterThan(0.22)
      }
      if (p === 10) {
        for (const tech of planets) {
          const logo = stage.getObjectByName(tech.name) as T.Mesh
          expect(logo.visible).toBe(true)
          expect(logo.geometry.type).toBe('ExtrudeGeometry')
          expect(logo.geometry.attributes.position.count).toBeGreaterThan(0)
          expect(logo.geometry.attributes.color.count).toEqual(
            logo.geometry.attributes.position.count,
          )
        }
      }
      expect(robot.visible).toBe(true)
      expect(robot.scale.x).toBeGreaterThan(0)
      const center = robot.position.clone().project(camera)
      expect(Math.abs(center.x)).toBeLessThan(1)
      expect(Math.abs(center.y)).toBeLessThan(1)
    }
    Object.assign(signal, { progress: 6.5, step: 6.5, piloting: true })
    function pilot(x: number, y: number) {
      Object.assign(signal, { x, y })
      for (let j = 0; j < 32; j++) next((now += 50))
      const [scene, camera] = rendered.mock.lastCall as [T.Scene, T.Camera]
      const robot = scene.children.find((child) => child instanceof T.Group)!
      const tunnel = scene.getObjectByName('Quantum passage') as T.Mesh<
        T.PlaneGeometry,
        T.ShaderMaterial
      >
      const { cruise, travel } = tunnel.material.uniforms
      return {
        center: robot.position.clone().project(camera),
        roll: camera.rotation.z,
        cruise: cruise.value,
        travel: travel.value,
      }
    }
    const right = pilot(0.5, -0.5),
      left = pilot(-0.5, 0.5)
    expect(left.travel).toBe(right.travel)
    expect(left.cruise - right.cruise).toBeGreaterThan(6)
    expect(right.center.x).toBeGreaterThan(0.1)
    expect(right.center.y).toBeGreaterThan(0.1)
    expect(left.center.x).toBeLessThan(-0.1)
    expect(left.center.y).toBeLessThan(-0.1)
    expect(right.roll).toBeLessThan(-0.1)
    expect(left.roll).toBeGreaterThan(0.1)
    signal.piloting = false
    const reset = pilot(0, 0)
    expect(reset.roll).toBeCloseTo(0, 2)
    expect(reset.center.x).toBeCloseTo(0, 2)
    const handsOff = pilot(0, 0)
    expect(handsOff.cruise).toBeGreaterThan(reset.cruise)
    expect(handsOff.travel).toBe(reset.travel)
    signal.still = true
    expect(pilot(0, 0).cruise).toBe(handsOff.cruise)
    signal.still = false
    signal.busy = true
    rendered.mockClear()
    next(now + 100)
    expect(rendered).not.toHaveBeenCalled()
    dispose()
  },
  25000,
)
