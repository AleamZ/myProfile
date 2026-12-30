import type * as T from 'three'
import type { Kit } from './kit'

/*
 * Rotation convention. With every joint at zero, arms and legs hang straight along local -Y,
 * the robot faces +Z and the back of each hand faces +Z (palms towards -Z, thumbs inwards).
 *   shoulder.x < 0 raises the arm forwards; shoulder.z raises it sideways (index 1, the arm at
 *   +X, uses positive z; index 0 uses negative z)
 *   elbow.x < 0 flexes the forearm forwards; hip.x < 0 lifts the thigh; knee.x > 0 flexes back
 *   digits[n].x > 0 curls a finger towards the palm; ankle.x < 0 points the toes up
 */
export type Arm = {
  shoulder: T.Group
  elbow: T.Group
  wrist: T.Group
  digits: T.Group[] // three fingers, then the thumb
}
export type Leg = { hip: T.Group; knee: T.Group; ankle: T.Group }

export const moods = [
  'neutral',
  'happy',
  'joy',
  'curious',
  'focus',
  'surprised',
  'wink',
  'sleepy',
  'love',
  'determined',
  'dizzy',
] as const
export type Mood = (typeof moods)[number]
export type Face = {
  // Cross-fades to an expression. Repeated calls with the current mood are free.
  mood(next: Mood): void
  // Pupils/eyes shift on the glass. Both in -1..1.
  look(x: number, y: number): void
  // 0 open, 1 closed.
  blink(amount: number): void
  // 0 dark visor, 1 fully booted.
  boot(amount: number): void
  update(t: number, dt: number, still: boolean): void
}
export type Robot = {
  root: T.Group // placed by the world; origin between head and torso
  torso: T.Group // everything except the legs
  head: T.Group // child of torso, pivot at the neck-side centre of the helmet (0, 1.02, 0)
  aerial: T.Group // base of the antenna
  whip: T.Group[] // antenna segments, base to tip, each a child of the previous one
  ears: T.Group[] // [-X, +X]; the inner rings may spin
  arms: [Arm, Arm] // [-X, +X]
  legs: [Leg, Leg] // [-X, +X]
  nozzles: T.Object3D[] // exhaust points, local -Y is the thrust direction
  face: Face
  // Materials life: reactor pulse, ear lights. `energy` 0..1 follows effort (flight, tricks).
  update(t: number, dt: number, energy: number, still: boolean): void
  dispose(): void
}
export type Actor = Kit & Robot

// One chapter diorama. Sets live in `studio` space: about 5 units wide and 5.2 tall, with the
// origin at the centre of the column opposite the copy.
export type SetFrame = {
  t: number
  dt: number
  still: boolean
  amount: number // 0 hidden, 1 at rest. Eased; drives the build-in/out choreography
  travel: number // step - index, -0.5..0.5. Negative while arriving from above
  depth: number // 0..1 scroll position within the chapter
  follow: number // pointer/scroll parallax, about -1..1
  tint: T.Color // chapter colour
  direct: boolean // drawn without the HDR target, where additive light lands much brighter
}
export type StageSet = {
  group: T.Group
  update(frame: SetFrame): void
  // Bumped whenever async content arrives so a paused scene redraws.
  readonly version?: number
  // Only for resources scene.traverse cannot see (textures, render targets, mixers).
  dispose?(): void
}
export type SetFactory = (kit: Kit, low: boolean) => StageSet

// ---- Motion -------------------------------------------------------------------------------
export type Trick = 'flip' | 'spin' | 'dance' | 'cheer'
export type RigInput = {
  t: number
  dt: number
  still: boolean // reduced motion: hold one good-looking pose per chapter
  mobile: boolean
  // 0 home, 1 TestOps, 2 Hamlet, 3 HOKA, 4 Music Together, 5 GenFlow, 6..8 employers,
  // 9 education, 10 skills, 11 AI workflow, 12 contact, 13 journey (space helmet).
  progress: number
  // Presence 0..1 of the chapters that share a beat with another one.
  workspace: number // seated on the desk's right end, monitor to the robot's left
  guilink: number // sitting on top of a parcel
  sales: number // hovering above a bar chart
  education: number // standing on a medallion, graduation cap on
  arch: number // 0 docked .. 1 at the middle of a flight between chapters
  travel: number // -1..1, smoothed scroll direction and strength
  lean: number // -1..1, screen direction of the current flight times arch
  speed: number // chapters per second, signed, clamped to -5..5
  dive: number // 0..1 inside the tunnel between employers, camera behind the robot
  guide: number // 0..1 leading through the story, the pictures at +X (above it on a phone)
  steer: { x: number; y: number } // -1..1 piloting inside the tunnel
  gaze: { x: number; y: number } // -1..1 target the robot looks at, +x screen right, +y up
  gazing: boolean // the pointer moved recently
  side: number // +1 robot on the right of the copy, -1 on the left
  reading: boolean // the pointer is over the project copy
  hover: boolean // the pointer is over the hero name
  greet: number // seconds since the last greeting; Infinity if none
  landed: number // seconds since the robot last docked at a chapter
  idle: number // seconds since the visitor did anything
}
// Added by the world to the robot's own placement. Units are robot units (head is 2.66 wide).
export type RigPose = {
  lift: number
  pitch: number
  yaw: number
  roll: number
  energy: number // 0..1 effort, drives thrusters and reactor
}
export type Rig = {
  update(input: RigInput): RigPose
  // Ignored while a trick is running, in the tunnel or in reduced motion.
  play(trick: Trick): void
  readonly busy: boolean
}
export type EffectsInput = {
  t: number
  dt: number
  still: boolean
  unit: number // world scale of the layout; the robot is drawn at root.scale.x
  progress: number
  speed: number
  energy: number
  dive: number
  landed: number // seconds since docking
  chapter: number // beat the robot last docked at
  // Beam from one hand to a point in the world; 0 power hides it.
  link: { at: T.Vector3; arm: 0 | 1; power: number; tint: T.Color }
  tint: T.Color
}
export type Effects = { update(input: EffectsInput): void; dispose(): void }

// ---- Light and sky ------------------------------------------------------------------------
export type SkyFrame = {
  t: number
  dt: number
  still: boolean
  aspect: number
  step: number // 0..11, see sets; 0 is the hero with the planet limb
  progress: number // 0..13
  point: T.Vector2 // 0..1 screen position of the chapter's light, behind the robot
  tint: T.Color
  warp: number // -1..1 signed scroll speed; stretches the stars
  dive: number
  pan: T.Vector2 // parallax offset, about -1..1
}
export type Sky = {
  meshes: T.Object3D[]
  /** Starts building the shaders without blocking; resolves when they are ready. */
  compile(): Promise<unknown>[]
  prepare(step: number): void // lazy photo backdrops for beats 2 and 3
  update(frame: SkyFrame): void
  readonly version: number // bumped when a photo finishes loading
  dispose(): void
}
export type OpticsFrame = {
  t: number
  warp: number // 0..1 radial smear and fringe during fast travel
  dive: number
  tint: T.Color
}
export type Optics = {
  /** Starts building the shaders without blocking; resolves when they are ready. */
  compile(): Promise<unknown>[]
  // tier 1 = reduced cost, tier 2 = full
  render(frame: OpticsFrame, tier: 1 | 2): void
  dispose(): void
}
