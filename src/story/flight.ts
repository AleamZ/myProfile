import { clamp, ease } from '../v3/journey'

/** Distance along the flight between two stops, in pixels of depth. */
export const GAP = 2300
/** The camera: how far the picture plane is from the eye. */
export const LENS = 1150
// The share of a screen of scrolling spent resting at a stop, on each side of it.
const REST = 0.27

/** Scroll position inside the story, in screens, to a position along the stops. */
export function flightAt(screens: number, stops: number) {
  const s = Math.min(stops - 1, Math.max(0, screens))
  const from = Math.floor(s)
  return from + ease((s - from - REST) / (1 - REST * 2))
}

/**
 * Follows the scroll position with a little inertia, so a notchy wheel or a coarse touchpad still
 * flies smoothly. Whoever stops scrolling between two stops is taken to the nearer one, while the
 * page itself stays where the visitor left it.
 */
export function pilot(start = 0) {
  let shown = start,
    previous = start,
    moved = -Infinity,
    resting: number | null = null
  return {
    /** `want`: the position the page asks for. `now` in milliseconds. */
    step(want: number, now: number, dt: number) {
      const by = want - previous
      previous = want
      if (Math.abs(by) > 1e-5) moved = now
      let goal = want
      if (now - moved > 170) goal = resting = Math.round(want)
      else if (resting !== null) {
        // Leaving again must not lead back to where the page had stopped.
        const held = by > 0 ? resting > want : by < 0 ? resting < want : true
        if (held) goal = resting
        else resting = null
      }
      const rate = resting === null ? 11 : 5
      shown += (goal - shown) * (1 - Math.exp(-dt * rate))
      if (Math.abs(goal - shown) < 0.0004) shown = goal
      return shown
    },
    jump(to: number) {
      shown = previous = to
      resting = null
      moved = -Infinity
      return to
    },
  }
}

/** The rolling year between two stops. */
export function yearAt(p: number, years: number[]) {
  const from = Math.min(years.length - 1, Math.max(0, Math.floor(p))),
    to = Math.min(years.length - 1, from + 1)
  return Math.round(years[from] + (years[to] - years[from]) * (p - from))
}

/** Where a picture is, `away` stops behind (positive: flown past) or ahead of the camera. */
export function pose(away: number, x: number, depth: number) {
  const z = away * GAP + depth
  const past = Math.max(0, z - depth)
  return {
    z,
    // Pictures part to both sides as the camera passes between them.
    x: x + (x < 0 ? -1 : 1) * past * 0.34,
    opacity:
      z > depth ? 1 - clamp((past - 60) / 640) : clamp((z - depth + GAP * 0.93) / (GAP * 0.62)),
  }
}

/** The page without the story, for a stage that knows nothing about it. */
export type Fold = { from: number; size: number }
export function fold(y: number, h: number, cut: Fold) {
  // The stage waits while the story slides over it, and moves on as the next chapter comes in.
  return cut.size ? Math.min(y, Math.max(cut.from - h, y - cut.size)) : y
}
