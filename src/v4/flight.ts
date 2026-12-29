import { clamp } from '../v3/journey'

export type Anchor = { x: number; y: number; size: number }
export const sides = [1, -1, 1, -1, 1, -1, 1, -1, 1, 1, -1, 1, 1, -1]
const heights = [0.04, 0.84, 0.68, 0, 1.34, 0.12, 0, 0, 0, 1.28, 0, 0, -0.12, 0]
const scales = [1.07, 0.68, 0.51, 0.57, 0.51, 0.57, 0.75, 0.75, 0.75, 0.43, 0.62, 0.29, 0.81, 0.22]

export function anchor(
  i: number,
  width: number,
  unit: number,
  mobile: boolean,
  baseline: number,
): Anchor {
  const lane = mobile ? (i === 0 || i === 9 || i === 10 ? 0 : 0.09) : i === 0 ? 0.252 : 0.24
  return { x: width * lane * sides[i], y: baseline + unit * heights[i], size: unit * scales[i] }
}
function bezier(a: number, b: number, c: number, d: number, t: number) {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}
// Scroll is the path parameter. Reversing direction retraces the same spatial curve.
export function fly(a: Anchor, b: Anchor, f: number, leg: number, unit: number) {
  // chapter() already eases scroll. A second ease compresses most travel into mid-flight.
  const t = clamp(f),
    arch = 4 * t * (1 - t)
  const delta = b.x - a.x,
    sign = Math.sign(delta) || 1
  const bow = Math.abs(delta) < unit * 1.5 ? -0.98 * unit : 0
  // Leaving the agent board, the gap to the left keeps the robot off the logos and labels.
  const aside = leg === 11 ? -3 * unit : 0
  const lift = unit * (leg === 1 ? 1.05 : leg === 2 ? 1.55 : leg === 11 ? -1.7 : 1.18)
  return {
    x: bezier(a.x, a.x + 0.025 * delta + bow + aside, b.x - 0.025 * delta + bow, b.x, t),
    y: bezier(a.y, a.y + lift, b.y + (leg === 2 ? -0.96 * unit : lift), b.y, t),
    z: bezier(0, 1.15 * unit, 1.95 * unit, 0, t),
    size: a.size + (b.size - a.size) * t,
    lean: sign * arch,
    anticipate: sign * Math.sin(Math.PI * f),
    arch,
    t,
  }
}
// Exact solution of an underdamped spring returning to rest.
export function settle(seconds: number) {
  return seconds < 0 ? 0 : Math.exp(-6.8 * seconds) * Math.sin(seconds * 15)
}
export function idlePose(seconds: number) {
  const cycle = seconds % 24
  const pulse = (start: number, end: number) =>
    Math.sin(Math.PI * clamp((cycle - start) / (end - start))) ** 2
  return { look: pulse(3, 7) - pulse(6, 9), hand: pulse(9, 14), yawn: pulse(16, 21) }
}
