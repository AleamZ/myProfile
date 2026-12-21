import type { Pose } from './robot'

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export const chapters = ['work', 'experience', 'skills', 'contact'] as const

// Crossfade in viewport coordinates. The last chapter can be shorter than the viewport.
export function sampleJourney(y: number, height: number, tops: number[], end: number, desktop = false) {
  const stops = tops.map((v, i) => (i === 3 ? Math.min(v - height * 0.12, end) : v - height * 0.12))
  const values = stops.map((stop, i) => {
    if (desktop && i === 0) return ease(y / Math.max(1, stop))
    const span = Math.max(1, Math.min(height * (i === 0 ? 0.72 : 0.46), stop - (stops[i - 1] ?? 0)))
    return ease((y - stop + span) / span)
  })
  const index = values.reduce((n, x) => n + Number(x >= 0.5), 0)
  const start = stops[index - 1] ?? 0,
    next = stops[index] ?? end
  // Finish the movement before switching chapters. Both endpoints have zero velocity.
  const finish = index < stops.length ? Math.max(start, next - height * 0.23) : next
  const local = ease((y - start) / Math.max(1, finish - start))
  return { values, index, local }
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
    const { values, index, local } = sampleJourney(y, vh, tops, end, !mobile)
    const [d, a, b, c] = values
    pose.steps = values
    pose.local = local
    const side = Math.min(vw * 0.32, 510, vh * 0.69)
    const radius = mobile ? Math.min(124, vh * 0.16) : side
    const scale = 1 + d * (radius / Math.max(1, Math.min(w, h)) - 1)
    carrier.style.clipPath = 'inset(0 ' + Math.max(0, (w - h) / 2) * d + 'px)'
    const drift = Math.sin(local * Math.PI)
    const targetX = mobile
      ? vw - radius * 0.56
      : vw / 2 + Math.min(vw * 0.44, 715) * 0.67 + side * 0.035 * drift
    const targetY = mobile
      ? Math.min(54, vh * 0.07)
      : vh * (0.48 + 0.045 * a - 0.055 * b + 0.015 * c + 0.036 * drift)
    // Let the mobile hero scroll into view. On desktop hold the face in frame.
    const startY = mobile ? Math.max(targetY, homeY - y) : Math.max(homeY - y, Math.min(homeY, vh * 0.5))
    const bank = Math.sin(d * Math.PI)
    const x = homeX + (targetX - homeX) * d + (mobile ? 0 : side * 0.04 * bank)
    const cy = startY + (targetY - startY) * d
    carrier.style.setProperty('--halo', String(d - a + c))
    carrier.style.setProperty('--diameter', Math.min(w, h) + 'px')
    carrier.style.transform =
      'translate3d(' + (x - w / 2) + 'px,' + (cy - h / 2) + 'px,0) scale(' + scale + ')'
    carrier.dataset.chapter = chapters[index - 1] ?? 'home'
    intro.style.setProperty('--depart', String(d))
    const fade = mobile ? ease(d / 0.45) : ease(scrollY / Math.min(125, vh * 0.18))
    intro.style.setProperty('--controls', String(1 - fade))
    intro.toggleAttribute('data-away', fade === 1)
    rail.style.setProperty('--rail', String(ease((d - 0.74) / 0.26)))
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
