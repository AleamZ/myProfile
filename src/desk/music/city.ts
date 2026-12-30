import { BANDS } from './sound'
import type { TrackId } from './room'

/* The city outside the window is the visualiser: each building listens to one band of the sound, and
   its windows light up from the ground as that band gets louder. */
type Look = {
  sky: [string, string]
  far: string
  near: string
  lamp: string
  orb?: { x: number; y: number; r: number; color: string; ring?: string }
  air: 'rain' | 'stars' | 'lamps'
}
export const looks: Record<TrackId, Look> = {
  'neon-rain': {
    sky: ['#1a1038', '#5b2a72'],
    far: '#38205e',
    near: '#20133d',
    lamp: '#ff7ab0',
    air: 'rain',
  },
  'paper-moon': {
    sky: ['#17225a', '#4c5aa8'],
    far: '#303f8a',
    near: '#182150',
    lamp: '#ffe08a',
    orb: { x: 0.8, y: 0.26, r: 0.13, color: '#fff0c4' },
    air: 'stars',
  },
  'low-orbit': {
    sky: ['#0d1534', '#3b2a63'],
    far: '#2b2756',
    near: '#141433',
    lamp: '#ff9b73',
    orb: { x: 0.82, y: 0.2, r: 0.11, color: '#ff8f66', ring: '#d9b4f2' },
    air: 'stars',
  },
  'night-market': {
    sky: ['#2b0f2a', '#7c2c48'],
    far: '#521f41',
    near: '#2c1129',
    lamp: '#ffb648',
    air: 'lamps',
  },
  'slow-tide': {
    sky: ['#472a6b', '#f08d7f'],
    far: '#8d4a84',
    near: '#3a2160',
    lamp: '#ffe2a0',
    orb: { x: 0.8, y: 0.46, r: 0.15, color: '#ffd98f' },
    air: 'stars',
  },
  'glass-garden': {
    sky: ['#0c2f3a', '#2d7a6c'],
    far: '#1d5a58',
    near: '#0d2f38',
    lamp: '#8ff0b8',
    air: 'lamps',
  },
}
type House = { x: number; w: number; h: number; cols: number; rows: number; band: number }
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}
const plan = (w: number, h: number) => {
  const cell = Math.max(7, Math.min(10, h / 24)),
    houses: House[] = []
  for (let x = -4, i = 0; x < w; i++) {
    const cols = 3 + Math.floor(noise(i) * 3),
      rows = Math.floor(((0.3 + noise(i + 40) * 0.42) * h) / cell)
    houses.push({ x, w: cols * cell + 6, h: rows * cell + 8, cols, rows, band: (i * 7) % BANDS })
    x += cols * cell + 6 + 3
  }
  return { cell, houses }
}

export function city(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!
  let w = 0,
    h = 0,
    streets = plan(1, 1)
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    // While the window grows out of its icon the box is scaled, so the layout size is the true one.
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    streets = plan(w, h)
  }
  const draw = (id: TrackId, levels: Float32Array, time: number, live: number) => {
    if (!w || !h) return
    const look = looks[id],
      bass = (levels[2] + levels[3] + levels[4]) / 3
    const back = g.createLinearGradient(0, 0, 0, h)
    back.addColorStop(0, look.sky[0])
    back.addColorStop(1, look.sky[1])
    g.fillStyle = back
    g.fillRect(0, 0, w, h)
    if (look.air === 'stars') {
      g.fillStyle = '#fff'
      for (let i = 0; i < 46; i++) {
        g.globalAlpha = 0.25 + 0.5 * noise(i + 9) * (0.6 + 0.4 * Math.sin(time * 1.4 + i))
        const r = 0.6 + noise(i + 70)
        g.fillRect(noise(i) * w, noise(i + 30) * h * 0.6, r, r)
      }
    }
    g.globalAlpha = 1
    if (look.orb) {
      const { x, y, r, color, ring } = look.orb,
        R = r * Math.min(w, h * 1.6) * (1 + bass * 0.06 * live)
      const halo = g.createRadialGradient(x * w, y * h, R * 0.8, x * w, y * h, R * 2.6)
      halo.addColorStop(0, color + '55')
      halo.addColorStop(1, color + '00')
      g.fillStyle = halo
      g.fillRect(0, 0, w, h)
      g.fillStyle = color
      g.beginPath()
      g.arc(x * w, y * h, R, 0, 7)
      g.fill()
      if (ring) {
        g.strokeStyle = ring
        g.lineWidth = R * 0.16
        g.beginPath()
        g.ellipse(x * w, y * h, R * 1.75, R * 0.42, -0.4, 0.42, Math.PI - 0.42)
        g.stroke()
      }
    }
    // A second row of houses far away gives the street its depth.
    g.fillStyle = look.far
    for (const b of streets.houses) {
      const tall = b.h * 0.72 + h * 0.16
      g.fillRect(w - b.x - b.w * 0.6, h - tall, b.w * 0.9, tall)
    }
    const { cell } = streets
    for (const b of streets.houses) {
      const top = h - b.h
      g.fillStyle = look.near
      g.fillRect(b.x, top, b.w, b.h)
      const on = levels[b.band] * b.rows * 1.08
      g.fillStyle = look.lamp
      for (let row = 0; row < b.rows; row++)
        for (let col = 0; col < b.cols; col++) {
          const lit = on - row,
            odd = noise(row * 13 + col * 7 + b.x)
          // A few people are home even when the music is off.
          const glow = Math.max(odd > 0.86 ? 0.42 : 0.09, Math.min(1, lit) * (0.72 + odd * 0.28))
          g.globalAlpha = glow
          g.fillRect(b.x + 4 + col * cell, h - (row + 1) * cell, cell - 3, cell - 3.5)
        }
      g.globalAlpha = 1
    }
    if (look.air === 'rain') {
      g.strokeStyle = '#d9c9ff'
      g.lineWidth = 1
      g.globalAlpha = 0.34
      g.beginPath()
      for (let i = 0; i < w / 9; i++) {
        const fall = 0.7 + noise(i + 5) * 0.7,
          y = ((noise(i + 60) + time * fall) % 1.1) * h,
          x = noise(i) * w * 1.1 - y * 0.12
        g.moveTo(x, y)
        g.lineTo(x - 2, y + 15 * fall)
      }
      g.stroke()
    }
    if (look.air === 'lamps')
      for (let i = 0; i < 9; i++) {
        const x = ((i + 0.5) / 9) * w,
          sag = Math.sin((x / w) * Math.PI) * h * 0.1,
          y = h * 0.05 + sag + Math.sin(time * 1.3 + i) * 1.5,
          r = 5 + levels[(i * 5) % BANDS] * 5
        const halo = g.createRadialGradient(x, y, 0, x, y, r * 4)
        halo.addColorStop(0, look.lamp + 'aa')
        halo.addColorStop(1, look.lamp + '00')
        g.fillStyle = halo
        g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8)
        g.fillStyle = look.lamp
        g.beginPath()
        g.arc(x, y, r * 0.7, 0, 7)
        g.fill()
      }
    g.globalAlpha = 1
  }
  return { size, draw }
}
