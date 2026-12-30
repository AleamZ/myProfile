/** The rules of the small fishing game. No drawing, no React and no clock of its own. */
export const KINDS = ['perch', 'carp', 'loach'] as const
export type Kind = (typeof KINDS)[number]
export type Log = Record<Kind, { count: number; best: number }>
export type Trip = {
  phase: 'idle' | 'cast' | 'wait' | 'bite' | 'reel' | 'caught' | 'lost'
  /** Seconds in this phase. */
  t: number
  /** How long the fish keeps the visitor waiting. */
  delay: number
  kind: Kind
  grams: number
  tension: number
  /** 0 when the fish is hooked, 1 when it is out of the water. */
  near: number
  /** Seconds spent with the line far too tight or far too loose. */
  strain: number
  why?: 'early' | 'late' | 'snap' | 'slack'
}
export type Pace = { zone: [number, number]; bite: number; forgiving: boolean }
export const NORMAL: Pace = { zone: [0.34, 0.74], bite: 1.3, forgiving: false }
export const GENTLE: Pace = { zone: [0.22, 0.86], bite: 4, forgiving: true }

const RANGE: Record<Kind, [number, number]> = { perch: [60, 140], carp: [80, 220], loach: [15, 45] }
export const emptyLog = (): Log => ({
  perch: { count: 0, best: 0 },
  carp: { count: 0, best: 0 },
  loach: { count: 0, best: 0 },
})
export const rest = (): Trip => ({
  phase: 'idle',
  t: 0,
  delay: 0,
  kind: 'perch',
  grams: 0,
  tension: 0,
  near: 0,
  strain: 0,
})
const lose = (trip: Trip, why: Trip['why']): Trip => ({ ...trip, phase: 'lost', t: 0, why })

/** A kind that is still missing from the journal bites more often, so it fills in a few casts. */
function pick(log: Log, random: () => number): Kind {
  const missing = KINDS.filter((kind) => !log[kind].count)
  const from = missing.length && random() < 0.75 ? missing : KINDS
  return from[Math.floor(random() * from.length)]
}
/** The one button: cast, strike, and a small pull while the fish is on the line. */
export function press(trip: Trip, log: Log, random: () => number): Trip {
  if (trip.phase === 'wait') return lose(trip, 'early')
  if (trip.phase === 'bite') return { ...trip, phase: 'reel', t: 0, tension: 0.5 }
  if (trip.phase === 'reel') return { ...trip, tension: Math.min(1, trip.tension + 0.06) }
  if (trip.phase === 'cast' || (trip.phase !== 'idle' && trip.t < 0.7)) return trip
  const kind = pick(log, random),
    [least, most] = RANGE[kind]
  return {
    ...rest(),
    phase: 'cast',
    delay: 1.3 + random() * 1.9,
    kind,
    grams: Math.round(least + random() * (most - least)),
  }
}
export function step(trip: Trip, dt: number, holding: boolean, pace: Pace): Trip {
  const t = trip.t + dt
  const next = { ...trip, t }
  if (trip.phase === 'cast') return t < 0.9 ? next : { ...next, phase: 'wait', t: 0 }
  if (trip.phase === 'wait') return t < trip.delay ? next : { ...next, phase: 'bite', t: 0 }
  if (trip.phase === 'bite') return t < pace.bite ? next : lose(next, 'late')
  if (trip.phase !== 'reel') return next
  // The fish swims off and comes back, so holding still never works for long.
  const pull = Math.sin(t * 2.3) * 0.16 + Math.sin(t * 5.1) * 0.08
  const change = (holding ? 0.62 : -0.5) + pull
  next.tension = Math.min(1, Math.max(0, trip.tension + change * dt))
  const safe = next.tension >= pace.zone[0] && next.tension <= pace.zone[1]
  next.near = Math.min(1, Math.max(0, trip.near + (safe ? 0.25 : -0.08) * dt))
  next.strain = next.tension > 0.97 || next.tension < 0.03 ? trip.strain + dt : 0
  if (next.near >= 1) return { ...next, phase: 'caught', t: 0 }
  if (!pace.forgiving && next.strain > 0.8) return lose(next, next.tension > 0.5 ? 'snap' : 'slack')
  return next
}
export const record = (log: Log, { kind, grams }: Trip): Log => ({
  ...log,
  [kind]: { count: log[kind].count + 1, best: Math.max(log[kind].best, grams) },
})
