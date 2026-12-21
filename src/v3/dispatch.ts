export const cycle = 14
export const starts = [0, 3.5, 7, 11]
export function frameAt(seconds: number) {
  const time = seconds % cycle
  const phase = starts.filter((start) => time >= start).length - 1
  const agents = [0, 1, 2].map((i) => {
    const sent = Math.min(1, Math.max(0, (time - 0.25 - i * 0.45) / 2.25))
    const received = Math.min(1, Math.max(0, (time - 7 - i * 0.8) / 2.25))
    return { sent, received, position: sent - received }
  })
  const count = agents.filter((a) => a.received === 1).length
  return { phase, agents, count, time }
}
