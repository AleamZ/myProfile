export const tech = ['React', 'TypeScript', 'Next.js', 'Unity', 'Three.js', 'GSAP']
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function chapter(y: number, h: number, tops: number[]) {
  let step = 0
  for (const top of tops.slice(1)) step += ease((y + h * 0.84 - top) / (h * 0.68))
  return step
}

export function sceneSide(step: number) {
  if (step >= 10) return 1
  const index = Math.floor(step)
  return (index % 2 === 0 ? 1 : -1) * (1 - 2 * (step - index))
}

export function sceneProgress(progress: number) {
  // Education shares the final employer's camera, then hands off to the skills orbit.
  return {
    step: Math.min(11, progress - clamp(progress - 8)),
    education: clamp(1 - Math.abs(progress - 9)),
    opacity: 1 - clamp(progress - 12),
  }
}
