import { reach, type Links } from './imports'

export type Dot = {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  r: number
  /** Half the width of the label below the dot. */
  half: number
  /** How far along the project this file sits: 0 at the start, 1 at the shared helpers. */
  deep: number
}
/** Longest way from the entry to each file, as a share of the longest of all. */
export function depths(uses: Links, entry: string) {
  const level: Record<string, number> = { [entry]: 0 }
  const names = [entry, ...reach(uses, entry)]
  // Loops never settle, so the number of rounds is limited.
  for (let round = 0; round < names.length; round++) {
    let moved = false
    for (const name of names)
      for (const to of uses[name] ?? [])
        if (level[name] !== undefined && (level[to] ?? -1) < level[name] + 1 && level[name] < 6) {
          level[to] = level[name] + 1
          moved = true
        }
    if (!moved) break
  }
  const most = Math.max(1, ...Object.values(level))
  return (name: string) => (level[name] ?? most * 0.5) / most
}
/** One step of the simulation. The window is the world, so nothing ever drifts out of sight. */
export function step(
  dots: Dot[],
  uses: Links,
  size: { w: number; h: number },
  heat: number,
  held: Dot | null,
) {
  const { w, h } = size,
    room = Math.sqrt((w * h) / dots.length),
    wide = w > h * 1.05
  const at = new Map(dots.map((d) => [d.id, d]))
  for (const a of dots) {
    // The project reads from left to right, or from top to bottom in a tall window.
    if (wide) {
      a.vx += (w * (0.08 + a.deep * 0.84) - a.x) * 0.15 * heat
      a.vy += (h * 0.48 - a.y) * 0.02 * heat
    } else {
      a.vy += (h * (0.06 + a.deep * 0.8) - a.y) * 0.13 * heat
      a.vx += (w * 0.5 - a.x) * 0.03 * heat
    }
    for (const b of dots) {
      if (a === b) continue
      const dx = a.x - b.x || 0.1,
        dy = a.y - b.y || 0.1,
        far = dx * dx + dy * dy
      const push = Math.min(4, (room * room * 0.42) / Math.max(far, 60)) * heat
      const long = Math.sqrt(far)
      a.vx += (dx / long) * push * 2.4
      a.vy += (dy / long) * push * 2.4
      // Labels need more width than height.
      const apartX = a.half + b.half + 10 - Math.abs(dx),
        apartY = a.r + b.r + 26 - Math.abs(dy)
      if (apartX > 0 && apartY > 0) {
        if (apartX < apartY * 1.6) a.vx += Math.sign(dx) * apartX * 0.12
        else a.vy += Math.sign(dy) * apartY * 0.2
      }
    }
  }
  for (const [from, list] of Object.entries(uses))
    for (const to of list) {
      const a = at.get(from)!,
        b = at.get(to)!
      if (a === b) continue
      const dx = b.x - a.x,
        dy = b.y - a.y,
        long = Math.hypot(dx, dy) || 1,
        pull = ((long - room) / long) * 0.035 * heat
      a.vx += dx * pull
      a.vy += dy * pull
      b.vx -= dx * pull
      b.vy -= dy * pull
    }
  let speed = 0
  for (const d of dots) {
    if (d !== held) {
      d.vx *= 0.62
      d.vy *= 0.62
      d.x += d.vx
      d.y += d.vy
    } else d.vx = d.vy = 0
    keep(d, size)
    speed = Math.max(speed, Math.abs(d.vx) + Math.abs(d.vy))
  }
  return speed
}
export const keep = (d: Dot, { w, h }: { w: number; h: number }) => {
  const side = Math.max(d.half, d.r) + 8
  d.x = Math.min(w - side, Math.max(side, d.x))
  d.y = Math.min(h - d.r - 28, Math.max(d.r + 12, d.y))
}
