import { describe, expect, it } from 'vitest'
import { emptyLog, GENTLE, KINDS, NORMAL, press, record, rest, step, type Trip } from './fishing'

const run = (trip: Trip, seconds: number, hold: (t: Trip) => boolean, pace = NORMAL) => {
  for (let i = 0; i < seconds * 60; i++) trip = step(trip, 1 / 60, hold(trip), pace)
  return trip
}
const until = (trip: Trip, phase: Trip['phase']) => {
  for (let i = 0; i < 600 && trip.phase !== phase; i++) trip = step(trip, 1 / 60, false, NORMAL)
  return trip
}
const half = () => 0.5
const hooked = () => press(until(press(rest(), emptyLog(), half), 'bite'), emptyLog(), half)

describe('fishing', () => {
  it('casts, waits and gets a bite within five seconds', () => {
    const trip = press(rest(), emptyLog(), () => 0.99)
    expect(trip.phase).toBe('cast')
    expect(run(trip, 4.2, () => false).phase).toBe('bite')
  })
  it('loses the bait when pulled before the float dips', () => {
    const early = press(until(press(rest(), emptyLog(), half), 'wait'), emptyLog(), half)
    expect(early).toMatchObject({ phase: 'lost', why: 'early' })
  })
  it('gives far longer to react at the gentle pace', () => {
    const bite = until(press(rest(), emptyLog(), half), 'bite')
    expect(run(bite, 2, () => false)).toMatchObject({ phase: 'lost', why: 'late' })
    expect(run(bite, 2, () => false, GENTLE).phase).toBe('bite')
  })
  it('lands the fish in a few seconds when the pull stays in the safe zone', () => {
    expect(run(hooked(), 6, (t) => t.tension < 0.54).phase).toBe('caught')
  })
  it('snaps when held all the time, slips away when never held', () => {
    expect(run(hooked(), 4, () => true)).toMatchObject({ phase: 'lost', why: 'snap' })
    expect(run(hooked(), 4, () => false)).toMatchObject({ phase: 'lost', why: 'slack' })
  })
  it('never loses a hooked fish at the gentle pace', () => {
    expect(run(hooked(), 6, () => true, GENTLE).phase).toBe('reel')
  })
  it('keeps the count and the heaviest catch, and offers missing kinds first', () => {
    let log = record(emptyLog(), { ...rest(), kind: 'carp', grams: 120 })
    log = record(log, { ...rest(), kind: 'carp', grams: 90 })
    expect(log.carp).toEqual({ count: 2, best: 120 })
    log = record(log, { ...rest(), kind: 'perch', grams: 70 })
    expect(press(rest(), log, half).kind).toBe('loach')
    expect(KINDS).toContain(press(rest(), log, () => 0.9).kind)
  })
})
