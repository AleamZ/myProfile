import { landmarks } from './places'

export function globeTarget(index: number, wide: boolean) {
  const [lon, lat] = landmarks[index].point
  return wide ? { lon: 112, lat: 19, radius: 261 } : { lon, lat, radius: 530 }
}

// Use visible animation time so tab switches never skip the reading interval.
export function idleSpin() {
  let resumeAt = 0
  return {
    hold(now: number, seconds: number) {
      resumeAt = Math.max(resumeAt, now + seconds)
    },
    step(now: number, dt: number, blocked: boolean, radius: number) {
      if (blocked || now <= resumeAt) return 0
      const ramp = Math.min(1, (now - resumeAt) / 0.8)
      return dt * 2 * (261 / radius) * ramp
    },
  }
}
