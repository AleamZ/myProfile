import { exploreScroll } from './explore'
import { flightChapter, passage } from './passage'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp, ease, sceneProgress } from '../v3/journey'
import { fold } from '../story/flight'

gsap.registerPlugin(ScrollTrigger)
export type Settings = {
  still: boolean
  quality: number
  rgb: number
  hover: boolean
  busy: boolean
}
export type Signal = {
  sales: number
  guilink: number
  workspace: number
  quality: number
  rgb: number
  hover: boolean
  busy: boolean
  progress: number
  bases: number[]
  activity: number
  project: boolean
  board: HTMLElement
  planet: HTMLElement
  step: number
  education: number
  arrival: number
  depth: number
  x: number
  y: number
  piloting: boolean
  spin: number
  wave: number
  launch: number
  zoom: boolean
  focus: number
  look: number
  offset: number
  still: boolean
  angle: number
  tiles: HTMLElement[]
  // Clicks outside any control. The world decides whether one landed on the robot.
  tap: number
  // Written by the world: the pointer is over the robot.
  near: boolean
}
export function motion(
  canvas: HTMLCanvasElement,
  settings: { current: Settings },
  active: (i: number) => void,
  activateAI: (on: boolean) => void,
  onReady?: () => void,
) {
  let still = settings.current.still
  const root = document.documentElement,
    qs = (s: string) => document.querySelector<HTMLElement>(s)!
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'))
  // The journey is a page of its own between two chapters. The 3D stage does not know about it:
  // it sees a page with the journey folded away. Only the version 6 page has one.
  const story = document.getElementById('story')
  const storyAt = story
    ? sections.findIndex((s) => story.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)
    : -1
  const cut = { from: 0, size: 0 }
  const unfold = (top: number, i: number) => top + (i >= storyAt ? cut.size : 0)
  const skillsAt = sections.findIndex((s) => s.id === 'skills')
  // Written directly: an inherited custom property would restyle the whole page on every frame.
  const meter = document.querySelector<HTMLElement>('.meter i'),
    veiled = document.querySelectorAll<HTMLElement>('.career, header, footer')
  const drag = qs('.drag'),
    orbit = qs('.orbit'),
    buttons = Array.from(orbit.querySelectorAll('button'))
  const cursor = qs('.cursor'),
    wipe = qs('.wipe')
  const signal: Signal = {
    sales: 0,
    guilink: 0,
    workspace: 0,
    quality: settings.current.quality,
    rgb: 0,
    hover: false,
    busy: false,
    progress: 0,
    bases: [],
    activity: 0,
    project: false,
    board: qs('.flow-board'),
    planet: qs('.atlas-stage'),
    step: 0,
    education: 0,
    arrival: 0,
    depth: 0,
    x: 0,
    y: 0,
    piloting: false,
    spin: 0,
    wave: 0,
    launch: 0,
    zoom: false,
    focus: -1,
    look: -1,
    offset: 0,
    still,
    angle: 0,
    tiles: buttons,
    tap: 0,
    near: false,
  }
  const abort = new AbortController(),
    opt = { signal: abort.signal }
  qs('.edu-track').addEventListener(
    'click',
    () => {
      signal.wave++
    },
    opt,
  )
  for (const name of ['keydown', 'pointerdown', 'pointermove', 'scroll']) {
    window.addEventListener(
      name,
      () => {
        signal.activity++
      },
      opt,
    )
  }
  for (const project of document.querySelectorAll('.project .copy')) {
    for (const event of ['pointerenter', 'focusin'])
      project.addEventListener(
        event,
        () => {
          signal.project = true
        },
        opt,
      )
    for (const event of ['pointerleave', 'focusout'])
      project.addEventListener(
        event,
        () => {
          signal.project = false
        },
        opt,
      )
  }
  for (const node of document.querySelectorAll('[data-greet]')) {
    const greet = () => {
      if (!still) signal.wave++
    }
    node.addEventListener('pointerenter', greet, opt)
    node.addEventListener('focus', greet, opt)
  }
  const lenis = new Lenis({
    lerp: 0.095,
    anchors: false,
    allowNestedScroll: true,
    smoothWheel: !still,
  })
  lenis?.on('scroll', ScrollTrigger.update)
  const reveal = (first = false) =>
    gsap.context(() => {
      if (still) return
      if (first && scrollY < 20)
        gsap.from('h1 b', {
          yPercent: 110,
          stagger: 0.13,
          duration: 1.1,
          ease: 'power4.out',
          delay: 0.12,
        })
      sections.forEach((s, i) => {
        const el = s.querySelector('.copy')
        if (!el) return
        if (i)
          // Lines rise one after another; the heading unmasks from its baseline.
          gsap
            .timeline({
              scrollTrigger: { trigger: s, start: 'top 90%', end: 'top 22%', scrub: 0.35 },
            })
            .fromTo(
              [...el.children],
              { opacity: 0, y: (n) => 54 + n * 16 },
              { opacity: 1, y: 0, ease: 'power3.out', duration: 1, stagger: 0.13 },
            )
            .fromTo(
              el.querySelector('h2'),
              { clipPath: 'inset(-10% -5% 100% -5%)' },
              { clipPath: 'inset(-10% -5% -20% -5%)', ease: 'power2.out', duration: 0.9 },
              0.13,
            )
        if (i < sections.length - 1)
          gsap.fromTo(
            el,
            { opacity: 1, translateY: 0 },
            {
              opacity: 0,
              translateY: -46,
              ease: 'power1.in',
              immediateRender: false,
              scrollTrigger: { trigger: s, start: 'bottom 58%', end: 'bottom 14%', scrub: true },
            },
          )
      })
    })
  let ctx = reveal(true)
  let start = 0,
    origin = 0,
    fling = 0,
    released = 0,
    grabbed = 0,
    down = false,
    moved = false,
    mouse = false
  drag.addEventListener(
    'pointerdown',
    (e) => {
      start = e.clientX
      origin = signal.spin
      fling = 0
      down = true
      moved = false
      drag.setPointerCapture(e.pointerId)
    },
    opt,
  )
  drag.addEventListener(
    'lostpointercapture',
    () => {
      down = false
      released = performance.now()
      // Holding still before letting go means no throw.
      if (released - grabbed > 80) fling = 0
    },
    opt,
  )
  window.addEventListener(
    'click',
    (e) => {
      const node = e.target as Element
      const onDrag = !!node.closest('.drag')
      // Keyboard activation has no position: the robot simply waves.
      if (onDrag && e.detail === 0) signal.wave++
      if (still || e.detail === 0 || (onDrag && moved)) return
      if (!onDrag && node.closest('a,button,select,input,label,summary,dialog,aside,header,footer'))
        return
      signal.x = e.clientX / innerWidth - 0.5
      signal.y = e.clientY / height - 0.5
      signal.tap++
    },
    opt,
  )
  window.addEventListener(
    'pointermove',
    (e) => {
      if (down) {
        const spin = origin + (e.clientX - start) * 0.014
        fling += ((spin - signal.spin) * 60 - fling) * 0.35
        signal.spin = spin
        grabbed = performance.now()
        moved ||= Math.abs(e.clientX - start) > 3
      }
      mouse = e.pointerType === 'mouse'
      signal.piloting = mouse && !still && !settings.current.busy
      signal.x = e.clientX / innerWidth - 0.5
      signal.y = e.clientY / height - 0.5
      if (still || e.pointerType !== 'mouse') return
      const hot = (e.target as Element).closest('button,a,select,summary')
      cursor.classList.toggle('hot', !!hot)
      cursor.style.opacity = '1'
      cursor.style.transform =
        'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0) translate(-50%,-50%)'
    },
    opt,
  )
  const releasePilot = () => {
    signal.piloting = false
    signal.x = signal.y = 0
    cursor.style.opacity = '0'
  }

  const pad = qs('.flight-pad')
  const steer = (e: PointerEvent) => {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const r = pad.getBoundingClientRect()
    signal.piloting = true
    signal.x = clamp((e.clientX - r.left) / r.width) - 0.5
    signal.y = clamp((e.clientY - r.top) / r.height) - 0.5
    pad.style.setProperty('--dx', signal.x * 75 + '%')
    pad.style.setProperty('--dy', signal.y * 75 + '%')
    e.stopPropagation()
  }
  pad.addEventListener(
    'pointerdown',
    (e) => {
      pad.setPointerCapture(e.pointerId)
      steer(e)
    },
    opt,
  )
  pad.addEventListener('pointermove', steer, opt)
  pad.addEventListener(
    'lostpointercapture',
    () => {
      pad.style.removeProperty('--dx')
      pad.style.removeProperty('--dy')
      releasePilot()
    },
    opt,
  )
  document.addEventListener('pointerleave', releasePilot, opt)
  window.addEventListener('blur', releasePilot, opt)
  window.addEventListener('pointercancel', releasePilot, opt)
  document.querySelectorAll<HTMLElement>('.cta,.contactLink').forEach((a) => {
    a.addEventListener(
      'pointermove',
      (e) => {
        if (still) return
        const r = a.getBoundingClientRect()
        gsap.to(a, {
          x: (e.clientX - r.left - r.width / 2) * 0.19,
          y: (e.clientY - r.top - r.height / 2) * 0.28,
          overwrite: true,
          duration: 0.3,
        })
      },
      opt,
    )
    a.addEventListener(
      'pointerleave',
      () => gsap.to(a, { x: 0, y: 0, overwrite: true, duration: 0.5, ease: 'elastic.out(1,.5)' }),
      opt,
    )
  })
  const reset = () => {
    gsap.set(wipe, { yPercent: 101, y: 0 })
    wipe.style.pointerEvents = 'none'
  }
  window.addEventListener('pageshow', reset, opt)
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element).closest('a')
      if (
        !a ||
        a.target === '_blank' ||
        e.defaultPrevented ||
        still ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      if (a.getAttribute('href')?.startsWith('#')) {
        const dest = document.getElementById(a.hash.slice(1))
        if (dest) {
          e.preventDefault()
          if (a.hasAttribute('data-skip')) {
            history.replaceState(null, '', a.hash)
            lenis.scrollTo(dest, { immediate: true, force: true })
            dest.focus({ preventScroll: true })
            return
          }
          const explore = a.hasAttribute('data-explore')
          if (explore && lenis.isScrolling === 'smooth' && lenis.userData.exploring) return
          history.replaceState(null, '', a.hash)
          const options = explore
            ? exploreScroll(dest.getBoundingClientRect().top, innerHeight)
            : {}
          lenis.scrollTo(dest, { force: true, ...options })
        }
      } else if (a.protocol === 'mailto:') {
        e.preventDefault()
        signal.launch++
        window.setTimeout(() => (location.href = a.href), 850)
      } else if (a.classList.contains('launch')) {
        e.preventDefault()
        wipe.style.pointerEvents = 'all'
        gsap.fromTo(
          wipe,
          { yPercent: 101, y: 0 },
          {
            yPercent: 0,
            duration: 0.52,
            ease: 'power3.inOut',
            onComplete: () => location.assign(a.href),
          },
        )
      }
    },
    opt,
  )
  let transmitting = false,
    pointing = false
  let phase = 0,
    previous = 0
  let tops: number[] = [],
    last = -1,
    told = -1,
    width = 0,
    height = 0,
    ow = 0,
    oh = 0
  let ends: number[] = []
  let full = 0,
    veil = 0
  let previousY = scrollY
  // The canvas is as tall as the screen without the address bar of a phone. innerHeight changes
  // whenever that bar slides, which would make everything tied to the page jump.
  const tall = () => canvas.clientHeight || innerHeight
  function measure(now = false) {
    cut.from = story?.offsetTop ?? 0
    cut.size = story?.offsetHeight ?? 0
    tops = sections.map((el, i) => el.offsetTop - unfold(0, i))
    ends = sections.map((el, i) => tops[i] + el.offsetHeight)
    width = root.clientWidth
    height = tall()
    full = document.body.scrollHeight
    ow = orbit.offsetWidth
    oh = orbit.offsetHeight
    lenis?.resize()
    // A forced refresh passes through scroll position zero and stops a finger scroll dead. The
    // safe one waits until the page is at rest.
    ScrollTrigger.refresh(!now)
  }
  const observer = new ResizeObserver(() => measure())
  sections.forEach((s) => observer.observe(s))
  window.addEventListener(
    'resize',
    () => {
      if (width !== root.clientWidth || height !== tall()) measure()
    },
    opt,
  )
  measure(true)
  // The page is still empty when the browser restores the position itself. The chapter and the
  // offset inside it also survive a change of layout, and win over a chapter link used earlier.
  const memory = 'v6-scroll'
  let restored = false
  try {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    const [index, offset] = (sessionStorage.getItem(memory) ?? '').split(':').map(Number)
    const back = /reload|back/.test(visit?.type ?? '') && !location.hash.startsWith('#case/')
    if (back && scrollY < 2 && index in tops && offset >= 0) {
      const end = index === storyAt - 1 ? cut.from + cut.size : unfold(ends[index], index)
      const top = Math.min(unfold(tops[index], index) + offset, end)
      window.scrollTo({ top, behavior: 'instant' })
      restored = true
    }
    sessionStorage.removeItem(memory)
  } catch {
    /* storage is optional */
  }
  if (!restored && location.hash && scrollY < 2)
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  window.addEventListener(
    'pagehide',
    () => {
      try {
        const index = Math.max(0, tops.filter((top, i) => unfold(top, i) <= scrollY).length - 1)
        const offset = scrollY - unfold(tops[index], index)
        sessionStorage.setItem(memory, index + ':' + Math.round(offset))
      } catch {
        /* storage is optional */
      }
    },
    opt,
  )
  let release: (() => void) | undefined,
    disposed = false
  root.classList.remove('no-gl')
  const fail = () => {
    onReady?.()
    // The flights take up no room without WebGL. Losing it later must not move the reader.
    const offset = last < 0 ? 0 : previousY - unfold(tops[last], last)
    root.classList.add('no-gl')
    measure(true)
    if (last >= 0)
      lenis.scrollTo(unfold(tops[last], last) + offset, { immediate: true, force: true })
  }
  // Creating the context can take a second. Download the scene meanwhile.
  const stage = import('../v6/stage/world')
  stage.catch(() => {})
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) fail()
  else
    stage
      .then(({ world }) => {
        if (!disposed) {
          release = world(canvas, signal, fail, onReady)
          // An open case study intentionally suspends the renderer.
          if (settings.current.busy) onReady?.()
        }
      })
      .catch((err) => {
        console.error(err)
        fail()
      })
  if (location.hash.startsWith('#case/'))
    document.getElementById(location.hash.slice(6))?.scrollIntoView({ behavior: 'instant' })
  const focus = buttons.map(() => 0)
  function tick(time: number) {
    const prefs = settings.current
    if (still !== prefs.still) {
      const index = Math.max(0, last)
      const offset = previousY - unfold(tops[index], index)
      const inFlight = signal.step > 6 && signal.step < 8 && !Number.isInteger(signal.step)
      still = prefs.still
      measure(true)
      const top = unfold(tops[index], index)
      lenis.scrollTo(top + (inFlight ? 0 : offset), { immediate: true, force: true })
      lenis.options.smoothWheel = !still
      if (still) {
        ctx.revert()
        cursor.style.opacity = '0'
      } else ctx = reveal()
    }
    Object.assign(signal, prefs)
    if (prefs.busy && signal.bases.length) {
      cursor.style.opacity = '0'
      return
    }
    lenis.raf(time * 1000)
    const h = height,
      page = scrollY,
      y = fold(page, h, cut)
    previousY = page
    const raw = flightChapter(y, h, tops, ends)
    // GenFlow, GuiLink and Sales share one flight anchor to preserve the career tunnel timeline.
    const cargoShift = clamp(raw - 6)
    const salesShift = clamp(raw - 7)
    // So do VPPOS and T-VAN HILO: the same product, continued at a new company.
    const jobShift = clamp(raw - 9)
    const progress = Math.max(0, raw - 1 - cargoShift - salesShift - jobShift)
    signal.sales = still ? Number(Math.round(raw) === 8) : clamp(1 - Math.abs(raw - 8))
    signal.guilink = still ? Number(Math.round(raw) === 7) : clamp(1 - Math.abs(raw - 7))
    signal.workspace = still ? Number(Math.round(raw) === 1) : clamp(1 - Math.abs(raw - 1))
    const scene = sceneProgress(progress)
    signal.step = scene.step
    signal.education = still ? Math.round(scene.education) : scene.education
    signal.arrival = progress > 8 && progress < 9 ? Math.sin((progress - 8) * Math.PI) ** 2 : 0
    signal.progress = still ? Math.round(progress) : progress
    signal.bases = ends.map((end, n) => {
      if (width > 760) return n === 0 ? -0.12 : 0

      return Math.max(
        -3.4,
        Math.min(2.9, 8 * (0.5 - (end - y) / h + (n === skillsAt ? 0.24 : 0.25))),
      )
    })
    const homeY = signal.bases.shift()!
    const [cargoY, salesY] = signal.bases.splice(6, 2)
    signal.bases[5] += (cargoY - signal.bases[5]) * cargoShift + (salesY - cargoY) * salesShift
    const [jobY] = signal.bases.splice(7, 1)
    signal.bases[6] += (jobY - signal.bases[6]) * jobShift
    if (raw < 1) signal.bases[0] = homeY + (signal.bases[0] - homeY) * raw
    if (still) signal.step = Math.round(signal.step)
    const dive = root.classList.contains('no-gl') ? 0 : passage(signal.step)
    if (dive !== veil) {
      veil = dive
      for (const el of veiled) el.style.setProperty('--flight', String(dive))
    }
    root.classList.toggle('in-transit', dive > 0.94)
    const i = Math.round(raw)
    const inRange = Math.abs(progress - 11) < 0.21
    if (inRange !== transmitting) {
      transmitting = inRange
      activateAI(inRange)
    }
    const current = sections[i]
    const next = tops[i + 1] ?? full - cut.size
    signal.depth = clamp((y + h / 2 - tops[i]) / (next - tops[i]))
    signal.offset = width <= 760 ? (next - y) / h - (i === skillsAt ? 0.24 : 0.25) : 0.5
    signal.zoom = !!current.querySelector('.details[aria-expanded=true]')
    last = i
    // The journey counts as a chapter of its own for the header and the footer.
    const middle = page + h / 2 - cut.from
    const telling = middle > 0 && middle < cut.size
    const chapter = telling ? storyAt : cut.size && i >= storyAt ? i + 1 : i
    if (told !== chapter) active((told = chapter))
    if (meter) meter.style.transform = 'scaleX(' + clamp(page / Math.max(1, full - h)) + ')'
    const elapsed = Math.min(0.05, time - previous)
    previous = time
    if (!down) {
      // A released robot keeps turning, then comes back to face the visitor.
      if (still) fling = 0
      signal.spin += fling * elapsed
      fling *= Math.exp(-elapsed * 2.2)
      const since = performance.now() - released - 1200
      if (since > 0) {
        const front = Math.round(signal.spin / (Math.PI * 2)) * Math.PI * 2
        const rate = 2.4 * ease(since / 1400)
        signal.spin += (front - signal.spin) * (still ? 0 : 1 - Math.exp(-elapsed * rate))
        if (Math.abs(front - signal.spin) < 0.0005) signal.spin = front
      }
    }
    // Only a mouse has a cursor to change, and the class restyles the whole page.
    if (pointing !== (signal.near && mouse && !still)) {
      pointing = !pointing
      root.classList.toggle('near-robot', pointing)
    }
    if (Math.abs(signal.step - 9) < 1 || time === 0) {
      signal.focus = buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true')
      signal.look = buttons.findIndex((b) => b.matches(':hover,:focus-visible'))
      if (!still && signal.look < 0) phase += elapsed * 0.085
      signal.angle = phase
      buttons.forEach((btn, k) => {
        const reveal = still ? 1 : ease((1 - Math.abs(signal.step - 9) - 0.35 - k * 0.018) / 0.4)
        btn.style.visibility = reveal > 0.02 ? 'visible' : 'hidden'
        const a = ((k - 1) * 2 * Math.PI) / (buttons.length - 1) + phase
        focus[k] += ((signal.focus === k ? 1 : 0) - focus[k]) * (still ? 1 : 0.12)
        const x = k === 0 ? 0 : Math.cos(a) * ow * 0.407 * reveal
        const dy = k === 0 ? 0 : Math.sin(a) * oh * 0.407 * reveal
        btn.style.transform =
          'translate(-50%,-50%) translate3d(' +
          x +
          'px,' +
          dy +
          'px,0) scale(' +
          (1 + 0.1 * focus[k]) * reveal +
          ')'
      })
    }
  }
  tick(0)
  gsap.ticker.add(tick)
  return () => {
    for (const el of veiled) el.style.removeProperty('--flight')
    root.classList.remove('in-transit', 'near-robot')
    disposed = true
    abort.abort()
    observer.disconnect()
    gsap.ticker.remove(tick)
    release?.()
    ctx.revert()
    lenis?.destroy()
    cursor.style.opacity = '0'
    gsap.killTweensOf('.cta,.contactLink,.wipe')
    reset()
  }
}
