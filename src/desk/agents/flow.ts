/** 0 waits to start, 1 to 4 run on a clock, 5 waits for the visitor and 6 is approved. */
export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6
/** How long each stage lasts, in milliseconds. The visitor decides when 0, 5 and 6 end. */
export const lasts: Record<Stage, number> = { 0: 0, 1: 3800, 2: 4800, 3: 3400, 4: 2800, 5: 0, 6: 0 }

const part = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)))
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * Where the paper on each line is, from 0 at its near end to 1 at its far end, or null when there is
 * none. Line 0 joins the owner to Opus. Lines 1 to 3 join Opus to Codex, Gemini and DeepSeek.
 */
export function papers(stage: Stage, p: number): (number | null)[] {
  const on = (t: number, back = false) => (t > 0 && t < 1 ? ease(back ? 1 - t : t) : null)
  if (stage === 1)
    return [
      on(part(p, 0, 0.35)),
      ...[0, 1, 2].map((i) => on(part(p, 0.35 + i * 0.12, 0.75 + i * 0.12))),
    ]
  // They come back one by one, the first to finish first.
  if (stage === 3)
    return [null, ...[0.4, 0.2, 0].map((from) => on(part(p, from, from + 0.6), true))]
  if (stage === 4) return [on(part(p, 0.4, 1), true), null, null, null]
  return [null, null, null, null]
}
/** How far each agent is. They work at the same time but do not finish together. */
export const work = (stage: Stage, p: number) =>
  [1, 0.82, 0.64].map((end) => (stage < 2 ? 0 : stage > 2 ? 1 : part(p, 0, end)))
/** How many of the three results Opus holds. */
export const received = (stage: Stage, p: number) =>
  stage < 3 ? 0 : stage > 3 ? 3 : [0.6, 0.8, 1].filter((end) => p >= end).length

export type Leg = { from: [number, number]; to: [number, number]; across: boolean }
const handles = ({ from, to, across }: Leg) => {
  const mid = across ? (from[0] + to[0]) / 2 : (from[1] + to[1]) / 2
  return across
    ? [
        [mid, from[1]],
        [mid, to[1]],
      ]
    : [
        [from[0], mid],
        [to[0], mid],
      ]
}
export function wire(leg: Leg) {
  const [a, b] = handles(leg)
  return `M${leg.from} C${a} ${b} ${leg.to}`
}
/** The same curve as wire(), at t. */
export function along(leg: Leg, t: number) {
  const [a, b] = handles(leg),
    s = 1 - t
  return [0, 1].map(
    (k) =>
      s * s * s * leg.from[k] + 3 * s * s * t * a[k] + 3 * s * t * t * b[k] + t * t * t * leg.to[k],
  )
}
