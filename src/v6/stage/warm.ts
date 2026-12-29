import * as T from 'three'

type Program = { program?: object; isReady(): boolean }

/**
 * Builds the shaders of an object and resolves once the driver has finished them.
 *
 * `compileAsync` watches whatever program each material uses at the moment. A frame drawn for
 * another output meanwhile makes it watch the wrong one, and a disposed material makes it throw.
 */
export function prepare(
  renderer: T.WebGLRenderer,
  root: T.Object3D,
  camera: T.Camera,
  scene?: T.Scene,
) {
  const pending = new Set<Program>()
  for (const material of renderer.compile(root, camera, scene)) {
    const { programs } = renderer.properties.get(material) as { programs?: Map<string, Program> }
    programs?.forEach((program) => pending.add(program))
  }
  return new Promise<void>((done) => {
    const poll = () => {
      for (const p of pending) if (!p.program || p.isReady()) pending.delete(p)
      if (pending.size) setTimeout(poll, 10)
      else done()
    }
    poll()
  })
}

/**
 * Prepares scenery before the visitor scrolls to it.
 *
 * Shaders, vertex buffers and textures otherwise reach the GPU on the frame that first shows them,
 * which stalls the page in the middle of a transition. Each root is compiled in the background,
 * then drawn once into a tiny target, one root at a time between regular frames.
 *
 * `hdr` tells which output path the frames currently take, since that is part of every shader.
 */
export function createWarmer(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera,
  hdr: () => boolean,
) {
  const able = typeof renderer.compile === 'function'
  const probe = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType })
  const queue: { root: T.Object3D; ready: boolean; asked: boolean; copies?: T.Object3D[] }[] = []
  const textures: T.Texture[] = []
  const seen = new WeakSet<T.Texture>()
  const known = new WeakSet<T.Object3D>(),
    waiting = new Set<T.Object3D>()
  let rest = 0,
    disposed = false

  function build(root: T.Object3D, output = hdr()) {
    known.add(root)
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(output ? probe : null)
    const ready = prepare(renderer, root, camera, scene)
    renderer.setRenderTarget(previous)
    return ready
  }
  function present(o: T.Object3D | null) {
    while (o && o !== scene) o = o.parent
    return !!o
  }
  function collect(root: T.Object3D) {
    root.traverse((o) => {
      const material = (o as T.Mesh).material
      if (!material) return
      for (const m of [material].flat() as T.Material[]) {
        for (const value of Object.values(m)) {
          if (!(value instanceof T.Texture) || seen.has(value)) continue
          if (value instanceof T.CanvasTexture || !value.image) continue
          seen.add(value)
          textures.push(value)
        }
      }
    })
  }
  // Draws everything below the root regardless of its current scroll state.
  function touch(root: T.Object3D) {
    const output = hdr()
    const undo: [T.Object3D, boolean, boolean][] = []
    const force = (o: T.Object3D) => {
      undo.push([o, o.visible, o.frustumCulled])
      o.visible = true
      o.frustumCulled = false
    }
    const line = new Set<T.Object3D>()
    for (let o: T.Object3D | null = root.parent; o && o !== scene; o = o.parent) line.add(o)
    let top = root
    while (top.parent && top.parent !== scene) top = top.parent
    for (const child of scene.children) {
      if (child === top || (child as T.Light).isLight) continue
      undo.push([child, child.visible, child.frustumCulled])
      child.visible = false
    }
    // Siblings along the way stay as they are, so only this root is added to the draw.
    line.forEach(force)
    root.traverse(force)
    const previous = renderer.getRenderTarget()
    if (output) renderer.setRenderTarget(probe)
    else {
      renderer.setScissorTest(true)
      renderer.setScissor(0, 0, 1, 1)
    }
    renderer.render(scene, camera)
    if (!output) renderer.setScissorTest(false)
    renderer.setRenderTarget(previous)
    for (const [o, visible, culled] of undo.reverse()) {
      o.visible = visible
      o.frustumCulled = culled
    }
  }

  return {
    able,
    build,
    add(...roots: T.Object3D[]) {
      if (!able) return
      for (const root of roots) {
        queue.push({ root, ready: false, asked: false })
        // Something already on screen stays there while its new parts are prepared.
        if (!known.has(root)) waiting.add(root)
      }
    },
    /**
     * Keeps something that just joined a scene on screen hidden until it can be drawn at once.
     * The visitor may be looking at its place already, so it goes ahead of the rest. Copies share
     * everything with the first one, which is the only one that needs preparing.
     */
    admit(...copies: T.Object3D[]) {
      if (!able) return
      for (const o of copies) o.visible = false
      queue.unshift({ root: copies[0], ready: false, asked: false, copies })
    },
    /** True until the shaders of a new root exist. Showing it earlier would freeze the page. */
    waiting: (root: T.Object3D) => waiting.has(root),
    get idle() {
      return !queue.length && !textures.length
    },
    /** Call before the frame is drawn. */
    step(draw: boolean) {
      if (!able || disposed || rest-- > 0) return
      // Models can be released again while they wait.
      for (let i = queue.length; i--;)
        if (queue[i].copies && !present(queue[i].root)) queue.splice(i, 1)
      // The driver builds in parallel, so ask for everything first and spread only the asking.
      const next = queue.find((job) => !job.asked)
      if (next) {
        next.asked = true
        if (!next.copies) collect(next.root)
        const done = () => {
          next.ready = true
          waiting.delete(next.root)
        }
        build(next.root).then(done, done)
        rest = next.copies ? 0 : 1
        return
      }
      if (!draw) return
      const at = queue.findIndex((job) => job.ready)
      const texture = !queue[at]?.copies && textures.shift()
      if (texture) {
        renderer.initTexture(texture)
        rest = 1
        return
      }
      if (at < 0) return
      const [job] = queue.splice(at, 1)
      touch(job.root)
      job.copies?.forEach((o) => (o.visible = true))
      rest = job.copies ? 1 : 4
    },
    dispose() {
      disposed = true
      queue.length = textures.length = 0
      waiting.clear()
      probe.dispose()
    },
  }
}
