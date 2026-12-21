import type { Pose } from './robot'

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export const chapters = ['work', 'experience', 'skills', 'contact'] as const

// Crossfade in viewport coordinates. The last chapter can be shorter than the viewport.
export function sampleJourney(y: number, height: number, tops: number[], end: number) {
  const stops = tops.map((v, i) => (i === 3 ? Math.min(v - height * 0.12, end) : v - height * 0.12))
  const values = stops.map((stop, i) => {
    const span = Math.max(1, Math.min(height * (i === 0 ? 0.72 : 0.46), stop - (stops[i - 1] ?? 0)))
    return ease((y - stop + span) / span)
  })
  const index = values.reduce((n, x) => n + Number(x >= 0.5), 0)
  const start = stops[index - 1] ?? 0,
    next = stops[index] ?? end
  const local = clamp((y - start) / Math.max(1, next - start))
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
    frame = 0
  const update = () => {
    frame = 0
    const y = scrollY,
      vh = innerHeight,
      vw = document.documentElement.clientWidth
    const mobile = innerWidth <= 760
    const { values, index, local } = sampleJourney(y, vh, tops, end)
    const [d, a, b, c] = values
    pose.steps = values
    pose.local = local
    const side = Math.min(vw * 0.34, 535, vh * 0.75)
    const radius = mobile ? Math.min(124, vh * 0.16) : side
    const scale = 1 + d * (radius / Math.max(1, Math.min(w, h)) - 1)
    carrier.style.clipPath = 'inset(0 ' + Math.max(0, (w - h) / 2) * d + 'px)'
    const targetX = mobile
      ? vw - radius * 0.56
      : vw / 2 +
        Math.min(vw * 0.44, 715) * 0.71 +
        side * 0.051 * Math.sin(local * Math.PI) * (a - b - 0.5)
    const targetY = mobile
      ? Math.min(55, vh * 0.073)
      : vh * (0.47 + 0.11 * a - 0.14 * b + 0.07 * c + 0.055 * Math.sin(local * Math.PI))
    const x = homeX + (targetX - homeX) * d
    const sy = homeY - y
    const cy = sy + (targetY - sy) * d + (mobile ? 0 : vh * 0.12 * Math.sin(d * Math.PI))
    carrier.style.transform =
      'translate3d(' + (x - w / 2) + 'px,' + (cy - h / 2) + 'px,0) scale(' + scale + ')'
    carrier.dataset.chapter = chapters[index - 1] ?? 'home'
    intro.style.setProperty('--depart', String(d))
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
    update()
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update)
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
    pose.steps = [0, 0, 0, 0]
    pose.local = 0
  }
}
