// Ease into a steady cruise, then mirror the acceleration to land without a snap.
export function exploreEase(t: number): number {
  const ramp = 0.25
  const speed = 1 / (1 - ramp)
  if (t > 0.5) return 1 - exploreEase(1 - t)
  if (t >= ramp) return speed * (t - ramp / 2)
  const u = t / ramp
  return speed * ramp * u ** 3 * (1 - u / 2)
}

export function exploreScroll(distance: number, height: number) {
  const screens = Math.abs(distance) / Math.max(1, height)
  return {
    duration: Math.min(4.8, 0.45 + 1.35 * screens),
    easing: exploreEase,
    userData: { exploring: true },
  }
}
