import { expect, it } from 'vitest'
import { pilot } from './flight'
import { handover, underway } from './guide'

function fly(ship: ReturnType<typeof pilot>, from: number, to: number, start = 0) {
  const seen: number[] = []
  let now = start
  for (let i = 1; i <= 30; i++)
    seen.push(ship.step(from + ((to - from) * i) / 30, (now += 16), 0.016))
  return { seen, now }
}
const wait = (ship: ReturnType<typeof pilot>, at: number, from: number, ms = 2500) => {
  let shown = 0
  for (let now = from; now < from + ms; now += 16) shown = ship.step(at, now, 0.016)
  return shown
}

it('comes to rest at the nearer stop when the visitor pauses between two', () => {
  const ship = pilot(2)
  const { now } = fly(ship, 2, 2.6)
  expect(wait(ship, 2.6, now)).toBe(3)
})
it('never flies backwards when the visitor scrolls on after such a pause', () => {
  const ship = pilot(2)
  const { now } = fly(ship, 2, 2.6)
  wait(ship, 2.6, now)
  const { seen } = fly(ship, 2.6, 3.8, now + 2500)
  let before = 3
  for (const p of seen) {
    expect(p).toBeGreaterThanOrEqual(before - 1e-9)
    before = p
  }
  expect(before).toBeGreaterThan(3.3)
})
it('turns back without a detour when the visitor scrolls back after such a pause', () => {
  const ship = pilot(2)
  const { now } = fly(ship, 2, 2.6)
  wait(ship, 2.6, now)
  const { seen } = fly(ship, 2.6, 2, now + 2500)
  expect(Math.max(...seen)).toBeLessThanOrEqual(3)
  expect(seen[seen.length - 1]).toBeLessThan(2.4)
})
it('hands the robot over while the edges of the story cross the screen', () => {
  expect(handover(900, 9000, 900)).toBe(0)
  expect(handover(450, 9000, 900)).toBeCloseTo(0.5)
  expect(handover(0, 9000, 900)).toBe(1)
  expect(handover(-8100, 0, 900)).toBe(0)
})
it('lets the robot stand at a stop and fly between two', () => {
  expect(underway(4)).toBe(0)
  expect(underway(4.5)).toBe(1)
  expect(underway(4.02)).toBeLessThan(0.02)
})
