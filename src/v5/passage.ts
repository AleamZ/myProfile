import { chapter, ease } from '../v3/journey'

// Hold the camera inside the throat for the middle half of each employer transition.
export function passage(step: number) {
  if (step <= 6 || step >= 8) return 0
  return ease(Math.abs(step - Math.round(step)) / 0.25)
}

// Only adjacent career sections have a travel interval between their measured bounds.
export function flightChapter(y: number, h: number, tops: number[], ends: number[]) {
  for (let i = 0; i < tops.length - 1; i++) {
    const gap = tops[i + 1] - ends[i]
    if (gap < 2) continue
    const u = (y + h * 0.84 - ends[i]) / (gap + h * 0.68)
    if (u < 0 || u > 1) continue
    // Ease at the portals, cruise at a constant pace between them.
    const edge = Math.min(u, 1 - u)
    const part = edge < 0.25 ? edge * edge * (8 - 16 * edge) : edge
    return i + (u < 0.5 ? part : 1 - part)
  }
  return chapter(y, h, tops)
}
