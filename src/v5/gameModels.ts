import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'

// Source rigs: Hoca/Aquarium/KinhNgoc/Fish. Only embedded texture resolution changes.
const shoal = [
  ['Thuy_Lv04', -1.46, 1.73, 1.09],
  ['Hoa_Lv02', 1.57, 1.59, 1.03],
  ['Kim_Lv02', -2.01, -0.34, 0.81],
  ['Moc_Lv02', 1.95, -0.69, 0.88],
  ['Tho_Lv02', -0.32, -1.92, 0.88],
] as const

// Hamlet's Village/Kit, Village/Trees and Village/Houses, arranged as a small lakeside diorama.
// Each placement is [x, z, uniform scale, heading].
const village: Record<string, number[][]> = {
  cottage_small: [[-0.94, -0.25, 0.51, 0.46]],
  house_halftimber_small: [[0.58, -1.12, 0.63, -0.18]],
  tree_willow_pond: [[1.52, -0.04, 0.96, -0.46]],
  tree_oak_round: [
    [-1.67, 0.62, 0.59, 0.14],
    [-1.33, -1.08, 0.85, 1.3],
    [-0.44, -1.68, 0.76, 0.21],
    [1.31, -1.05, 0.62, 1.45],
    [1.4, 1.12, 0.41, 0.15],
  ],
  bridge_arch: [[0.05, 1.13, 0.39, 1.47]],
  flower_clump: [
    [-0.93, 1.33, 0.47, 0.67],
    [-1.12, 1.12, 0.35, 0.3],
    [1.01, 1.53, 0.38, 1.4],
    [1.45, 0.67, 0.51, 0.11],
    [-1.46, 0.98, 0.48, 0.2],
  ],
}

function free(model: T.Group) {
  model.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    if (o instanceof T.SkinnedMesh) o.skeleton.dispose()
    o.geometry.dispose()
    for (const mat of [o.material].flat()) {
      for (const v of Object.values(mat)) {
        if (v instanceof T.Texture) {
          v.dispose()
          v.image?.close?.()
        }
      }
      mat.dispose()
    }
  })
}

/** `admit` receives each model with its copies as it lands, to prepare it before it is drawn. */
export function gameModels(
  island: T.Group,
  sea: T.Group,
  admit: (...copies: T.Object3D[]) => void = () => {},
) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const assets: T.Group[] = []
  const swimmers: { fish: T.Group; mixer: T.AnimationMixer; i: number }[] = []
  let disposed = false,
    hamlet = false,
    hoka = false
  function load(name: string, add: (asset: GLTF) => void) {
    loader.load(
      '/v5-models/' + name + '.glb',
      (asset) => {
        if (disposed) {
          free(asset.scene)
          return
        }
        asset.scene.traverse((o) => {
          if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) {
            o.material.envMapIntensity = 0.38
            o.material.color.multiplyScalar(0.63)
          }
        })
        add(asset)
        assets.push(asset.scene)
      },
      undefined,
      (error) => console.warn('Model unavailable', name, error),
    )
  }

  function update(t: number, step: number, follow: number) {
    if (!hamlet && Math.abs(step - 2) < 1.25) {
      hamlet = true
      for (const [name, placements] of Object.entries(village)) {
        load(name, ({ scene }) => {
          const copies = placements.map(([x, z, scale, heading], i) => {
            const prop = i ? scene.clone() : scene
            prop.position.set(x, 0.15, z)
            prop.rotation.y = heading
            prop.scale.setScalar(scale)
            island.add(prop)
            return prop
          })
          admit(...copies)
        })
      }
    }
    if (!hoka && Math.abs(step - 3) < 1.22) {
      hoka = true
      shoal.forEach(([name, , , scale], i) => {
        load(name + '_Swim', ({ scene, animations }) => {
          const fish = new T.Group()
          fish.add(scene)
          sea.add(fish)
          admit(fish)
          fish.scale.setScalar(scale)
          const mixer = new T.AnimationMixer(scene)
          mixer.clipAction(animations[0]).play()
          swimmers.push({ fish, mixer, i })
        })
      })
    }
    if (!sea.parent?.visible) return
    for (const { fish, mixer, i } of swimmers) {
      const [, x, y] = shoal[i]
      const a = t * (0.59 + i * 0.044) + i * 2.38
      mixer.setTime(t * (0.81 + i * 0.069) + i * 0.43)
      // Local +Z points to the nose. Keep the five silhouettes clear of the visor.
      fish.position.set(
        x + follow * (0.4 + i * 0.075) + Math.sin(a) * (i === 4 ? 0.81 : 0.28),
        y + 0.19 * Math.cos(a * 1.37),
        0.34 + 0.53 * Math.cos(a),
      )
      fish.rotation.set(
        -0.14 * Math.sin(a * 1.37),
        (x < 0 ? 1 : -1) * (1.07 + 0.26 * Math.sin(a)),
        0.13 * Math.cos(a),
        'YXZ',
      )
    }
  }
  return {
    update,
    get version() {
      return assets.length
    },
    dispose() {
      disposed = true
      swimmers.forEach(({ mixer }) => mixer.stopAllAction())
      island.clear()
      sea.clear()
      assets.forEach(free)
    },
  }
}
