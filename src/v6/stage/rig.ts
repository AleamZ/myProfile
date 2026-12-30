import * as T from 'three'
import { clamp, ease } from '../../v3/journey'
import type { Arm, Mood, Rig, RigInput, RigPose, Robot, Trick } from './types'

/*
 * Character animation in three layers.
 *   1. Every beat writes a pose: hand goals in torso space, joint angles for the rest, plus where
 *      it would like to look. Beats are mixed by proximity, then reactions are laid on top.
 *   2. Each channel chases its goal through an exact damped spring. Stiffness falls from the eyes
 *      to the head, the torso and the limbs, which is where lead, drag and settle come from.
 *   3. Rhythm that must stay on the beat (breath, scratches, waves) is added after the springs.
 * Hands are solved with two-bone IK, so they travel on arcs and never enter the body.
 */

const L = 0,
  R = 1
// Channels
const PITCH = 0,
  YAW = 1,
  ROLL = 2,
  LIFT = 3,
  TORSO = 4, // rotation xyz, about the pelvis
  SHIFT = 7, // torso offset xyz
  SQUASH = 10,
  HEAD = 11, // rotation xyz
  NECK = 14, // head offset xyz
  LOOK = 17, // attention x, y
  SHARE = 19, // how much the visitor's pointer may take over the attention
  HOVER = 20, // 1 floating, 0 supported by something
  EFFORT = 21,
  ARM = 22,
  ARM_SIZE = 16,
  // Offsets inside an arm. x runs outwards from the body on both sides.
  HAND = 0,
  POLE = 3,
  PALM = 6,
  WRIST = 9,
  FINGER = 11, // index, middle, ring
  SPREAD = 14,
  THUMB = 15,
  LEG = ARM + ARM_SIZE * 2,
  LEG_SIZE = 6, // hip x, y, z, knee, ankle x, z
  AIM = LEG + LEG_SIZE * 2, // eyes xy, head xy, torso x
  SIZE = AIM + 5

class Pose {
  readonly v = new Float32Array(SIZE)
  clear() {
    this.v.fill(0)
    return this
  }
  // Neutral hover every beat starts from.
  rest() {
    this.clear()
    this.v[SQUASH] = 1
    this.v[SHARE] = 1
    this.v[HOVER] = 1
    this.hand(L, 1.02, -1.2, 0.16, 0.35).pole(L, 0.7, -0.1, -0.8).palm(L, -1, 0, -0.3)
    this.hand(R, 1.02, -1.2, 0.16, 0.35).pole(R, 0.7, -0.1, -0.8).palm(R, -1, 0, -0.3)
    this.leg(L, -0.2, -0.08, 0.34, 0.12).leg(R, 0.02, 0.1, 0.2, 0.16)
    return this
  }
  root(pitch: number, yaw: number, roll: number, lift = 0) {
    return this.write(PITCH, pitch, yaw, roll).set(LIFT, lift)
  }
  torso(pitch: number, yaw: number, roll: number) {
    return this.write(TORSO, pitch, yaw, roll)
  }
  shift(x: number, y: number, z: number) {
    return this.write(SHIFT, x, y, z)
  }
  head(pitch: number, yaw: number, roll: number) {
    return this.write(HEAD, pitch, yaw, roll)
  }
  look(x: number, y: number, share = 1) {
    this.v[LOOK] = x
    this.v[LOOK + 1] = y
    this.v[SHARE] = share
    return this
  }
  hand(side: number, x: number, y: number, z: number, curl?: number) {
    this.write(ARM + side * ARM_SIZE + HAND, x, y, z)
    return curl === undefined ? this : this.grip(side, curl, curl, curl * 0.7, 0)
  }
  pole(side: number, x: number, y: number, z: number) {
    return this.write(ARM + side * ARM_SIZE + POLE, x, y, z)
  }
  palm(side: number, x: number, y: number, z: number) {
    return this.write(ARM + side * ARM_SIZE + PALM, x, y, z)
  }
  // Positive bend closes the hand towards the palm; positive swing tips it outwards.
  wrist(side: number, bend: number, swing = 0) {
    this.v[ARM + side * ARM_SIZE + WRIST] = bend
    this.v[ARM + side * ARM_SIZE + WRIST + 1] = swing
    return this
  }
  grip(side: number, index: number, rest: number, thumb: number, spread: number) {
    const at = ARM + side * ARM_SIZE
    this.write(at + FINGER, index, rest, rest * 1.08)
    this.v[at + SPREAD] = spread
    this.v[at + THUMB] = thumb
    return this
  }
  // Positive splay moves the foot outwards.
  leg(side: number, hip: number, splay: number, knee: number, ankle: number, turn = 0) {
    const at = LEG + side * LEG_SIZE
    this.write(at, hip, turn, splay)
    this.v[at + 3] = knee
    this.v[at + 4] = ankle
    this.v[at + 5] = -splay * 0.6
    return this
  }
  set(channel: number, value: number) {
    this.v[channel] = value
    return this
  }
  add(channel: number, value: number) {
    this.v[channel] += value
    return this
  }
  write(at: number, x: number, y: number, z: number) {
    this.v[at] = x
    this.v[at + 1] = y
    this.v[at + 2] = z
    return this
  }
  gather(from: Pose, weight: number) {
    for (let i = 0; i < SIZE; i++) this.v[i] += from.v[i] * weight
  }
  mix(to: Pose, weight: number, start = 0, end = SIZE) {
    if (weight <= 0) return
    for (let i = start; i < end; i++) this.v[i] += (to.v[i] - this.v[i]) * weight
  }
  mixArm(to: Pose, side: number, weight: number) {
    this.mix(to, weight, ARM + side * ARM_SIZE, ARM + (side + 1) * ARM_SIZE)
  }
  scale(weight: number, start = 0, end = SIZE) {
    for (let i = start; i < end; i++) this.v[i] *= weight
  }
}

type Beat = {
  // Moment of the loop that reads best as a photograph.
  key: number
  write(t: number, pose: Pose, live: Pose, input: RigInput): Mood
}

const TAU = Math.PI * 2
const fract = (x: number) => x - Math.floor(x)
const hash = (n: number) => fract(Math.sin(n * 127.1 + 11.7) * 43758.5453)
const wave = (t: number, period: number, phase = 0) => Math.sin(TAU * (t / period + phase))
// Fades in over a..b and out over c..d. Safe for Infinity.
const span = (u: number, a: number, b: number, c: number, d: number) =>
  ease((u - a) / (b - a)) * (1 - ease((u - c) / (d - c)))
// Looping keyframes: [period, time, value, time, value, ...] with eased segments.
function track(t: number, keys: readonly number[]) {
  const period = keys[0],
    time = t - Math.floor(t / period) * period,
    last = keys.length - 2
  let i = 1
  while (i < last && keys[i + 2] <= time) i += 2
  const wrap = i === last || time < keys[1]
  const from = time < keys[1] ? last : i,
    to = wrap ? 1 : i + 2
  const start = keys[from] - (time < keys[1] ? period : 0),
    end = keys[to] + (wrap && time >= keys[1] ? period : 0)
  return keys[from + 1] + (keys[to + 1] - keys[from + 1]) * ease((time - start) / (end - start))
}

// Seconds between two pulses fired at the agent in chapter 11. Shared with effects.ts.
export const pulsePeriod = 1.6
const tempo = 112 / 60

const home: Beat = {
  key: 2.4,
  write(t, p, live) {
    const sway = track(t, [9.2, 0, 1, 3.4, 1, 4.6, -0.7, 8, -0.7])
    const offer = track(t, [9.2, 0.9, 0, 1.7, 1, 3, 1, 3.9, 0])
    p.root(0.02, 0, -0.03 * sway, 0)
    p.torso(-0.02, 0.1 * sway, -0.1 * sway).shift(0.1 * sway, 0, 0)
    p.head(0.02, -0.06 * sway, 0.12 * sway)
    p.look(track(t, [9.2, 0, 0, 4.4, 0, 5, 0.55, 6.6, 0.55, 7.2, 0]), 0.05)
    p.hand(L, 0.99, -1.03, 0.2, 0.55).pole(L, 1, 0.12, -0.5).palm(L, -1, -0.35, -0.1)
    p.wrist(L, 0.35, -0.2)
    p.hand(R, 1.2 + 0.1 * offer, -1.13 + 0.42 * offer, 0.34 + 0.3 * offer)
    p.pole(R, 0.75, -0.7, -0.7).palm(R, -0.6 + 0.6 * offer, 0.9 * offer, 0.1 + 0.4 * offer)
    p.grip(R, 0.3 - 0.2 * offer, 0.42 - 0.26 * offer, 0.2, 0.3 + 0.5 * offer)
    p.wrist(R, -0.3 * offer, 0.1)
    p.leg(L, -0.42 + 0.12 * sway, 0.04, 0.72 - 0.2 * sway, 0.34, -0.1)
    p.leg(R, 0.04 + 0.12 * sway, 0.13, 0.16 - 0.1 * sway, 0.2, 0.16)
    live.leg(L, 0.09 * wave(t, 3.7), 0, -0.07 * wave(t, 3.7, 0.2), 0)
    live.leg(R, -0.07 * wave(t, 3.7), 0, 0.06 * wave(t, 3.7, 0.2), 0)
    return offer > 0.5 ? 'happy' : 'neutral'
  },
}

// Shows the pictures of the story, then turns back to the visitor.
const guiding: Beat = {
  key: 1.9,
  write(t, p, live, { mobile }) {
    const show = track(t, [8.6, 0.5, 0, 1.3, 1, 3.9, 1, 4.8, 0]),
      up = mobile ? 1 : 0.35
    const sway = track(t, [8.6, 4.9, 0, 6, 1, 7.4, -0.6, 8.4, 0])
    p.root(0.02, 0.16 * show, -0.03 * show - 0.03 * sway, 0)
    p.torso(-0.02, 0.18 * show, -0.09 * show - 0.08 * sway).shift(0.07 * show + 0.06 * sway, 0, 0)
    p.head(0.02 - 0.1 * up * show, 0.05 * show, 0.08 * show + 0.1 * sway)
    p.look(0.85 * show, 0.05 + 0.55 * up * show, 1 - 0.7 * show)
    p.hand(R, 1.12 + 0.3 * show, -1.12 + (0.62 + 0.35 * up) * show, 0.24 + 0.24 * show)
    p.pole(R, 0.8, -0.6, -0.7).palm(R, -0.6 + 0.6 * show, 0.9 * show, 0.1 + 0.45 * show)
    p.grip(R, 0.3 - 0.25 * show, 0.4 - 0.28 * show, 0.2, 0.25 + 0.45 * show)
    p.wrist(R, -0.25 * show, 0.1)
    p.hand(L, 1, -1.04, 0.2, 0.5).pole(L, 1, 0.12, -0.5).palm(L, -1, -0.35, -0.1)
    p.wrist(L, 0.35, -0.2)
    p.leg(L, -0.4 + 0.1 * sway, 0.05, 0.7 - 0.16 * sway, 0.34, -0.1)
    p.leg(R, 0.04 + 0.1 * sway, 0.12, 0.18 - 0.08 * sway, 0.22, 0.14)
    live.leg(L, 0.08 * wave(t, 3.3), 0, -0.07 * wave(t, 3.3, 0.2), 0)
    live.leg(R, -0.07 * wave(t, 3.3), 0, 0.06 * wave(t, 3.3, 0.2), 0)
    return show > 0.4 ? 'happy' : 'neutral'
  },
}

// Seated on the right end of the desk, the monitor is at its -X side.
const work: Beat = {
  key: 1,
  write(t, p, live) {
    const visitor = track(t, [8, 0, 1, 2.6, 1, 3.3, 0, 7, 0, 7.7, 1])
    const typing = (1 - visitor) * ease(wave(t, 2.6) + 0.6)
    p.set(HOVER, 0)
    p.torso(0.03 + 0.05 * (1 - visitor), -0.2 * (1 - visitor), 0.05 - 0.1 * (1 - visitor))
    p.shift(-0.05 * (1 - visitor), 0, 0)
    p.head(0.04, 0, 0.1 * visitor - 0.05)
    p.look(-1.05 * (1 - visitor), 0.02 - 0.2 * (1 - visitor), 0.75)
    p.hand(R, 1.12, -1.18, -0.06).pole(R, 0.6, 0.2, -1).palm(R, 0, -1, 0)
    p.grip(R, 0.12, 0.16, 0.1, 0.5).wrist(R, -0.95)
    p.hand(L, 1 - 0.16 * visitor, -1 - 0.06 * visitor, 0.6).pole(L, 0.9, -0.3, -0.6)
    p.palm(L, 0, -1, 0).grip(L, 0.25, 0.35, 0.2, 0.25).wrist(L, -0.15)
    const drum = typing * Math.max(0, wave(t, 0.26))
    live.write(ARM + HAND, 0, 0.05 * drum, 0)
    live.write(ARM + FINGER, 0.5 * drum, 0.45 * typing * Math.max(0, wave(t, 0.26, 0.4)), 0)
    // Two legs of the same pendulum, out of phase, the lower leg lagging the thigh.
    p.leg(L, -1.42, 0.02, 1.02, -0.1).leg(R, -1.36, 0.09, 1.2, -0.06)
    live.leg(L, 0.06 * wave(t, 1.9), 0, 0.42 * wave(t, 1.9, -0.1), 0.1 * wave(t, 1.9, -0.25))
    live.leg(R, 0.06 * wave(t, 1.9, 0.45), 0, 0.36 * wave(t, 1.9, 0.35), 0)
    return visitor > 0.5 ? 'happy' : 'focus'
  },
}

// Conducts the pipeline: reaches out, presses a node, watches it pass, moves on.
const testops: Beat = {
  key: 1.05,
  write(t, p, live) {
    const right = track(t, [6.4, 0, 0, 0.55, -0.35, 0.9, 1, 1.25, 1, 1.8, 0.35, 3, 0]),
      left = track(t, [6.4, 3, 0, 3.6, -0.35, 3.95, 1, 4.3, 1, 4.9, 0.35, 6.2, 0])
    const turn = track(t, [6.4, 0.5, 0.7, 1.5, 0.7, 3.3, -0.8, 4.6, -0.8, 6.1, 0.1])
    const pass = Math.max(span(fract(t / 6.4) * 6.4, 1.3, 1.6, 2.3, 2.8), 0)
    p.root(0.06, 0.16 * turn, -0.05 * turn, 0)
    p.torso(0.07, 0.2 * turn, -0.07 * turn).shift(0.05 * turn, 0, 0)
    p.head(0.06, 0.04 * turn, 0.06 * turn).look(0.75 * turn, -0.75, 0.55)
    p.hand(R, 1.18 - 0.08 * right, -0.68 - 0.16 * right, 0.58 + 0.2 * right)
    p.pole(R, 1, -0.35, -0.5).palm(R, -0.1, -1, 0.25)
    p.grip(R, 0.02, 0.5 + 0.4 * ease(right), 0.55, 0.12).wrist(R, 0.24 * right - 0.18)
    p.hand(L, 1.2 - 0.08 * left, -0.62 - 0.2 * left, 0.54 + 0.22 * left)
    p.pole(L, 1, -0.35, -0.5).palm(L, -0.1, -1, 0.25)
    p.grip(L, 0.04 + 0.1 * (1 - left), 0.18 + 0.7 * ease(left), 0.4, 0.5 - 0.4 * left)
    p.wrist(L, 0.24 * left - 0.2)
    p.leg(L, -0.5, 0.1, 0.86, 0.3).leg(R, 0.02, 0.12, 0.34, 0.3)
    live.leg(L, 0.07 * wave(t, 3.1), 0, 0.08 * wave(t, 3.1, 0.2), 0)
    live.leg(R, 0.07 * wave(t, 3.1, 0.5), 0, 0.08 * wave(t, 3.1, 0.7), 0)
    live.set(HEAD, 0.1 * pass * wave(t, 0.5))
    return pass > 0.4 ? 'happy' : 'focus'
  },
}

// Perched above the toy island like on a balcony rail.
const hamlet: Beat = {
  key: 2.6,
  write(t, p, live) {
    const point = track(t, [7.6, 1.5, 0, 2.3, 1, 4, 1, 4.8, 0])
    const gaze = track(t, [7.6, 0, -0.7, 1.4, -0.6, 2, 0.75, 4.3, 0.75, 5.2, 0, 6.6, 0])
    p.root(0.08, 0, 0.04, 0).set(HOVER, 0.75)
    p.torso(0.09, 0.14 * gaze, 0.05 - 0.09 * point).shift(-0.05 * point, 0, 0)
    p.head(0.03, 0, 0.09 - 0.17 * point).look(gaze, -0.68 + 0.4 * ease(1 - Math.abs(gaze)), 0.6)
    p.hand(L, 1.1, -1.16, 0.12, 0.3).pole(L, 1, 0.1, -0.7).palm(L, -0.2, -1, 0)
    p.wrist(L, -0.7, 0.15)
    p.hand(R, 1.1 + 0.27 * point, -1.14 + 0.42 * point, 0.14 + 0.48 * point)
    p.pole(R, 0.9, -0.3, -0.8).palm(R, -0.35 * point - 0.15, -1, 0)
    p.grip(R, 0.3 - 0.28 * point, 0.3 + 0.62 * point, 0.2 + 0.4 * point, 0.15)
    p.wrist(R, -0.7 + 0.62 * point)
    p.leg(L, -1.3, 0.03, 0.8, 0.02).leg(R, -1.22, 0.12, 0.92, 0.02)
    live.leg(L, 0.1 * wave(t, 1.3), 0, 0.56 * wave(t, 1.3, -0.1), 0.18 * wave(t, 1.3, -0.25))
    live.leg(R, 0.1 * wave(t, 1.3, 0.5), 0, 0.56 * wave(t, 1.3, 0.4), 0.18 * wave(t, 1.3, 0.25))
    return point > 0.5 ? 'joy' : 'happy'
  },
}

// Slow breaststroke. Everything drags through water, nothing stops.
const reef: Beat = {
  key: 1.35,
  write(t, p, live) {
    const stroke = track(t, [3.6, 0, 0, 1.15, 1, 2.1, 0.55, 3.1, 0])
    const thrust = track(t, [3.6, 0.2, 0, 0.9, 1, 1.9, 0.4, 3, 0])
    const drift = wave(t, 11)
    p.root(0.5 - 0.1 * thrust, 0.3 * drift, 0.16 * wave(t, 8.5, 0.2), 0.12 * thrust - 0.06)
    p.torso(0.04 - 0.08 * stroke, 0.06 * drift, 0.05 * wave(t, 8.5))
    p.head(-0.34 + 0.06 * stroke, 0.04, -0.08 * wave(t, 8.5, 0.1))
    p.look(track(t, [9.4, 0, 0.7, 2.6, 0.7, 3.6, -0.75, 7, -0.75, 8.2, 0]), 0.12, 0.6)
    for (let i = L; i <= R; i++) {
      const s = stroke + (i ? 0.05 : -0.05) * drift
      p.hand(i, 0.62 + 0.86 * s, -0.42 - 0.2 * Math.sin(Math.PI * clamp(s)), 0.84 - 0.78 * s, 0.1)
      p.pole(i, 1, -0.15, -0.35 - 0.3 * s).palm(i, 0.35 + 0.2 * s, -0.4, -0.9 + 0.4 * s)
      p.grip(i, 0.08, 0.12, 0.15, 0.12 + 0.2 * s).wrist(i, 0.35 - 0.6 * s)
    }
    p.leg(L, 0.24, 0.08, 0.44, 0.62).leg(R, 0.24, 0.1, 0.44, 0.62)
    live.leg(L, 0.3 * wave(t, 1.8), 0, 0.26 * wave(t, 1.8, -0.22), 0.2 * wave(t, 1.8, -0.4))
    live.leg(R, 0.3 * wave(t, 1.8, 0.5), 0, 0.26 * wave(t, 1.8, 0.28), 0.2 * wave(t, 1.8, 0.1))
    return drift > 0.3 ? 'happy' : 'curious'
  },
}

const music: Beat = {
  key: 0.86,
  write(t, p, live) {
    const count = t * tempo,
      phase = fract(count),
      bar = fract(count / 8)
    // Falls fast on the beat, floats back up.
    const nod = Math.sin(Math.PI * Math.pow(phase, 0.62)) ** 2,
      side = Math.sin(Math.PI * count * 0.5)
    const scratch = span(bar, 0.02, 0.07, 0.42, 0.48) + span(bar, 0.72, 0.76, 0.94, 0.98)
    const flourish = span(bar, 0.5, 0.56, 0.64, 0.7)
    p.root(0.05, 0.08, 0.03, 0).torso(0.12, -0.1, 0.08).shift(-0.05, 0, 0)
    p.head(0.1, -0.06, -0.19).look(-0.25, -0.62, 0.35)
    // One cup pressed to the ear.
    p.hand(R, 1.44, -0.03, 0.18).pole(R, 0.7, -1, -0.45).palm(R, -1, 0.1, 0.12)
    p.grip(R, 0.22, 0.3, 0.1, 0.3).wrist(R, 0.42)
    p.hand(L, 0.84 + 0.2 * flourish, -0.98 + 0.42 * flourish, 0.72 - 0.06 * flourish)
    p.pole(L, 1, 0.1, -0.5).palm(L, 0, -1, 0.1)
    p.grip(L, 0.1, 0.16, 0.2, 0.45).wrist(L, 0.12 - 0.5 * flourish)
    p.leg(L, -0.18, 0.12, 0.42, 0.05).leg(R, -0.1, 0.16, 0.36, 0.02)
    live
      .set(HEAD, 0.17 * nod)
      .set(TORSO, 0.045 * nod)
      .set(LIFT, -0.075 * nod)
    live
      .set(HEAD + 2, 0.05 * side)
      .set(TORSO + 2, 0.045 * side)
      .set(SHIFT, 0.035 * side)
    live.set(LEG + 3, 0.16 * nod).set(LEG + LEG_SIZE + 3, 0.16 * nod)
    live.set(LEG, -0.1 * nod).set(LEG + LEG_SIZE, -0.1 * nod)
    live.set(LEG + LEG_SIZE + 4, -0.3 * nod)
    const rub = Math.sin(TAU * count * 2) * scratch
    live.write(ARM + HAND, 0.1 * rub, 0.02 * Math.abs(rub), 0.09 * Math.cos(TAU * count) * scratch)
    live.set(ARM + WRIST + 1, 0.3 * rub)
    return bar > 0.5 && bar < 0.72 ? 'wink' : 'joy'
  },
}

// Weightless inside the graph, tracing a link from node to node with one finger.
const genflow: Beat = {
  key: 2.5,
  write(t, p, live) {
    const x = track(t, [7.2, 0, -0.45, 1, -0.45, 2.7, 0.62, 3.5, 0.62, 5.6, 0.05, 6.4, 0.05]),
      y = track(t, [7.2, 0, -0.7, 1, -0.7, 2.7, 0.55, 3.5, 0.55, 5.6, -0.35, 6.4, -0.35])
    const tap = track(t, [7.2, 0.5, 0, 0.8, 1, 1.1, 0, 2.9, 0, 3.15, 1, 3.4, 0])
    p.root(-0.1 + 0.1 * wave(t, 9), 0.2 * wave(t, 12), 0.13 * wave(t, 10, 0.2), 0)
    p.torso(0.03, 0.17 * x, -0.06 * x - 0.03)
      .head(0, 0.02, -0.1 * x)
      .look(x * 0.95, y * 0.8, 0.45)
    p.hand(R, 0.98 + 0.42 * x, -0.42 + 0.3 * y, 0.76 - 0.12 * x + 0.1 * tap)
    p.pole(R, 0.8, -0.8, -0.4).palm(R, -0.35, -0.8, 0.3)
    p.grip(R, 0, 0.82, 0.55, 0).wrist(R, -0.1 + 0.15 * tap)
    p.hand(L, 1.42, -0.72 - 0.08 * y, 0.12)
      .pole(L, 0.5, -0.6, -0.8)
      .palm(L, -0.1, -0.8, 0.5)
    p.grip(L, 0.08, 0.2, 0.05, 0.75).wrist(L, -0.3)
    p.leg(L, -0.74, 0.12, 1.02, 0.38, -0.12).leg(R, 0.14, 0.18, 0.62, 0.42, 0.12)
    live.leg(L, 0.09 * wave(t, 5.2), 0, 0.12 * wave(t, 5.2, -0.15), 0)
    live.leg(R, 0.11 * wave(t, 5.2, 0.4), 0, 0.12 * wave(t, 5.2, 0.25), 0)
    return tap > 0.4 ? 'happy' : y > 0.2 ? 'curious' : 'focus'
  },
}

const parcel: Beat = {
  key: 0.4,
  write(t, p, live) {
    const pat = track(t, [5.2, 0.2, 0, 0.7, 1, 1.9, 1, 2.6, 0])
    p.set(HOVER, 0)
    p.torso(-0.05 + 0.05 * pat, 0.12 * pat, 0.04 - 0.15 * pat).shift(0.06 * pat, 0, 0)
    p.head(-0.03, 0, 0.06 - 0.02 * pat).look(0.6 * pat, -0.7 * pat, 0.8)
    p.hand(R, 1.26, -1.1, 0.12 + 0.06 * pat)
      .pole(R, 0.8, 0.3, -0.9)
      .palm(R, 0, -1, 0)
    p.grip(R, 0.08, 0.1, 0.1, 0.5).wrist(R, -0.8)
    // Proud: fist on the hip while seated.
    p.hand(L, 0.98, -1, 0.22, 0.7).pole(L, 1, 0.15, -0.45).palm(L, -1, -0.3, 0).wrist(L, 0.4)
    p.leg(L, -1.38, 0.06, 1.14, -0.05).leg(R, -1.32, 0.16, 0.86, -0.12)
    const tap = pat * Math.max(0, wave(t, 0.46))
    live.set(ARM + ARM_SIZE + HAND + 1, 0.17 * tap).set(ARM + ARM_SIZE + WRIST, 0.35 * tap)
    live.leg(L, 0, 0, 0.16 * wave(t, 2.6), 0).leg(R, 0, 0, 0.2 * wave(t, 2.6, 0.45), 0)
    return pat > 0.5 ? 'joy' : 'happy'
  },
}

// Surfs above the bars and draws the growth curve with the whole arm.
const growth: Beat = {
  key: 2.1,
  write(t, p, live) {
    const rise = track(t, [5.4, 0, 0, 0.5, -0.12, 1.9, 1, 3.2, 1, 4.4, 0])
    const pump = track(t, [5.4, 2.1, 0, 2.4, 1, 2.7, 0.2, 3, 1, 3.5, 0])
    p.root(0.05, 0.12, 0.13 - 0.2 * rise, 0.16 * rise - 0.06)
    p.torso(0.12 - 0.2 * rise, 0.12 + 0.1 * rise, 0.09 - 0.17 * rise).shift(0.05 * rise, 0, 0)
    p.head(-0.02 - 0.08 * rise, 0, 0.03 - 0.05 * rise)
    p.look(-0.5 + 1.35 * rise, -0.6 + 1.05 * rise, 0.5)
    const swing = Math.sin(Math.PI * clamp(rise))
    p.hand(
      R,
      0.55 + 0.92 * rise,
      -1.08 + 1.12 * rise - 0.14 * swing,
      0.7 - 0.36 * rise + 0.14 * swing,
    )
    p.pole(R, 0.9, -0.8, -0.5).palm(R, -0.35, 0.1 + 0.4 * rise, 0.7)
    p.grip(R, 0.03 + 0.8 * pump, 0.12 + 0.75 * pump, 0.1 + 0.4 * pump, 0.4 * (1 - pump))
    p.wrist(R, -0.35 + 0.4 * rise)
    p.hand(L, 1.42 - 0.25 * rise, -0.72 - 0.26 * rise, -0.12).pole(L, 0.6, -0.4, -1)
    p.palm(L, 0, -1, 0).grip(L, 0.15, 0.25, 0.1, 0.5).wrist(L, -0.4)
    p.leg(L, 0.32, 0.12, 0.62, 0.05, -0.2).leg(R, -0.74, 0.12, 0.98, -0.2, 0.2)
    live.leg(L, 0.05 * wave(t, 2.7), 0, 0.06 * wave(t, 2.7, 0.2), 0)
    live.leg(R, 0.05 * wave(t, 2.7, 0.5), 0, 0.06 * wave(t, 2.7, 0.7), 0)
    return rise > 0.75 ? 'joy' : 'determined'
  },
}

// Employers share a heroic hover with a different stance for each company.
const hero = (stance: 0 | 1 | 2): Beat => ({
  key: 1.4,
  write(t, p, live) {
    const breath = wave(t, 4.6),
      turn = track(t, [10, 0, 0.35, 4, 0.35, 5.2, -0.3, 9, -0.3])
    p.root(-0.05, 0.1 * turn, 0.03 * turn, 0)
    p.torso(-0.08 - 0.02 * breath, 0.1 * turn, 0.05 * (stance === 1 ? 1 : -1))
    p.head(0.06, 0, -0.05 * turn).look(0.35 * turn, 0.12)
    if (stance === 0) {
      for (let i = L; i <= R; i++) {
        p.hand(i, 1.28 + 0.03 * breath, -1.02 - 0.05 * i, 0.26 - 0.16 * i, 0.95)
        p.pole(i, 1, 0.05, -0.75).palm(i, -0.7, -0.2, -0.6).wrist(i, 0.1)
      }
    } else if (stance === 1) {
      const beckon = track(t, [6, 0.6, 0, 1.3, 1, 3, 1, 4, 0])
      p.hand(L, 0.98, -1.02, 0.2, 0.75).pole(L, 1, 0.12, -0.5).palm(L, -1, -0.3, 0).wrist(L, 0.4)
      p.hand(R, 1.22 + 0.12 * beckon, -1.06 + 0.42 * beckon, 0.4 + 0.28 * beckon)
      p.pole(R, 0.8, -0.6, -0.7).palm(R, -0.4, 0.9 * beckon, 0.4)
      p.grip(R, 0.45 - 0.35 * beckon, 0.55 - 0.4 * beckon, 0.25, 0.3 + 0.4 * beckon)
      p.wrist(R, -0.3 * beckon)
    } else {
      for (let i = L; i <= R; i++)
        p.hand(i, 0.99, -1.02 + 0.03 * i, 0.2 - 0.04 * i, 0.8)
          .pole(i, 1, 0.12, -0.42)
          .palm(i, -1, -0.3, 0)
          .wrist(i, 0.42)
    }
    p.leg(L, -0.34 - 0.2 * (stance === 2 ? 1 : 0), 0.12, 0.7, 0.42)
    p.leg(R, 0.1, 0.14, 0.24, 0.4)
    live.leg(L, 0.06 * breath, 0, 0.05 * wave(t, 4.6, -0.15), 0)
    live.leg(R, -0.05 * breath, 0, 0.05 * wave(t, 4.6, 0.3), 0)
    return stance === 0 ? 'determined' : 'happy'
  },
})

// Stands on the medallion. The right hand goes from the emblem to the brow and back.
const graduate: Beat = {
  key: 1.3,
  write(t, p) {
    const heart = track(t, [8.4, 0.3, 0, 0.95, 1, 2.6, 1, 3.3, 0]),
      salute = track(t, [8.4, 2.75, 0, 3.4, 1, 4.7, 1, 5.2, 0])
    const free = 1 - Math.max(heart, salute)
    p.set(HOVER, 0).torso(-0.06 - 0.02 * salute, 0.05 - 0.08 * heart, 0.02 - 0.05 * salute)
    p.head(0.02 + 0.07 * heart, 0, 0.05 * heart + 0.03 * salute).look(0.05, 0.1 - 0.16 * heart)
    const x = 0.27 * heart + 1.36 * salute + 1.05 * free,
      y = -0.8 * heart + 0.02 * salute - 1.2 * free,
      z = 0.92 * heart + 0.42 * salute + 0.16 * free
    p.hand(R, x, y, z).pole(R, 1, -0.55, -0.35 - 0.3 * free)
    p.palm(R, -0.3 * salute - free, -0.55 * salute, -heart - 0.5 * salute - 0.2 * free)
    p.grip(R, 0.08 + 0.3 * free, 0.1 + 0.3 * free, 0.12, 0.05).wrist(R, 0.1 * heart, -0.35 * salute)
    p.hand(L, 1.03, -1.2, 0.02, 0.5).pole(L, 0.9, 0, -0.7).palm(L, -1, 0, -0.1).wrist(L, 0.15)
    p.leg(L, 0, 0.09, 0.03, -0.03, -0.12).leg(R, -0.03, 0.09, 0.05, -0.02, 0.12)
    return heart > 0.5 ? 'love' : 'happy'
  },
}

// Small conductor in the middle of the orbiting logos: juggles light, points at what is chosen.
const skills: Beat = {
  key: 0.35,
  write(t, p, live, input) {
    const u = wave(t, 1.5),
      v = wave(t, 1.5, 0.25)
    p.root(0.02, 0, 0, 0)
      .torso(-0.02, 0, 0)
      .head(-0.06, 0, 0)
      .look(0.4 * wave(t, 6), 0.35, 1)
    for (let i = L; i <= R; i++) {
      p.hand(i, 1.12, -0.6, 0.66).pole(i, 0.9, -0.8, -0.4).palm(i, -0.15, 1, 0.1)
      p.grip(i, 0.2, 0.28, 0.1, 0.55).wrist(i, -0.25)
      const s = i ? 1 : -1
      const near = input.gazing && !input.still ? ease((input.gaze.x * s - 0.12) * 3.4) : 0
      if (near > 0) {
        const at = ARM + i * ARM_SIZE
        aside
          .rest()
          .hand(i, 1.42, -0.42 + 0.46 * input.gaze.y, 0.42)
          .pole(i, 0.6, -0.7, -0.6)
        aside.palm(i, -0.3, -0.8, 0.4).grip(i, 0, 0.8, 0.5, 0).wrist(i, 0)
        p.mix(aside, near, at, at + ARM_SIZE)
      }
      live.write(ARM + i * ARM_SIZE + HAND, 0.06 * s * v * (1 - near), 0.2 * s * u * (1 - near), 0)
      live.set(ARM + i * ARM_SIZE + WRIST, -0.2 * s * v * (1 - near))
    }
    live
      .set(TORSO + 2, 0.05 * u)
      .set(HEAD + 2, -0.06 * u)
      .set(SHIFT, 0.03 * u)
    p.leg(L, -0.55, 0.16, 0.95, 0.3, -0.2).leg(R, -0.4, 0.16, 0.8, 0.3, 0.2)
    live.leg(L, 0.1 * u, 0, -0.1 * v, 0).leg(R, -0.1 * u, 0, 0.1 * v, 0)
    return input.gazing ? 'curious' : 'joy'
  },
}

const agent: Beat = {
  key: 0.62,
  write(t, p, live) {
    const fire = fract(t / pulsePeriod) * pulsePeriod
    // Gather, throw, recoil.
    const charge = span(fire, 0.95, 1.4, 1.5, 1.6) - 0.4 * span(fire, 0.02, 0.12, 0.2, 0.6)
    p.root(0.02, 0, -0.06, 0).torso(0.03, 0.14, -0.09).shift(0.06, 0, 0)
    p.head(0, -0.1, -0.03).look(0.5, 0.02, 0.3)
    p.hand(R, 1.6, -0.36, 0.2).pole(R, 0.1, -1, -0.5).palm(R, 1, 0.25, 0.1)
    p.grip(R, 0.02, 0.06, 0, 0.6).wrist(R, -0.85)
    p.hand(L, 0.96, -0.98, 0.34, 0.7).pole(L, 1, 0, -0.6).palm(L, -1, -0.2, 0).wrist(L, 0.3)
    p.leg(L, 0.24, 0.12, 0.5, 0.35).leg(R, -0.4, 0.14, 0.72, 0.2)
    live.set(ARM + ARM_SIZE + HAND, -0.17 * charge).set(TORSO + 1, -0.07 * charge)
    live.set(ARM + ARM_SIZE + SPREAD, -0.5 * charge).set(ROLL, 0.04 * charge)
    live.write(ARM + ARM_SIZE + FINGER, 0.4 * charge, 0.5 * charge, 0.5 * charge)
    return fire < 0.75 ? 'happy' : 'focus'
  },
}

// Feet on the pad, both hands under a floating envelope, offered to the visitor.
const contact: Beat = {
  key: 1.5,
  write(t, p, live) {
    const give = track(t, [6.4, 0.4, 0, 1.3, 1, 3.2, 1, 4.2, 0])
    p.set(HOVER, 0)
      .torso(0.03 + 0.09 * give, 0, -0.03)
      .shift(0, 0, 0.05 * give)
    p.head(0.02 + 0.03 * give, 0, 0.11 * give - 0.03).look(0, 0.16 * give - 0.25 * (1 - give), 0.9)
    for (let i = L; i <= R; i++) {
      p.hand(i, 0.66 - 0.05 * give, -0.86 + 0.13 * give, 0.62 + 0.13 * give)
      p.pole(i, 1, -0.35, -0.55).palm(i, -0.4, 1, -0.05)
      p.grip(i, 0.12, 0.2, 0.1, 0.35).wrist(i, -0.1, 0.1)
    }
    live
      .set(ARM + HAND + 1, 0.025 * wave(t, 2.6))
      .set(ARM + ARM_SIZE + HAND + 1, 0.025 * wave(t, 2.6))
    p.leg(L, 0.02, 0.1, 0.02, -0.04, -0.16).leg(R, -0.1, 0.1, 0.24, -0.12, 0.2)
    return give > 0.5 ? 'love' : 'happy'
  },
}

const astronaut: Beat = {
  key: 3.2,
  write(t, p, live) {
    const reach = track(t, [13, 2, 0, 3.6, 1, 6, 1, 8, 0])
    p.root(0.24 * wave(t, 13), 0.42 * wave(t, 17, 0.1), 0.34 * wave(t, 15, 0.3), 0)
    p.torso(-0.04, 0.05, 0.04)
      .head(-0.05, 0.05, 0.06)
      .look(0.7 * wave(t, 10), 0.4 * wave(t, 7), 0.6)
    p.hand(R, 1.3 + 0.12 * reach, -0.9 + 0.7 * reach, 0.3 + 0.12 * reach).pole(R, 0.7, -0.7, -0.6)
    p.palm(R, -0.1, -0.6 * (1 - reach), 0.8)
      .grip(R, 0.15, 0.25, 0.1, 0.55)
      .wrist(R, -0.2)
    p.hand(L, 1.44, -0.58, 0.28).pole(L, 0.4, -0.8, -0.6).palm(L, -0.1, -0.7, 0.7)
    p.grip(L, 0.2, 0.3, 0.1, 0.5).wrist(L, -0.25)
    p.leg(L, -0.72, 0.2, 0.9, 0.3, -0.2).leg(R, -0.12, 0.24, 0.72, 0.34, 0.2)
    live.leg(L, 0.12 * wave(t, 6.3), 0, 0.1 * wave(t, 6.3, -0.2), 0)
    live.leg(R, 0.14 * wave(t, 6.3, 0.4), 0, 0.12 * wave(t, 6.3, 0.2), 0)
    return reach > 0.5 ? 'happy' : 'curious'
  },
}

const beats: Beat[] = [
  home,
  testops,
  hamlet,
  reef,
  music,
  genflow,
  hero(0),
  hero(1),
  hero(2),
  graduate,
  skills,
  agent,
  contact,
  astronaut,
]
const aside = new Pose()

// ---- Overlays -----------------------------------------------------------------------------

// Streamlined between two chapters: turned into the direction of travel, head first.
function cruise(t: number, lean: number, p: Pose, live: Pose) {
  const power = Math.abs(lean)
  p.root(0.16 + 0.72 * power, 1.02 * lean, -0.3 * lean, 0)
  p.torso(0.04 * power, 0.1 * lean, 0).head(-0.42 * power, 0.12 * lean, -0.06 * lean)
  p.look(0.5 * lean, 0.1, 0.15).set(EFFORT, 0.35 + 0.65 * power)
  for (let i = L; i <= R; i++) {
    const near = (i ? -1 : 1) * Math.sign(lean) > 0 ? 1 : 0
    p.hand(i, 1.26 - 0.08 * near, -1.08 - 0.05 * near, 0.18 - 0.62 * power, 0.35 + 0.4 * near)
    p.pole(i, 1, 0.1, 0.2 - 0.5 * power)
      .palm(i, -0.4, 0.25, -0.9)
      .wrist(i, 0.15)
  }
  p.leg(L, 0.12 + 0.46 * power, 0.05, 0.5, 0.62).leg(R, -0.06 + 0.4 * power, 0.07, 0.78, 0.62)
  live.leg(L, 0.07 * wave(t, 0.62), 0, 0.09 * wave(t, 0.62, -0.2), 0)
  live.leg(R, 0.07 * wave(t, 0.62, 0.5), 0, 0.09 * wave(t, 0.62, 0.3), 0)
}
// Brakes against the air: feet first, arms wide.
function flare(lean: number, p: Pose) {
  p.root(-0.34, 0.24 * lean, 0.12 * lean, 0.06)
    .torso(0.12, 0, 0)
    .head(0.3, 0, 0)
    .look(0, -0.5, 0.2)
  p.set(EFFORT, 0.9)
  for (let i = L; i <= R; i++)
    p.hand(i, 1.5, -0.46 - 0.05 * i, 0.2, 0.05)
      .pole(i, 0.3, -0.5, -1)
      .palm(i, 0, -0.8, 0.7)
      .grip(i, 0.05, 0.08, 0, 0.8)
      .wrist(i, -0.5)
  p.leg(L, -0.72, 0.12, 0.56, -0.2).leg(R, -0.46, 0.14, 0.72, -0.16)
}
// Rocket flight through the tunnel, seen from behind.
function rocket(t: number, input: RigInput, p: Pose, live: Pose) {
  const { x, y } = input.steer
  p.root(1 - 0.3 * y, -0.3 * x, 0.72 * x - 0.06, 0)
  p.torso(-0.06, 0.12, 0.24 + 0.12 * x)
    .shift(-0.06, 0, 0)
    .write(NECK, -0.1, 0, 0)
  p.head(-0.4 - 0.18 * y, -0.16 * x, 0.03 + 0.2 * x).look(-0.8 * x, 0.6 * y, 0)
  p.set(EFFORT, 0.82 + 0.18 * Math.max(Math.abs(x), Math.abs(y)))
  p.hand(R, 1.36, 0.22, 0.24, 1).pole(R, 1, -0.6, 0).palm(R, 0, 0, -1).wrist(R, 0)
  p.hand(L, 1.2, -1.14, -0.3, 0.8).pole(L, 1, 0.1, -0.2).palm(L, -0.6, 0, -0.8).wrist(L, 0.1)
  p.leg(L, 0.3 - 0.2 * y, 0.05, 0.22, 0.66).leg(R, 0.16 - 0.2 * y, 0.07, 0.62, 0.66)
  live.set(ROLL, 0.055 * wave(t, 3.3)).set(PITCH, 0.03 * wave(t, 2.3))
  live.set(LIFT, 0.04 * wave(t, 2.9))
  live.leg(L, 0.1 * wave(t, 0.7), 0, 0.09 * wave(t, 0.7, -0.2), 0)
  live.leg(R, 0.1 * wave(t, 0.7, 0.5), 0, 0.09 * wave(t, 0.7, 0.3), 0)
}
function greeting(u: number, p: Pose, live: Pose) {
  // The hand dips before it goes up.
  const dip = span(u, 0, 0.14, 0.2, 0.36),
    shake = span(u, 0.42, 0.7, 1.7, 2.2)
  p.hand(R, 1.44 - 0.2 * dip, 0.02 - 1.1 * dip, 0.36)
    .pole(R, 0.5, -1, -0.25)
    .palm(R, -0.12, 0.1, 1)
  p.grip(R, 0.02, 0.05, 0, 0.7).wrist(R, 0)
  p.torso(-0.03, 0.02, 0.1 - 0.16 * dip).shift(-0.06 + 0.1 * dip, -0.05 * dip, 0)
  p.head(-0.02 + 0.1 * dip, 0, 0.17 - 0.2 * dip)
  const beat = u * 2.35
  live.write(ARM + ARM_SIZE + HAND, 0.13 * Math.sin(TAU * beat) * shake, 0, 0)
  live.set(ARM + ARM_SIZE + WRIST + 1, 0.42 * Math.sin(TAU * beat - 0.9) * shake)
  live.set(HEAD + 2, 0.035 * Math.sin(TAU * beat * 0.5) * shake)
}
function stretch(u: number, p: Pose) {
  // Inhale upwards, hold with a tremble, then sag.
  const up = span(u, 0, 1.3, 2.6, 3.4)
  p.torso(0.1 - 0.26 * up, 0, 0.06 * up)
    .head(0.24 - 0.56 * up, 0, 0.1)
    .look(0, -0.4 + 0.8 * up, 0)
  p.set(SQUASH, 0.985 + 0.045 * up).set(LIFT, 0.08 * up - 0.05)
  p.hand(L, 1.1 + 0.36 * up, -1.16 + 1.2 * up, 0.14 - 0.1 * up, 0.35 + 0.5 * up)
  p.hand(R, 1.1 + 0.24 * up, -1.16 + 1.04 * up, 0.14 + 0.2 * up, 0.35 + 0.5 * up)
  p.pole(L, 1, -0.5, -0.4).pole(R, 1, -0.4, -0.5).palm(L, -0.6, 0, 0.8).palm(R, -0.6, 0, 0.8)
}
// Two-step groove. Hips answer the shoulders, the hands take turns.
function groove(u: number, p: Pose, live: Pose) {
  const beat = u * 2,
    side = Math.sin(Math.PI * beat),
    hop = Math.abs(Math.sin(Math.PI * beat))
  p.root(0, 0.26 * side, 0.08 * side, 0).torso(0.03, 0.26 * side, -0.27 * side)
  p.shift(0.2 * side, 0, 0)
    .head(0.05, -0.2 * side, 0.32 * side)
    .look(0.3 * side, 0.1, 0.3)
  for (let i = L; i <= R; i++) {
    const s = i ? 1 : -1,
      up = 0.5 + 0.5 * s * side
    p.hand(i, 1.12 + 0.3 * up, -0.86 + 0.84 * up, 0.62 - 0.26 * up, 0.5).pole(i, 1, -0.5, -0.4)
    p.palm(i, -0.4, -0.5 + 0.5 * up, 0.8)
      .grip(i, 0.7 - 0.7 * up, 0.8, 0.4, 0)
      .wrist(i, 0)
    p.leg(i, -0.95 * (1 - up) - 0.05, 0.14, 1.35 * (1 - up) + 0.1, 0.15)
  }
  live
    .set(LIFT, 0.13 * hop - 0.04)
    .set(HEAD, 0.09 * (1 - hop))
    .set(SQUASH, 0.03 * hop - 0.02)
}

const lengths: Record<Trick, number> = { flip: 1.7, spin: 1.5, dance: 2, cheer: 1.85 }

// Returns how much of the body the trick owns; `turn` receives pitch, yaw and lift.
function perform(trick: Trick, u: number, p: Pose, live: Pose, turn: T.Vector3) {
  turn.set(0, 0, 0)
  if (trick === 'dance') {
    groove(u, p, live)
    return span(u, 0, 0.22, 1.72, 2)
  }
  if (trick === 'spin') {
    const wind = span(u, 0, 0.24, 0.26, 0.42),
      whirl = ease((u - 0.28) / 0.72),
      open = span(u, 0.86, 1.06, 1.2, 1.5)
    turn.y = TAU * (whirl + 0.035 * Math.sin(Math.PI * clamp((u - 0.98) / 0.4)))
    turn.z = 0.24 * span(u, 0.26, 0.55, 0.7, 1.05) - 0.12 * wind
    p.root(0, -0.42 * wind, 0, 0)
      .torso(0.05, -0.2 * wind, 0)
      .head(0, -0.1 * wind, 0)
      .look(0, 0, 0.2)
    p.set(EFFORT, 0.7)
    for (let i = L; i <= R; i++) {
      const s = i ? 1 : -1
      p.hand(
        i,
        0.72 + 0.6 * wind + 0.74 * open,
        -0.78 + 0.2 * open,
        0.76 - 0.5 * wind * s - 0.5 * open,
      )
      p.pole(i, 1, -0.2, -0.4)
        .palm(i, -0.6 + 0.6 * open, -0.4, 0.3 * open)
        .grip(i, 0.3, 0.4, 0.2, 0.3)
    }
    p.leg(L, -0.1 - 0.4 * wind, 0.06, 0.2 + 0.6 * wind, 0.4)
    p.leg(R, -0.35, 0.1, 0.95, 0.4)
    return span(u, 0, 0.18, 1.12, 1.5)
  }
  const flip = trick === 'flip'
  const crouch = span(u, 0, 0.2, 0.3, 0.44),
    leap = flip ? clamp((u - 0.38) / 0.74) : clamp((u - 0.36) / 0.56),
    land = flip ? span(u, 0.96, 1.08, 1.16, 1.46) : span(u, 0.88, 0.96, 1.02, 1.22)
  const air = 4 * leap * (1 - leap)
  p.set(EFFORT, 0.25 + 0.75 * air).set(LIFT, -0.62 * crouch - 0.46 * land)
  p.set(SQUASH, 1 - 0.15 * crouch - 0.16 * land + 0.08 * span(u, 0.34, 0.42, 0.52, 0.66))
  if (flip) {
    const tuck = span(u, 0.46, 0.6, 0.86, 1.04)
    turn.x = -TAU * ease((leap * 1.1 - 0.06) / 0.98)
    turn.z = 1.15 * air
    p.torso(0.34 * crouch + 0.2 * tuck + 0.12 * land, 0, 0)
      .head(0.1 * crouch + 0.2 * tuck, 0, 0)
      .look(0, 0, 0)
    for (let i = L; i <= R; i++) {
      const reach = span(u, 0.32, 0.42, 0.48, 0.6) + 0.7 * land
      p.hand(
        i,
        0.98 + 0.4 * reach + 0.06 * tuck,
        -1.08 + 0.95 * reach + 0.08 * tuck,
        0.1 - 0.5 * crouch + 0.3 * reach + 0.6 * tuck,
        0.5,
      )
      p.pole(i, 1, 0, -0.6).palm(i, -0.6, -0.4, 0)
      p.leg(
        i,
        -1 * crouch - 1.5 * tuck - 0.8 * land,
        0.08,
        1.5 * crouch + 1.7 * tuck + 1.2 * land,
        0.1 - 0.4 * crouch,
      )
    }
    return span(u, 0, 0.12, 1.3, 1.7)
  }
  // A second, smaller hop keeps the joy going.
  const again = clamp((u - 1.12) / 0.34),
    hop = 4 * again * (1 - again)
  turn.z = 0.85 * air + 0.24 * hop
  p.torso(0.32 * crouch - 0.12 * air, 0, 0.05 * hop).head(0.1 * crouch - 0.2 * air, 0, 0.1 * hop)
  p.look(0, 0.35 * air, 0.3)
  for (let i = L; i <= R; i++) {
    const up = 1 - crouch
    p.hand(i, 1.1 + 0.34 * up, -1.02 + 1.12 * up, -0.2 + 0.62 * up, 0.95 - 0.5 * hop)
    p.pole(i, 0.9, -0.8, -0.3).palm(i, -0.5, 0, 0.9)
    p.leg(
      i,
      -0.95 * crouch - 0.7 * land - (i ? 0.7 : 0.1) * air,
      0.1 + 0.12 * air,
      1.45 * crouch + 1.05 * land + (i ? 1.2 : 0.5) * air,
      0.35 * air,
    )
  }
  return span(u, 0, 0.12, 1.42, 1.85)
}

// ---- Springs ------------------------------------------------------------------------------

// omega, damping ratio
const groups = [
  [9.5, 0.78], // root
  [10, 0.74], // torso
  [14, 0.8], // head
  [12.5, 0.68], // arms
  [19, 0.75], // hands
  [11, 0.6], // legs
  [34, 1], // eyes
  [8.5, 0.86], // head aim
  [4.8, 0.9], // torso aim
] as const
const member = new Uint8Array(SIZE)
for (let i = 0; i < SIZE; i++) {
  const arm = i >= ARM && i < LEG ? (i - ARM) % ARM_SIZE : -1
  member[i] =
    i < TORSO
      ? 0
      : i < HEAD
        ? 1
        : i < LOOK
          ? 2
          : i < ARM
            ? 0
            : arm >= WRIST
              ? 4
              : arm >= 0
                ? 3
                : i < AIM
                  ? 5
                  : i < AIM + 2
                    ? 6
                    : i < AIM + 4
                      ? 7
                      : 8
}

// Exact step of x'' = -w²(x - goal) - 2zw x', so any frame length is stable.
class Springs {
  readonly x = new Float32Array(SIZE)
  private readonly v = new Float32Array(SIZE)
  private readonly k = new Float32Array(groups.length * 4)
  snap(goal: Float32Array) {
    this.x.set(goal)
    this.v.fill(0)
  }
  step(goal: Float32Array, dt: number, haste: number) {
    if (dt <= 0) return
    const { x, v, k } = this
    for (let g = 0; g < groups.length; g++) {
      const w = groups[g][0] * haste,
        z = Math.min(0.9995, groups[g][1]),
        wd = w * Math.sqrt(1 - z * z),
        e = Math.exp(-z * w * dt),
        c = e * Math.cos(wd * dt),
        s = (e * Math.sin(wd * dt)) / wd
      k[g * 4] = c + z * w * s
      k[g * 4 + 1] = s
      k[g * 4 + 2] = -w * w * s
      k[g * 4 + 3] = c - z * w * s
    }
    for (let i = 0; i < SIZE; i++) {
      const g = member[i] * 4,
        d = x[i] - goal[i],
        speed = v[i]
      x[i] = goal[i] + k[g] * d + k[g + 1] * speed
      v[i] = k[g + 2] * d + k[g + 3] * speed
    }
  }
}
// The same oscillator for one value; used by the antenna.
class Follower {
  x = 0
  private v = 0
  constructor(
    private readonly w: number,
    private readonly z: number,
  ) {}
  snap(goal: number) {
    this.x = goal
    this.v = 0
  }
  step(goal: number, dt: number) {
    const wd = this.w * Math.sqrt(1 - this.z * this.z),
      e = Math.exp(-this.z * this.w * dt),
      c = e * Math.cos(wd * dt),
      s = (e * Math.sin(wd * dt)) / wd
    const d = this.x - goal,
      v = this.v
    this.x = goal + (c + this.z * this.w * s) * d + s * v
    this.v = -this.w * this.w * s * d + (c - this.z * this.w * s) * v
  }
}

// ---- Arms ---------------------------------------------------------------------------------

const goal = new T.Vector3(),
  toHand = new T.Vector3(),
  bend = new T.Vector3(),
  upper = new T.Vector3(),
  axisX = new T.Vector3(),
  axisY = new T.Vector3(),
  axisZ = new T.Vector3(),
  foreZ = new T.Vector3(),
  palm = new T.Vector3(),
  basis = new T.Matrix4()

// Keeps a wrist outside a rounded box by pushing it radially from the centre.
function clear(p: T.Vector3, y: number, z: number, a: number, b: number, c: number) {
  const px = p.x / a,
    py = (p.y - y) / b,
    pz = (p.z - z) / c
  const f = px ** 4 + py ** 4 + pz ** 4
  if (f >= 1 || f < 1e-6) return
  const k = f ** -0.25
  p.set(px * k * a, y + py * k * b, z + pz * k * c)
}

function limb(arm: Arm, side: number) {
  const s = side ? 1 : -1,
    a = Math.max(0.05, arm.elbow.position.length()),
    b = Math.max(0.05, arm.wrist.position.length()),
    reach = (a + b) * 0.995
  // Index finger first on both hands: it is the one next to the thumb.
  const fingers = arm.digits.slice(0, 3).sort((m, n) => s * (m.position.x - n.position.x))
  const thumb = arm.digits[3]
  const restX = [...fingers, thumb].map((d) => d.rotation.x),
    restZ = [...fingers, thumb].map((d) => d.rotation.z)
  const swivel = new T.Vector3()
  let twist = 0,
    fresh = true
  return (v: Float32Array, live: Float32Array, drag: T.Vector3, dt: number, free: boolean) => {
    const at = ARM + side * ARM_SIZE
    const c = (i: number) => v[at + i] + live[at + i]
    goal.set(s * c(HAND), c(HAND + 1), c(HAND + 2)).add(drag)
    clear(goal, -0.74, -0.1, 0.93, 0.78, 0.86)
    clear(goal, 1.02, 0.03, 1.5, 1.14, 1.22)
    toHand.copy(goal).sub(arm.shoulder.position)
    let d = toHand.length()
    toHand.multiplyScalar(1 / Math.max(d, 1e-4))
    // Ease into full extension, otherwise the elbow pops straight.
    const soft = reach * 0.9
    if (d > soft) d = soft + (reach - soft) * (1 - Math.exp(-(d - soft) / (reach - soft)))
    d = Math.max(d, Math.abs(a - b) + 0.06)
    bend.set(s * c(POLE), c(POLE + 1), c(POLE + 2))
    bend.addScaledVector(toHand, -bend.dot(toHand))
    if (bend.lengthSq() < 1e-5) bend.set(0, 0, -1).addScaledVector(toHand, toHand.z)
    bend.normalize()
    // The elbow swings round the shoulder-hand line at a limited rate, so a goal passing close to
    // that line cannot flip it.
    swivel.addScaledVector(toHand, -swivel.dot(toHand))
    if (!free && swivel.lengthSq() > 1e-4) {
      swivel.normalize()
      const angle = Math.atan2(axisX.crossVectors(swivel, bend).dot(toHand), swivel.dot(bend))
      bend.copy(swivel).applyAxisAngle(toHand, T.MathUtils.clamp(angle, -9 * dt, 9 * dt))
    }
    swivel.copy(bend)
    const cosA = T.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1),
      sinA = Math.sqrt(1 - cosA * cosA),
      flex = Math.PI - Math.acos(T.MathUtils.clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1))
    upper.copy(toHand).multiplyScalar(cosA).addScaledVector(bend, sinA)
    axisY.copy(upper).negate()
    axisZ.copy(toHand).multiplyScalar(sinA).addScaledVector(bend, -cosA)
    axisX.crossVectors(axisY, axisZ)
    arm.shoulder.quaternion.setFromRotationMatrix(basis.makeBasis(axisX, axisY, axisZ))
    // Roll the forearm until the palm faces its goal.
    foreZ.copy(axisY).multiplyScalar(Math.sin(flex)).addScaledVector(axisZ, Math.cos(flex))
    palm.set(s * c(PALM), c(PALM + 1), c(PALM + 2))
    const px = -palm.dot(axisX),
      pz = -palm.dot(foreZ)
    if (px * px + pz * pz > 1e-4) {
      const wanted = Math.atan2(px, pz)
      const error = Math.atan2(Math.sin(wanted - twist), Math.cos(wanted - twist))
      const step = free || fresh ? Math.PI : 12 * dt
      twist += T.MathUtils.clamp(error, -step, step)
      fresh = false
    }
    arm.elbow.rotation.set(-flex, twist, 0)
    arm.wrist.rotation.set(c(WRIST), 0, s * c(WRIST + 1))
    for (let i = 0; i < 3; i++) {
      const digit = fingers[i]
      digit.rotation.x = restX[i] + c(FINGER + i) * 1.45
      digit.rotation.z = restZ[i] + s * (i - 1) * c(SPREAD) * 0.34
    }
    thumb.rotation.x = restX[3] + c(THUMB) * 0.95
    thumb.rotation.z = restZ[3] - s * c(SPREAD) * 0.3
  }
}

// ---- Face ---------------------------------------------------------------------------------

// Irregular blinks, sometimes in pairs. A pure function of time.
function lids(t: number) {
  const cell = 3.4,
    n = Math.floor(t / cell),
    at = (0.12 + 0.68 * hash(n)) * cell,
    u = t - n * cell - at
  const once = (v: number) => (v < 0 ? 0 : v < 0.07 ? ease(v / 0.07) : 1 - ease((v - 0.09) / 0.14))
  return Math.max(once(u), hash(n + 40.5) > 0.7 ? once(u - 0.26) : 0)
}
// Eyes jump between nearby points and rest there.
function saccade(t: number, axis: number) {
  const n = Math.floor(t / 0.9 + 0.35 * Math.sin(t * 0.4))
  return hash(n + axis * 91.7) < 0.55 ? (hash(n * 1.7 + axis * 17.3) - 0.5) * 0.42 : 0
}
// Exact response of an underdamped spring pushed at contact.
const settle = (u: number) => (u >= 0 && u < 3 ? Math.exp(-6.4 * u) * Math.sin(u * 14) : 0)

const presences = beats.length + 12
const WORK = beats.length,
  GUILINK = WORK + 1,
  SALES = WORK + 2,
  FLIGHT = WORK + 3,
  FLARE = WORK + 4,
  DIVE = WORK + 5,
  READING = WORK + 6,
  DELIGHT = WORK + 7,
  GUIDE = WORK + 11,
  AROUND = WORK + 8,
  YAWN = WORK + 9,
  FUN = WORK + 10

export function createRig(robot: Robot): Rig {
  const { torso, head, aerial, whip, arms, legs, face, root } = robot
  // Pitch is applied first, then the bank about the heading, then the heading. The world keeps
  // writing plain Euler angles.
  root.rotation.order = 'YZX'
  const pelvis = -1.2
  const homeTorso = torso.position.clone(),
    homeHead = head.position.clone()
  const restAerial = aerial.rotation.clone(),
    restWhip = whip.map((w) => w.rotation.clone())
  const solve = [limb(arms[0], L), limb(arms[1], R)]
  const target = new Pose(),
    live = new Pose(),
    draft = new Pose(),
    draftLive = new Pose()
  const springs = new Springs()
  const weight = new Float32Array(presences),
    wanted = new Float32Array(presences)
  const sideTip = [new Follower(17, 0.2), new Follower(17, 0.2)],
    tip = [new Follower(12, 0.17), new Follower(12, 0.17)]
  const lean = new T.Vector3(),
    drag = new T.Vector3(),
    turn = new T.Vector3(),
    rate = new T.Vector3(),
    before = new T.Vector3(),
    offset = new T.Vector3(),
    tilt = new T.Quaternion()
  const pose: RigPose = { lift: 0, pitch: 0, yaw: 0, roll: 0, energy: 0 }
  let fresh = true,
    frozen = false,
    trick: Trick | null = null,
    clock = 0,
    launch = 9,
    airborne = false,
    previousArch = 0,
    descent = 0,
    startled = 9,
    drowsy = false,
    blocked = true,
    energy = 0
  let mood: Mood = 'neutral'

  // Mixes one beat into the target with the weight it earned.
  function gather(beat: Beat, amount: number, input: RigInput) {
    draftLive.clear()
    const m = beat.write(input.still ? beat.key : input.t, draft.rest(), draftLive, input)
    target.gather(draft, amount)
    live.gather(draftLive, amount)
    return m
  }
  function override(beat: Beat, amount: number, input: RigInput) {
    if (amount < 0.002) return
    draftLive.clear()
    const m = beat.write(input.still ? beat.key : input.t, draft.rest(), draftLive, input)
    target.mix(draft, amount)
    live.mix(draftLive, amount)
    if (amount > 0.5) mood = m
  }

  function presence(input: RigInput, dt: number) {
    const p = input.progress
    for (let i = 0; i < beats.length; i++) wanted[i] = ease(1 - Math.abs(p - i))
    wanted[WORK] = clamp(input.workspace)
    wanted[GUILINK] = clamp(input.guilink)
    wanted[SALES] = clamp(input.sales)
    wanted[GUIDE] = clamp(input.guide)
    const dive = clamp(input.dive),
      drive = Math.min(1, Math.abs(input.travel) * 1.3)
    const calm = input.still ? 0 : (1 - dive) * (1 - clamp(input.arch * 3))
    const air = input.still ? 0 : ease(input.arch * 1.25) * (1 - dive)
    // Closing in on the next chapter, the body swings from cruise to flare.
    const near = 1 - ease((input.arch - 0.35) / 0.45)
    wanted[FLIGHT] = air * (0.3 + 0.7 * drive)
    wanted[FLARE] = descent * near * Math.min(1, drive * 2.4) * ease(input.arch * 6) * (1 - dive)
    wanted[DIVE] = input.still ? dive : ease(dive)
    wanted[READING] = input.reading ? calm : 0
    wanted[DELIGHT] = input.hover ? calm : 0
    const cycle = input.idle < 8 ? 0 : 8 + ((input.idle - 8) % 26)
    wanted[AROUND] = calm * span(cycle, 8, 8.6, 13, 14)
    wanted[YAWN] = calm * span(cycle, 16, 17, 21.4, 22.6)
    wanted[FUN] = calm * span(cycle, 25, 25.4, 29, 29.6)
    const k = 1 - Math.exp(-dt * 11)
    for (let i = 0; i < presences; i++) {
      weight[i] = input.still || fresh ? wanted[i] : weight[i] + (wanted[i] - weight[i]) * k
      if (weight[i] < 1e-4) weight[i] = 0
    }
    return cycle
  }

  function react(input: RigInput, cycle: number) {
    const { t } = input
    if (weight[READING] > 0) {
      const w = weight[READING]
      const x = input.mobile ? -0.25 * input.side : -1.05 * input.side,
        y = input.mobile ? 0.95 : 0.16
      target.v[LOOK] += (x - target.v[LOOK]) * w
      target.v[LOOK + 1] += (y - target.v[LOOK + 1]) * w
      target.v[SHARE] *= 1 - 0.85 * w
      target.v[HEAD + 2] += 0.13 * input.side * w
      target.v[TORSO] += 0.05 * w
      if (w > 0.5) mood = 'curious'
    }
    if (weight[AROUND] > 0) {
      const u = cycle - 8,
        w = weight[AROUND]
      const x = track(
        clamp(u / 6) * 5.99,
        [6, 0, 0, 0.7, -1, 2.1, -1, 2.9, 0.95, 4.4, 0.95, 5.6, 0],
      )
      const y = track(
        clamp(u / 6) * 5.99,
        [6, 0, 0, 0.7, 0.5, 2.1, 0.1, 2.9, 0.6, 4.4, -0.3, 5.6, 0],
      )
      target.v[LOOK] += (x - target.v[LOOK]) * w
      target.v[LOOK + 1] += (y - target.v[LOOK + 1]) * w
      target.v[SHARE] *= 1 - w
      target.v[HEAD + 2] -= 0.08 * x * w
      if (w > 0.5) mood = 'curious'
    }
    if (weight[YAWN] > 0) {
      const w = weight[YAWN]
      draft.rest()
      stretch(cycle - 16.2, draft)
      target.mix(draft, w, LIFT, LEG)
      live.scale(1 - 0.8 * w)
      if (w > 0.3) mood = 'sleepy'
    }
    if (weight[FUN] > 0) {
      const w = weight[FUN] * 0.85
      draftLive.clear()
      groove(cycle - 25, draft.rest(), draftLive)
      const standing = target.v[HOVER]
      target.mix(draft, w, TORSO, LEG)
      target.mix(draft, w * standing, PITCH, TORSO)
      target.mix(draft, w * standing, LEG, AIM)
      target.v[HOVER] = standing
      live.mix(draftLive, w, LIFT, HEAD + 1)
      if (w > 0.4) mood = 'joy'
    }
    if (weight[DELIGHT] > 0) {
      const w = weight[DELIGHT]
      target.v[HEAD + 2] += 0.1 * w
      target.v[TORSO] -= 0.05 * w
      target.v[LIFT] += 0.1 * w
      live.v[LIFT] += 0.045 * w * Math.abs(wave(t, 0.9))
      draft.rest()
      draft.hand(L, 0.78, -0.66, 0.74, 0.55).pole(L, 1, -0.4, -0.4).palm(L, -1, 0.2, 0)
      target.mixArm(draft, L, w * 0.9)
      live.scale(1 - w, ARM, ARM + ARM_SIZE)
      mood = w > 0.4 ? 'joy' : mood
    }
    const hello = input.still ? 0 : span(input.greet, 0, 0.22, 1.95, 2.5) * (1 - weight[DIVE])
    if (hello > 0) {
      draft.v.set(target.v)
      draftLive.clear()
      greeting(input.greet, draft, draftLive)
      target.mix(draft, hello)
      live.scale(1 - hello, ARM + ARM_SIZE, LEG)
      live.gather(draftLive, hello)
      if (hello > 0.15) mood = input.greet > 1.55 ? 'wink' : 'joy'
    }
  }

  function travel(input: RigInput) {
    const { t } = input
    if (weight[FLIGHT] > 0) {
      draftLive.clear()
      cruise(t, T.MathUtils.clamp(input.lean, -1, 1), draft.rest(), draftLive)
      target.mix(draft, weight[FLIGHT])
      live.mix(draftLive, weight[FLIGHT])
      if (weight[FLIGHT] > 0.45) mood = 'determined'
    }
    if (weight[FLARE] > 0) {
      flare(T.MathUtils.clamp(input.lean, -1, 1), draft.rest())
      target.mix(draft, weight[FLARE])
      if (weight[FLARE] > 0.4) mood = 'surprised'
    }
    if (weight[DIVE] > 0) {
      draftLive.clear()
      rocket(input.still ? 0 : t, input, draft.rest(), draftLive)
      target.mix(draft, weight[DIVE])
      live.mix(draftLive, weight[DIVE])
      if (weight[DIVE] > 0.4) mood = 'determined'
    }
    const crouch = Math.sin(Math.PI * clamp(launch / 0.34)) * (1 - weight[DIVE])
    if (crouch > 0) {
      const v = target.v
      v[LIFT] -= 0.62 * crouch
      v[SQUASH] -= 0.15 * crouch
      v[TORSO] += 0.26 * crouch
      for (let i = L; i <= R; i++) {
        v[LEG + i * LEG_SIZE] -= 1 * crouch
        v[LEG + i * LEG_SIZE + 3] += 1.5 * crouch
        v[ARM + i * ARM_SIZE + HAND + 2] -= 0.35 * crouch
      }
    }
  }

  function aim(input: RigInput) {
    const v = target.v
    const w = input.gazing && !input.still ? clamp(v[SHARE]) : 0
    const x = v[LOOK] + (T.MathUtils.clamp(input.gaze.x, -1, 1) - v[LOOK]) * w,
      y = v[LOOK + 1] + (T.MathUtils.clamp(input.gaze.y, -1, 1) - v[LOOK + 1]) * w
    v[AIM] = x
    v[AIM + 1] = y
    v[AIM + 2] = x
    v[AIM + 3] = y
    v[AIM + 4] = x
  }

  function antenna(dt: number, still: boolean, folded: number) {
    const roll = lean.z,
      pitch = lean.x
    for (let axis = 0; axis < 2; axis++) {
      const base = axis ? pitch : roll
      if (still || fresh) {
        sideTip[axis].snap(base)
        tip[axis].snap(base)
      } else {
        sideTip[axis].step(base, dt)
        tip[axis].step(base, dt)
      }
    }
    const limit = (x: number, m: number) => m * Math.tanh(x / m)
    const z1 = limit((sideTip[0].x - roll) * 0.8, 0.34),
      x1 = limit((sideTip[1].x - pitch) * 0.8, 0.34),
      z2 = limit((tip[0].x - roll) * 0.9, 0.46),
      x2 = limit((tip[1].x - pitch) * 0.9, 0.46)
    aerial.rotation.set(restAerial.x + x1 * 0.5, restAerial.y, restAerial.z + z1 * 0.5 + folded)
    whip.forEach((segment, i) => {
      const u = (i + 1) / whip.length
      segment.rotation.x = restWhip[i].x + x1 * (1 - u) * 0.6 + x2 * u * 0.62
      segment.rotation.z = restWhip[i].z + z1 * (1 - u) * 0.6 + z2 * u * 0.62
    })
  }

  return {
    get busy() {
      return trick !== null
    },
    play(next) {
      if (trick || blocked) return
      trick = next
      clock = 0
    },
    update(input) {
      const { still } = input,
        dt = still ? 0 : clamp(input.dt),
        t = still ? 0 : input.t
      blocked = still || input.dive > 0.05
      if (still !== frozen) {
        frozen = still
        fresh = fresh || still
      }
      if (still) trick = null
      launch += dt
      startled += dt
      if (dt > 0) {
        const change = (input.arch - previousArch) / dt
        previousArch = input.arch
        descent += ((change < -0.05 ? 1 : 0) - descent) * (1 - Math.exp(-dt * 9))
        if (!airborne && input.arch > 0.045 && Math.abs(input.travel) > 0.02) {
          airborne = true
          launch = 0
        } else if (input.arch < 0.02) airborne = false
      }
      const cycle = presence(input, dt)
      if (drowsy && input.idle < 1) startled = 0
      drowsy = input.idle >= 1 && weight[YAWN] > 0.25

      // ---- Goals
      target.clear()
      live.clear()
      let total = 0,
        strongest = 0
      for (let i = 0; i < beats.length; i++) total += weight[i]
      for (let i = 0; i < beats.length; i++) {
        const w = weight[i] / Math.max(1e-4, total)
        if (w < 0.002) continue
        const m = gather(beats[i], w, input)
        if (w > strongest) {
          strongest = w
          mood = m
        }
      }
      override(work, weight[WORK], input)
      override(parcel, weight[GUILINK], input)
      override(growth, weight[SALES], input)
      override(guiding, weight[GUIDE], input)
      react(input, cycle)
      travel(input)

      let turnWeight = 0
      turn.set(0, 0, 0)
      if (trick) {
        clock += dt
        if (clock >= lengths[trick]) trick = null
        else {
          draftLive.clear()
          draft.rest()
          turnWeight = perform(trick, clock, draft, draftLive, turn)
          target.mix(draft, turnWeight)
          live.mix(draftLive, turnWeight)
          if (turnWeight > 0.3)
            mood =
              trick === 'flip'
                ? clock < 1
                  ? 'determined'
                  : 'joy'
                : trick === 'spin' && clock > 0.55 && clock < 1.25
                  ? 'dizzy'
                  : 'joy'
        }
      }
      aim(input)

      // ---- Dynamics
      if (still || fresh) springs.snap(target.v)
      else springs.step(target.v, dt, 1 + 0.45 * turnWeight)
      const v = springs.x,
        add = live.v
      const impact = still ? 0 : settle(input.landed) * (1 - weight[DIVE])
      const hover = v[HOVER] * (1 - weight[DIVE])
      const bob = still ? 0 : hover * 0.055 * wave(t, 3.4)
      const breath = still ? 0 : wave(t, 3.4, -0.12)
      pose.lift = v[LIFT] + add[LIFT] + turn.z + bob - 0.3 * impact * (0.35 + 0.65 * hover)
      pose.pitch = v[PITCH] + add[PITCH] + turn.x + 0.05 * impact
      pose.yaw = v[YAW] + add[YAW] + turn.y
      pose.roll = v[ROLL] + add[ROLL] + (still ? 0 : hover * 0.014 * wave(t, 5.3))

      // ---- Body
      const eyeX = v[AIM],
        eyeY = v[AIM + 1],
        headX = v[AIM + 2],
        headY = v[AIM + 3]
      const chestX = v[TORSO] + add[TORSO] - 0.035 * headY + 0.1 * impact,
        chestY = v[TORSO + 1] + add[TORSO + 1] + 0.17 * v[AIM + 4],
        chestZ = v[TORSO + 2] + add[TORSO + 2]
      torso.rotation.set(chestX, chestY, chestZ)
      const tall = T.MathUtils.clamp(
        v[SQUASH] + add[SQUASH] + 0.007 * breath - 0.16 * impact,
        0.84,
        1.1,
      )
      torso.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall))
      // Lean from the pelvis although the joint sits at the neck.
      offset.set(0, pelvis * tall, 0).applyQuaternion(tilt.setFromEuler(torso.rotation))
      torso.position.set(
        homeTorso.x + v[SHIFT] + add[SHIFT] - offset.x,
        homeTorso.y + v[SHIFT + 1] + add[SHIFT + 1] + pelvis - offset.y,
        homeTorso.z + v[SHIFT + 2] + add[SHIFT + 2] - offset.z,
      )
      // Whatever the body does, the face stays readable from the front.
      const heading = pose.yaw - turn.y + chestY - 0.31 * input.side
      const want = heading + v[HEAD + 1] + add[HEAD + 1] + 0.5 * headX - 0.25 * chestY
      const open = 1 - Math.max(weight[DIVE], weight[FLIGHT])
      const facing = want + (0.62 * Math.tanh(want / 0.62) - want) * open
      head.rotation.set(
        v[HEAD] + add[HEAD] - 0.36 * headY - 0.55 * (chestX - 0.04) + 0.16 * impact,
        facing - heading,
        v[HEAD + 2] + add[HEAD + 2] - 0.05 * headX * headY,
      )
      head.position.set(
        homeHead.x + v[NECK] + add[NECK],
        homeHead.y + v[NECK + 1] + add[NECK + 1] + 0.012 * breath - 0.06 * Math.max(0, impact),
        homeHead.z + v[NECK + 2] + add[NECK + 2],
      )

      // ---- Drag: limbs and antenna are left behind by whatever the body just did
      lean.set(pose.pitch + chestX, pose.yaw + chestY, pose.roll + chestZ)
      if (still || fresh) {
        rate.set(0, 0, 0)
        before.copy(lean)
      } else if (dt > 0) {
        const k = 1 - Math.exp(-dt * 16)
        for (const axis of axes) {
          // A finished flip or spin hands back a full turn; that is not motion.
          let change = lean[axis] - before[axis]
          change -= TAU * Math.round(change / TAU)
          const speed = T.MathUtils.clamp(change / dt, -11, 11)
          rate[axis] += (speed - rate[axis]) * k
        }
        const whole = TAU * Math.round((lean.x - before.x) / TAU)
        if (whole) for (const f of [sideTip[1], tip[1]]) f.x += whole
        before.copy(lean)
      }
      for (let i = L; i <= R; i++) {
        const at = ARM + i * ARM_SIZE,
          x = (i ? 1 : -1) * v[at],
          y = v[at + 1],
          z = v[at + 2],
          lag = -0.045
        drag.set(
          lag * (rate.y * z - rate.z * y),
          lag * (rate.z * x - rate.x * z),
          lag * (rate.x * y - rate.y * x),
        )
        drag.y += 0.22 * impact
        drag.x += (i ? 1 : -1) * 0.2 * Math.max(0, impact)
        drag.clampLength(0, 0.34)
        solve[i](v, add, drag, dt, still)
        if (!still)
          for (let j = 0; j < 3; j++)
            arms[i].digits[j].rotation.x += 0.05 * wave(t, 2.9 + 0.5 * j, i * 0.37 + j * 0.21)
      }
      for (let i = L; i <= R; i++) {
        const { hip, knee, ankle } = legs[i],
          at = LEG + i * LEG_SIZE,
          s = i ? 1 : -1,
          c = (j: number) => v[at + j] + add[at + j]
        const give = Math.max(-0.35, impact)
        hip.rotation.set(
          c(0) - 0.62 * give + T.MathUtils.clamp(0.035 * rate.x, -0.3, 0.3),
          s * c(1),
          s * c(2) - T.MathUtils.clamp(0.035 * rate.z, -0.25, 0.25),
        )
        knee.rotation.x = Math.max(-0.05, c(3) + 0.95 * Math.max(0, give))
        ankle.rotation.set(c(4) - 0.3 * give, 0, s * c(5))
      }
      lean.x += head.rotation.x
      lean.z += head.rotation.z
      // Tucked under the glass of the space helmet.
      antenna(dt, still, 1.2 * ease(input.progress - 12))

      // ---- Face
      if (!still && startled < 0.55) mood = 'surprised'
      const lead = 1.15
      face.look(
        T.MathUtils.clamp(
          (eyeX - headX) * lead + eyeX * 0.42 + (still ? 0 : saccade(t, 0) * 0.5),
          -1,
          1,
        ),
        T.MathUtils.clamp(
          (eyeY - headY) * lead + eyeY * 0.42 + (still ? 0 : saccade(t, 1) * 0.35),
          -1,
          1,
        ),
      )
      const heavy = weight[YAWN] * (0.62 + 0.2 * wave(t, 2.4))
      face.blink(still ? 0 : Math.max(startled < 0.55 ? 0 : heavy, lids(t)))
      face.mood(mood)

      const effort = Math.max(
        v[EFFORT],
        0.12 * hover,
        hover * 0.85 * span(launch, 0.1, 0.24, 0.4, 1),
        0.34 * clamp(impact * 2) * hover,
      )
      energy = still || fresh ? effort : energy + (effort - energy) * (1 - Math.exp(-dt * 14))
      pose.energy = still ? Math.min(0.12, energy) : clamp(energy)
      fresh = false
      return pose
    },
  }
}
const axes = ['x', 'y', 'z'] as const
