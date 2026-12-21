import type { Pose } from './robot'

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export const chapters = ['work', 'experience', 'skills', 'contact'] as const

// Crossfade in viewport coordinates. The last chapter can be shorter than the viewport.
export function sampleJourney(y: number, height: number, tops: number[], end: number, desktop = false) {
  const stops = tops.map((top, i) => {
    const stop = top - height * (desktop ? 0.24 : 0.12)
    return i === 3 ? Math.min(stop, end) : stop
  })
  const values = stops.map((stop, i) => {
    const duration = desktop ? 0.54 : i === 0 ? 0.72 : 0.46
    const span = Math.max(1, Math.min(height * duration, stop - (stops[i - 1] ?? 0)))
    return ease((y - stop + span) / span)
  })
  const index = values.reduce((n, x) => n + Number(x >= 0.5), 0)
  const start = stops[index - 1] ?? 0,
    next = stops[index] ?? end
  // Finish the movement before switching chapters. Both endpoints have zero velocity.
  const finish = index < stops.length ? Math.max(start, next - height * 0.23) : next
  const local = ease((y - start) / Math.max(1, finish - start))
  // Each transition crosses the gutter between the two content columns.
  const [work, experience, skills, contact] = values
  const left = work - experience + skills - contact
  const crossing = ease(Math.min(left, 1 - left) / 0.24)
  return { values, index, local, left, crossing }
}

export function trackJourney(canvas: HTMLCanvasElement, pose: Pose) {
  const stage = canvas.closest<HTMLElement>('.stage')!
  const carrier = canvas.closest<HTMLElement>('.flight')!
  const intro = canvas.closest<HTMLElement>('.intro')!
  const sections = chapters.map((id) => document.getElementById(id)!)
  const rail = document.querySelector<HTMLElement>('.chapter-rail')!
  let w = 0,
    h = 0,
    homeX = 0,
    homeY = 0,
    tops: number[] = [],
    end = 0,
    frame = 0,
    position = scrollY,
    previous = 0
  const update = (now: number) => {
    frame = 0
    const dt = Math.max(0, now - previous)
    previous = now
    const delta = scrollY - position
    if (Math.abs(delta) < 0.35 || Math.abs(delta) > innerHeight) position = scrollY
    else {
      position += delta * (1 - Math.exp(-dt / 80))
      frame = requestAnimationFrame(update)
    }
    const y = position,
      vh = innerHeight,
      vw = document.documentElement.clientWidth
    const mobile = innerWidth <= 760
    const { values, index, local, left, crossing } = sampleJourney(y, vh, tops, end, !mobile)
    const [d, a, b, c] = values
    pose.steps = values
    pose.local = local
    const side = Math.min(vw * 0.32, 510, vh * 0.69)
    const radius = mobile ? Math.min(124, vh * 0.16) : side
    const drift = Math.sin(local * Math.PI)
    const offset = mobile ? vw / 2 - radius * 0.56 : Math.min(vw * 0.44, 715) * 0.67 + side * 0.035 * drift
    const targetX = vw / 2 + offset * (1 - 2 * left)
    const targetY = mobile
      ? Math.min(54, vh * 0.07)
      : vh * (0.48 + 0.045 * a - 0.055 * b + 0.015 * c + 0.036 * drift)
    const startY = mobile ? Math.max(targetY, homeY - y) : Math.max(homeY - y, Math.min(homeY, vh * 0.5))
    const depart = mobile ? d : ease(y / Math.max(1, tops[0] - vh * 0.64))
    // Match the actual section edge while crossing, even during rapid reverse scroll.
    const transition = values.findIndex(value => value > 0 && value < 1)
    const bridge = mobile || transition < 0 ? 0 : crossing
    const edge = transition < 0 ? targetY : tops[transition] - scrollY
    const lane = Math.min(vh * 0.83, Math.max(vh * 0.18, edge + (transition === 0 ? 32 : 0)))
    const baseY = startY + (targetY - startY) * d
    const cy = baseY + (lane - baseY) * bridge
    const x = d < 1 ? homeX + (vw / 2 - offset - homeX) * d : targetX
    const size = Math.max(1, Math.min(w, h))
    const flightSize = Math.min(radius, Math.max(100, Math.min(205, vw * 0.13)))
    const scale = (1 - depart) + (radius + (flightSize - radius) * bridge) * depart / size
    carrier.style.clipPath = 'inset(0 ' + Math.max(0, (w - h) / 2) * depart + 'px)'
    carrier.style.pointerEvents = crossing > 0 && !pose.dragging ? 'none' : ''
    carrier.style.setProperty('--halo', String(d - a + c))
    carrier.style.setProperty('--diameter', Math.min(w, h) + 'px')
    carrier.style.transform =
      'translate3d(' + (x - w / 2) + 'px,' + (cy - h / 2) + 'px,0) scale(' + scale + ')'
    carrier.dataset.chapter = chapters[index - 1] ?? 'home'
    intro.style.setProperty('--depart', String(depart))
    const fade = mobile ? ease(d / 0.45) : ease(scrollY / Math.min(125, vh * 0.18))
    intro.style.setProperty('--controls', String(1 - fade))
    intro.toggleAttribute('data-away', fade === 1)
    rail.style.setProperty('--rail', String(ease((d - 0.74) / 0.26)))
    rail.style.setProperty('--label', String(1 - crossing))
    rail.dataset.chapter = chapters[index - 1] ?? 'home'
  }
  const measure = () => {
    const r = stage.getBoundingClientRect()
    w = r.width
    h = r.height * (innerWidth <= 760 ? 0.94 : 0.95)
    homeX = r.left + w / 2
    homeY = r.top + scrollY + h / 2
    carrier.style.width = w + 'px'
    carrier.style.height = h + 'px'
    tops = sections.map((el) => el.getBoundingClientRect().top + scrollY)
    end = document.documentElement.scrollHeight - innerHeight
    cancelAnimationFrame(frame)
    position = scrollY
    update(performance.now())
  }
  const schedule = () => {
    if (!frame) {
      previous = performance.now()
      frame = requestAnimationFrame(update)
    }
  }
  const observer = new ResizeObserver(measure)
  for (const el of [intro, stage, ...sections]) observer.observe(el)
  measure()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', measure)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', measure)
    delete carrier.dataset.chapter
    carrier.removeAttribute('style')
    intro.style.removeProperty('--depart')
    intro.style.removeProperty('--controls')
    intro.removeAttribute('data-away')
    pose.steps = [0, 0, 0, 0]
    pose.local = 0
  }
}
