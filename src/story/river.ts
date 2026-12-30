import { GAP, LENS } from './flight'

// The path bends the way the Mekong does at home. `s` counts stops.
const bend = (s: number) => Math.sin(s * 2.1 + 0.6) * 0.42 + Math.sin(s * 4.7) * 0.1
const mix = (a: number[], b: number[], f: number) => a.map((v, i) => Math.round(v + (b[i] - v) * f))
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** A lit river running from stop to stop, with stars streaming past the camera. */
export function river(canvas: HTMLCanvasElement, glows: string[]) {
  const c = canvas.getContext('2d')
  const tones = glows.map(rgb)
  const stars = Array.from({ length: 150 }, (_, i) => {
    const a = i * 2.39996,
      r = 0.25 + ((i * 0.618034) % 1) * 1.25
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8 - 0.1, z: (i * 0.7548776) % 1 }
  })
  let w = 0,
    h = 0
  const size = () => {
    const scale = Math.min(devicePixelRatio || 1, 1.5)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    c?.setTransform(scale, 0, 0, scale, 0, 0)
  }
  const tone = (s: number) => {
    const i = Math.min(tones.length - 1, Math.max(0, Math.floor(s)))
    return mix(tones[i], tones[Math.min(tones.length - 1, i + 1)], Math.min(1, Math.max(0, s - i)))
  }
  /** `p`: the stop we are at. `cx`, `cy`: the vanishing point. `t`: seconds, 0 when still. */
  const paint = (p: number, cx: number, cy: number, t: number) => {
    if (!c || !w) return
    c.clearRect(0, 0, w, h)
    const at = (s: number) => {
      const f = LENS / (LENS + (s - p) * GAP)
      return { x: cx + (bend(s) - bend(p) * 0.55) * w * 0.8 * f, y: cy + h * 0.5 * f, f }
    }
    for (const star of stars) {
      const z = (((star.z - p * 0.9 - t * 0.004) % 1) + 1) % 1
      const f = 1 / (0.18 + z * 1.6)
      const x = cx + star.x * w * 0.36 * f,
        y = cy + star.y * h * 0.36 * f
      if (x < 0 || y < 0 || x > w || y > h) continue
      c.globalAlpha = Math.min(1, (1 - z) * 1.3) * 0.75
      c.fillStyle = '#dff3ff'
      const r = Math.min(2.1, 0.45 * f)
      c.fillRect(x - r / 2, y - r / 2, r, r)
    }
    const near = p - 0.4,
      far = Math.min(tones.length - 0.65, p + 3.4)
    // One ribbon per width, from the eye to the horizon, coloured by the stops along it.
    const bank: { x: number; y: number; f: number }[] = []
    for (let s = near; s < far; s += Math.max(0.015, (s - p) * 0.045)) bank.push(at(s))
    bank.push(at(far))
    const top = at(far).y,
      deep = Math.min(h, bank[0].y) - top
    const paints = c.createLinearGradient(0, top, 0, top + deep)
    for (let i = 0; i <= 12; i++) {
      // The stop seen at this height on the screen.
      const s = p + (LENS * ((h * 0.5) / Math.max(1, top + (deep * i) / 12 - cy) - 1)) / GAP
      const [r, g, bl] = tone(s)
      const fade = Math.min(1, Math.max(0, far - s) * 1.2, Math.max(0, (3.4 - (s - p)) / 2.4))
      paints.addColorStop(i / 12, `rgba(${r},${g},${bl},${fade.toFixed(3)})`)
    }
    c.fillStyle = paints
    const slim = Math.min(1, w / 1100)
    for (let ring = 0; ring < 14; ring++) {
      const edge = 1 - ring / 14,
        wide = 4 + 150 * slim * edge ** 2.2
      const alpha = ring === 13 ? 0.95 : 0.03 + 0.09 * (1 - edge) ** 2
      c.globalAlpha = alpha
      c.beginPath()
      bank.forEach((q, i) =>
        c[i ? 'lineTo' : 'moveTo'](q.x - Math.max(0.4, (wide * Math.min(q.f, 1.7)) / 2), q.y),
      )
      for (const q of [...bank].reverse())
        c.lineTo(q.x + Math.max(0.4, (wide * Math.min(q.f, 1.7)) / 2), q.y)
      c.fill()
    }
    // Lights drifting downstream.
    for (let i = 0; i < 26; i++) {
      const s = p - 0.3 + ((((i / 26 + t * 0.018) % 1) + 1) % 1) * 3
      if (s > far) continue
      const q = at(s)
      c.globalAlpha = Math.min(1, (p + 2.7 - s) * 0.8)
      c.fillStyle = '#fff'
      c.beginPath()
      c.arc(q.x + Math.sin(i * 9.1) * 16 * q.f, q.y, Math.min(4, 1.7 * q.f), 0, 7)
      c.fill()
    }
    // A buoy at every stop.
    for (let i = 0; i < tones.length; i++) {
      if (i < near + 0.1 || i > far) continue
      const q = at(i),
        [r, g, bl] = tones[i]
      c.globalAlpha = Math.min(1, (far - i) * 2) * 0.9
      c.strokeStyle = `rgb(${r},${g},${bl})`
      c.lineWidth = Math.max(1, 2.2 * q.f)
      c.beginPath()
      c.ellipse(q.x, q.y, 34 * q.f, 10 * q.f, 0, 0, 7)
      c.stroke()
    }
    c.globalAlpha = 1
  }
  return { size, paint }
}
