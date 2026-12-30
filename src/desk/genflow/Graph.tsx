import { useEffect, useRef } from 'react'
import { still } from '../kit'
import { depths, keep, step, type Dot } from './force'
import { short, type Links, type Project } from './imports'
import { ENTRY } from './project'

const MINT = '#6ff0c2',
  AMBER = '#ffc061',
  WHITE = '#f4f8ff',
  GREY = '#93a7c6',
  BACK = '#111927'

type View = {
  project: Project
  chosen: string
  /** Every file that would feel a change in the chosen one. */
  touched: Set<string>
}
type Shine = { born: number; from: string; to: string; color: string }
function engine(canvas: HTMLCanvasElement, choose: (id: string) => void) {
  const g = canvas.getContext('2d')!
  const dots = new Map<string, Dot>(),
    dim = new Map<string, number>()
  let view: View | null = null,
    w = 0,
    h = 0,
    heat = 1,
    frame = 0,
    shown = false,
    held: Dot | null = null,
    over: Dot | null = null,
    shines: Shine[] = [],
    links: Links = {}
  const label = (id: string) => (w < 460 ? short(id).replace(/\.tsx?$/, '') : short(id))
  const font = (bold: boolean) => `${bold ? 600 : 500} 13px 'Be Vietnam Pro', sans-serif`

  const tint = (id: string) => {
    if (!view || id === view.chosen) return WHITE
    if (view.project.uses[view.chosen].includes(id)) return MINT
    if (view.project.usedBy[view.chosen].includes(id)) return AMBER
    return GREY
  }
  const strong = (id: string) => tint(id) !== GREY || id === over?.id
  /** A slightly bent line, so two files that use each other show two lines. */
  const bend = (a: Dot, b: Dot) => {
    const dx = b.x - a.x,
      dy = b.y - a.y
    return { x: (a.x + b.x) / 2 - dy * 0.13, y: (a.y + b.y) / 2 + dx * 0.13 }
  }
  const along = (a: Dot, b: Dot, k: number) => {
    const c = bend(a, b),
      m = 1 - k
    return {
      x: m * m * a.x + 2 * m * k * c.x + k * k * b.x,
      y: m * m * a.y + 2 * m * k * c.y + k * k * b.y,
    }
  }
  const glow = (x: number, y: number, r: number, color: string, alpha: number) => {
    const halo = g.createRadialGradient(x, y, 0, x, y, r)
    halo.addColorStop(0, color)
    halo.addColorStop(1, color + '00')
    g.globalAlpha = alpha
    g.fillStyle = halo
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const draw = (now: number) => {
    if (!view || !w) return
    const { project, chosen, touched } = view
    g.globalAlpha = 1
    g.fillStyle = BACK
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#25324a'
    for (let x = (w % 28) / 2; x < w; x += 28)
      for (let y = (h % 28) / 2; y < h; y += 28) g.fillRect(x, y, 1.4, 1.4)
    const inLoop = (a: string, b: string) =>
      project.loops.some((loop) => {
        const at = loop.indexOf(a)
        return at >= 0 && loop[(at + 1) % loop.length] === b
      })
    for (const [from, list] of Object.entries(project.uses))
      for (const to of list) {
        const a = dots.get(from)!,
          b = dots.get(to)!
        if (a === b) continue
        const mine = from === chosen || to === chosen,
          loop = inLoop(from, to),
          color = from === chosen ? MINT : to === chosen || loop ? AMBER : '#6f83a5'
        const c = bend(a, b),
          angle = Math.atan2(b.y - c.y, b.x - c.x),
          tipX = b.x - Math.cos(angle) * (b.r + 5),
          tipY = b.y - Math.sin(angle) * (b.r + 5)
        g.globalAlpha = mine || loop ? 0.95 : 0.42
        g.strokeStyle = g.fillStyle = color
        g.lineWidth = loop ? 3 : mine ? 2 : 1.3
        g.setLineDash(loop ? [7, 6] : [])
        g.beginPath()
        g.moveTo(a.x, a.y)
        g.quadraticCurveTo(c.x, c.y, tipX, tipY)
        g.stroke()
        g.setLineDash([])
        const s = mine || loop ? 9 : 7
        g.beginPath()
        g.moveTo(tipX + Math.cos(angle) * 3, tipY + Math.sin(angle) * 3)
        g.lineTo(tipX - Math.cos(angle - 0.42) * s, tipY - Math.sin(angle - 0.42) * s)
        g.lineTo(tipX - Math.cos(angle + 0.42) * s, tipY - Math.sin(angle + 0.42) * s)
        g.fill()
      }
    for (const shine of shines) {
      const a = dots.get(shine.from),
        b = dots.get(shine.to),
        k = (now - shine.born) / 900
      if (!a || !b || k < 0 || k > 1) continue
      const p = along(a, b, k * k * (3 - 2 * k))
      glow(p.x, p.y, 15, shine.color, Math.sin(k * Math.PI))
      glow(p.x, p.y, 5, '#ffffff', Math.sin(k * Math.PI))
    }
    for (const d of dots.values()) {
      const color = tint(d.id),
        alpha = dim.get(d.id) ?? 1,
        lost = project.unused.includes(d.id)
      glow(d.x, d.y, d.r * (strong(d.id) ? 3.9 : 2.8), color, (strong(d.id) ? 0.5 : 0.22) * alpha)
      g.globalAlpha = 1
      g.fillStyle = BACK
      g.beginPath()
      g.arc(d.x, d.y, d.r, 0, 7)
      g.fill()
      g.globalAlpha = alpha
      if (lost) {
        g.strokeStyle = color
        g.lineWidth = 1.8
        g.setLineDash([3.5, 3.5])
        g.stroke()
        g.setLineDash([])
      } else {
        const orb = g.createRadialGradient(
          d.x - d.r * 0.35,
          d.y - d.r * 0.4,
          d.r * 0.1,
          d.x,
          d.y,
          d.r,
        )
        orb.addColorStop(0, '#ffffff')
        orb.addColorStop(0.45, color)
        orb.addColorStop(1, color + 'b0')
        g.fillStyle = orb
        g.fill()
      }
      // A thin ring marks the files further up the line that a change would still reach.
      if (d.id === chosen || (touched.has(d.id) && color !== AMBER)) {
        g.strokeStyle = d.id === chosen ? WHITE : AMBER
        g.lineWidth = d.id === chosen ? 2 : 1.5
        g.globalAlpha = d.id === chosen ? 1 : 0.85
        g.beginPath()
        g.arc(d.x, d.y, d.r + 4.5, 0, 7)
        g.stroke()
      }
    }
    g.textAlign = 'center'
    g.textBaseline = 'top'
    g.lineJoin = 'round'
    for (const d of dots.values()) {
      const color = tint(d.id)
      g.font = font(strong(d.id))
      g.globalAlpha = Math.max(0.86, dim.get(d.id) ?? 1)
      g.lineWidth = 5
      g.strokeStyle = BACK
      g.strokeText(label(d.id), d.x, d.y + d.r + 8)
      g.fillStyle = color === GREY ? '#c3d0e6' : color
      g.fillText(label(d.id), d.x, d.y + d.r + 8)
    }
    g.globalAlpha = 1
  }
  const loop = (now: number) => {
    const speed =
      heat > 0.02 || held
        ? step([...dots.values()], links, { w, h }, Math.max(heat, 0.05), held)
        : 0
    heat *= held ? 1 : 0.976
    if (heat < 0.3 && speed < 0.03) heat = 0
    let fading = false
    for (const id of dots.keys()) {
      const to = strong(id) || view!.touched.has(id) ? 1 : 0.62,
        is = dim.get(id) ?? 1
      dim.set(id, Math.abs(to - is) < 0.01 ? to : is + (to - is) * 0.14)
      fading ||= to !== is
    }
    shines = shines.filter((x) => now - x.born < 900)
    draw(now)
    const busy = heat > 0.02 || held || fading || shines.length
    frame = busy && shown ? requestAnimationFrame(loop) : 0
  }
  const wake = () => {
    if (!shown || !view || !w) return
    if (!still()) return void (frame ||= requestAnimationFrame(loop))
    // Without motion the graph goes straight to where it would have settled.
    for (let i = 0; heat > 0.02 && i < 260; i++) {
      step([...dots.values()], links, { w, h }, heat, held)
      heat *= 0.982
    }
    heat = 0
    for (const id of dots.keys()) dim.set(id, strong(id) || view.touched.has(id) ? 1 : 0.62)
    draw(0)
  }
  const measure = () => {
    if (!view || !w) return
    const deep = depths(links, ENTRY),
      small = w < 460
    g.font = font(true)
    for (const id of Object.keys(links)) {
      const r = (small ? 6.5 : 9) + Math.sqrt(view.project.usedBy[id].length) * (small ? 2.4 : 4)
      const half = g.measureText(label(id)).width / 2
      const old = dots.get(id)
      if (old) Object.assign(old, { r, half, deep: deep(id) })
      else {
        // Files start in a tight band along the way the project reads, then spread out.
        const way = 0.3 + deep(id) * 0.4,
          off = ((dots.size * 0.382) % 1) * 0.36 + 0.32
        dots.set(id, {
          id,
          x: w * (w > h * 1.05 ? way : off),
          y: h * (w > h * 1.05 ? off : way),
          vx: 0,
          vy: 0,
          r,
          half,
          deep: deep(id),
        })
      }
    }
  }
  const size = () => {
    const nextW = canvas.clientWidth,
      nextH = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 2.5)
    if (!nextW || !nextH) return
    for (const d of dots.values()) {
      d.x *= nextW / w
      d.y *= nextH / h
    }
    w = nextW
    h = nextH
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    measure()
    heat = Math.max(heat, 0.6)
    if (shown && !still()) draw(performance.now())
    wake()
  }
  const point = (e: { clientX: number; clientY: number; pointerType?: string }) => {
    const box = canvas.getBoundingClientRect(),
      x = ((e.clientX - box.left) * w) / box.width,
      y = ((e.clientY - box.top) * h) / box.height
    let best: Dot | null = null,
      near = e.pointerType === 'mouse' ? 20 : 34
    for (const d of dots.values()) {
      const onLabel = Math.abs(x - d.x) < d.half + 4 && y > d.y && y < d.y + d.r + 26
      const far = onLabel ? 0 : Math.hypot(x - d.x, y - d.y) - d.r
      if (far < near) {
        near = far
        best = d
      }
    }
    return { x, y, best }
  }
  // A finger on a dot drags it. Anywhere else it scrolls the page.
  canvas.addEventListener(
    'touchstart',
    (e) => {
      if (point(e.touches[0]).best) e.preventDefault()
    },
    { passive: false },
  )
  let grab = { x: 0, y: 0 }
  canvas.addEventListener('pointerdown', (e) => {
    const { x, y, best } = point(e)
    if (!best || e.button) return
    held = best
    grab = { x: best.x - x, y: best.y - y }
    canvas.setPointerCapture(e.pointerId)
    choose(best.id)
    wake()
  })
  canvas.addEventListener('pointermove', (e) => {
    const { x, y, best } = point(e)
    if (held) {
      if (Math.hypot(x + grab.x - held.x, y + grab.y - held.y) < 1) return
      held.x = x + grab.x
      held.y = y + grab.y
      keep(held, { w, h })
      heat = Math.max(heat, 0.35)
      return wake()
    }
    if (best === over) return
    over = best
    canvas.style.cursor = best ? 'grab' : ''
    wake()
  })
  const drop = () => {
    // Little heat is left, so a dot stays about where it was put.
    if (held) heat = 0.08
    held = null
    wake()
  }
  canvas.addEventListener('pointerup', drop)
  canvas.addEventListener('pointercancel', drop)
  canvas.addEventListener('pointerleave', () => {
    over = null
    wake()
  })
  return {
    size,
    set(next: View) {
      const before = view
      view = next
      const same = before && JSON.stringify(links) === JSON.stringify(next.project.uses)
      if (!same) {
        const old = links
        links = next.project.uses
        measure()
        heat = Math.max(heat, before ? 0.5 : 1)
        // A line that was just added is shown by a light running along it.
        if (before)
          for (const [from, list] of Object.entries(links))
            for (const to of list)
              if (!old[from]?.includes(to))
                shines.push({ born: performance.now(), from, to, color: WHITE })
      }
      if (before && before.chosen !== next.chosen && !still()) {
        const born = performance.now(),
          { uses, usedBy } = next.project
        shines = [
          ...uses[next.chosen].map((to) => ({ born, from: next.chosen, to, color: MINT })),
          ...usedBy[next.chosen].map((from) => ({ born, from, to: next.chosen, color: AMBER })),
        ]
      }
      wake()
    },
    show(on: boolean) {
      shown = on
      if (on) return wake()
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

export default function Graph({
  project,
  chosen,
  touched,
  choose,
  shown,
  label,
}: View & { choose: (id: string) => void; shown: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    graph = useRef<ReturnType<typeof engine> | null>(null),
    pick = useRef(choose)
  useEffect(() => {
    pick.current = choose
  })
  useEffect(() => {
    const made = engine(canvas.current!, (id) => pick.current(id))
    graph.current = made
    const watch = new ResizeObserver(made.size)
    watch.observe(canvas.current!)
    return () => {
      watch.disconnect()
      made.show(false)
    }
  }, [])
  useEffect(() => graph.current!.set({ project, chosen, touched }), [project, chosen, touched])
  useEffect(() => graph.current!.show(shown), [shown])
  return <canvas ref={canvas} role="img" aria-label={label} />
}
