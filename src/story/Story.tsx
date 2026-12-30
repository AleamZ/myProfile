import './story.css'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { words } from '../v5/catalog'
import { flightAt, LENS, pilot, pose, yearAt } from './flight'
import { guide, handover, underway } from './guide'
import { Pascal, Still, Viewer } from './Media'
import { rehearse } from './rehearse'
import { river } from './river'
import { stops, title } from './stops'

const years = stops.map((s) => s.year)
// Extra things floating at a stop besides its pictures: x, y, width and depth as in Shot.at.
const panel: [number, number, number, number] = [23, 25, 52, 170]
const cards: [number, number, number, number][] = [
  [-20, -22, 54, 0],
  [18, 4, 56, 110],
  [-7, 28, 54, 190],
]

/** The flight through the years on the main page. One screen of scrolling per stop. */
export default function Story({ paused }: { paused: boolean }) {
  const { lang } = useLang(),
    tr = words(lang)
  const root = useRef<HTMLDivElement>(null),
    year = useRef<HTMLSpanElement>(null),
    robot = useRef<HTMLCanvasElement>(null)
  const still = useRef(paused)
  const redraw = useRef(() => {})
  const [at, arrive] = useState(0),
    [near, approach] = useState(false),
    [shown, show] = useState(false),
    [open, view] = useState<{ stop: number; shot: number } | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  // Unpacking a photo takes longer than a frame. Do it one by one, ahead of the flight to it.
  useEffect(() => {
    if (!near) return
    let left = false
    const pictures = [...root.current!.querySelectorAll<HTMLImageElement>('.st-stop img')]
    ;(async () => {
      for (const picture of pictures) {
        if (left) return
        await picture.decode?.().catch(() => {})
      }
    })()
    return () => {
      left = true
    }
  }, [near])

  useLayoutEffect(() => {
    still.current = paused
    redraw.current()
  }, [paused, near])

  useEffect(() => {
    const el = root.current!
    const frame = el.querySelector<HTMLElement>('.st-view')!,
      space = el.querySelector<HTMLElement>('.st-space')!,
      items = [...el.querySelectorAll<HTMLElement>('.st-stop')],
      tints = [...el.querySelectorAll<HTMLElement>('.st-sky i')]
    const floats = items.map((item) =>
      [...item.querySelectorAll<HTMLElement>('[data-at]')].map((node) => ({
        node,
        at: node.dataset.at!.split(',').map(Number),
        x: 0,
        y: 0,
      })),
    )
    const berth = el.querySelector<HTMLElement>('.st-berth')!,
      filled = el.querySelector<HTMLElement>('.st-rail b')!
    const words = items.map((item) => item.querySelector<HTMLElement>('.st-copy')!)
    const water = river(
      el.querySelector('canvas')!,
      stops.map((s) => s.glow),
    )
    let box = { x: 0, y: 0, unit: 1 },
      tall = 1,
      wide = 1
    let raf = 0,
      visible = false,
      last = -1,
      before = 0,
      passed = 0,
      shownYear = years[0]
    const flight = pilot()
    guide.canvas = robot.current
    let mx = 0,
      my = 0,
      px = 0,
      py = 0
    const measure = () => {
      tall = frame.clientHeight
      wide = frame.clientWidth
      const w = space.clientWidth,
        h = space.clientHeight
      box = {
        x: space.offsetLeft + w / 2,
        y: space.offsetTop + h / 2,
        unit: Math.min(w / 100, h / 76),
      }
      for (const item of items) item.style.perspectiveOrigin = `${box.x}px ${box.y}px`
      for (const list of floats)
        for (const one of list) {
          const [x, y, width, depth = 0] = one.at
          one.node.style.width = width * box.unit + 'px'
          // Close pictures look larger. At rest none of them may leave the
          // screen or cover what stands below them.
          const near = LENS / (LENS - depth),
            half = (width * box.unit) / 2 + 10 / near
          const low = space.offsetTop + h - box.y
          one.y = Math.min(y * box.unit, low / near - one.node.offsetHeight / 2)
          one.x = Math.min(
            (wide - box.x) / near - half,
            Math.max(half - box.x / near, x * box.unit),
          )
        }
      water.size()
      guide.x = berth.offsetLeft + berth.offsetWidth / 2
      guide.y = berth.offsetTop + berth.offsetHeight / 2
      guide.tall = berth.offsetHeight
      guide.far = { x: box.x, y: box.y - h * 0.06 }
    }
    const paint = (time: number) => {
      raf = 0
      const quiet = still.current
      const edge = el.getBoundingClientRect(),
        want = flightAt(-edge.top / tall, stops.length)
      // After a pause, or a jump along the line of stops, there is nothing to follow.
      const fresh = time - before > 400 || Math.abs(want - (last < 0 ? want : last)) > 2.5
      const p = quiet
        ? flight.jump(Math.round(want))
        : fresh
          ? flight.jump(want)
          : flight.step(want, time, (time - before) / 1000)
      before = time
      guide.on = handover(edge.top, edge.bottom, tall)
      if (quiet) guide.on = Math.round(guide.on)
      guide.alone = edge.top <= 0 && edge.bottom >= tall
      guide.flight = underway(p)
      guide.way = p - Math.floor(p)
      if (Math.abs(p - passed) > 1e-4) guide.heading = p > passed ? 1 : -1
      passed = p
      px += ((quiet ? 0 : mx) - px) * 0.07
      py += ((quiet ? 0 : my) - py) * 0.07
      items.forEach((item, i) => {
        const away = p - i
        const seen = away > -1.2 && away < 0.42
        item.style.visibility = seen ? 'visible' : 'hidden'
        if (!seen) return
        for (const { node, at, x: side, y: height } of floats[i]) {
          const [x, , , depth = 0] = at
          const now = pose(away, side, depth)
          const sway = quiet ? 0 : Math.sin(time / 1700 + x + i * 2) * 5
          const drift = 0.35 + depth / 260
          // The next pictures are already painted, unseen, before the flight to them begins.
          node.style.opacity = String(Math.max(0.002, now.opacity))
          node.style.transform =
            `translate(-50%,-50%) translate3d(${box.x + now.x - px * 34 * drift}px,` +
            `${box.y + height + sway - py * 24 * drift}px,${now.z}px)` +
            ` rotateY(${(px * 7 - x * 0.09).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg)`
        }
        const text = Math.max(0, 1 - Math.abs(away) * 3.1)
        words[i].style.opacity = String(text)
        words[i].style.transform = `translateY(${-away * 90}px)`
      })
      tints.forEach((tint, i) => {
        tint.style.opacity = String(Math.max(0, 1 - Math.abs(p - i)))
      })
      const now = yearAt(p, years)
      // Writing the same text again would still lay the page out again.
      if (now !== shownYear) year.current!.textContent = String((shownYear = now))
      water.paint(p, box.x, box.y, quiet ? 0 : time / 1000)
      filled.style.transform = `scaleX(${p / (stops.length - 1)})`
      const here = Math.round(p)
      guide.stop = here
      guide.glow = stops[here].glow
      if (here !== last) arrive((last = here))
      if (visible && !quiet) raf = requestAnimationFrame(paint)
    }
    const ask = () => {
      if (!raf && visible) raf = requestAnimationFrame(paint)
    }
    redraw.current = ask
    const sight = new IntersectionObserver((entries) => {
      // On a busy page several reports arrive at once. The last one is the present.
      visible = entries[entries.length - 1].isIntersecting
      show(visible)
      if (visible) ask()
      else cancelAnimationFrame(raf)
      raf = visible ? raf : 0
      if (!visible) guide.on = 0
    })
    sight.observe(el)
    // Pictures are fetched a little before the visitor gets here.
    const ahead = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        approach(true)
        ahead.disconnect()
      },
      { rootMargin: '160% 0px' },
    )
    ahead.observe(el)
    const shape = new ResizeObserver(() => {
      measure()
      ask()
    })
    shape.observe(frame)
    shape.observe(space)
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mx = e.clientX / wide - 0.5
      my = e.clientY / tall - 0.5
    }
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    measure()
    const rehearsed = rehearse(frame)
    return () => {
      rehearsed()
      cancelAnimationFrame(raf)
      visible = false
      guide.on = 0
      guide.canvas = null
      sight.disconnect()
      ahead.disconnect()
      shape.disconnect()
      window.removeEventListener('scroll', ask)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  const goto = (i: number, jump = false) => {
    const el = root.current!
    const top = el.getBoundingClientRect().top + scrollY
    const tall = el.querySelector('.st-view')!.clientHeight
    window.scrollTo({ top: top + i * tall, behavior: jump || paused ? 'instant' : 'smooth' })
  }
  const float = (at: readonly (number | undefined)[], ratio?: number) => ({
    'data-at': at.join(','),
    style: ratio ? ({ aspectRatio: String(ratio) } as CSSProperties) : undefined,
  })
  return (
    <div
      id="story"
      ref={root}
      className="st"
      role="region"
      aria-labelledby="st-title"
      style={{ '--stops': stops.length } as CSSProperties}
    >
      <div className="st-view">
        <div className="st-sky" aria-hidden>
          {stops.map((s) => (
            <i key={s.id} style={{ '--tint': s.glow } as CSSProperties} />
          ))}
        </div>
        <canvas aria-hidden />
        <i className="st-dusk" aria-hidden />
        <div className="st-frame">
          <h2 id="st-title">{title[lang]}</h2>
          <div className="st-space" />
          <div className="st-berth" />
          <div
            className="st-year"
            style={{ '--glow': stops[at].glow } as CSSProperties}
            aria-hidden
          >
            <span ref={year}>{years[0]}</span>
          </div>
        </div>
        <ol>
          {stops.map((stop, i) => (
            <li
              key={stop.id}
              className="st-stop"
              data-now={i === at}
              style={
                {
                  zIndex: stops.length - i,
                  perspective: LENS,
                  '--glow': stop.glow,
                } as CSSProperties
              }
              onFocus={(e) => {
                // Tabbing on brings the next stop to the reader.
                if (i !== at && e.target.matches(':focus-visible')) goto(i, true)
              }}
            >
              <div className="st-copy">
                <p className="st-when">
                  <b>{stop.place[lang]}</b> {stop.date[lang]}
                </p>
                <h3>{stop.title[lang]}</h3>
                <p>{stop.text[lang]}</p>
                {stop.links && (
                  <div className="st-links">
                    {stop.links.map((link) => (
                      <a key={link.href} href={link.href}>
                        {link.text[lang]} <ArrowRight size={16} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {stop.shots.map((shot, k) => {
                const place = float(shot.at, shot.size[0] / shot.size[1])
                const picture = near && (
                  <Still
                    shot={shot}
                    sizes="(max-width: 760px) 82vw, 46vw"
                    playing={shown && i === at && !paused && !open}
                  />
                )
                return shot.href ? (
                  <a key={shot.src} className="st-shot" href={shot.href} {...place}>
                    {picture}
                  </a>
                ) : (
                  <button
                    key={shot.src}
                    className="st-shot"
                    {...place}
                    onClick={(e) => {
                      opener.current = e.currentTarget
                      view({ stop: i, shot: k })
                    }}
                  >
                    {picture}
                  </button>
                )
              })}
              {stop.id === 'pascal' && (
                <div className="st-panel" {...float(panel)}>
                  <Pascal />
                </div>
              )}
              {stop.cards?.map((card, k) => (
                <a key={card.name.en} className="st-card" href={card.href} {...float(cards[k])}>
                  <b>{card.name[lang]}</b>
                  <span>{card.text[lang]}</span>
                </a>
              ))}
            </li>
          ))}
        </ol>
        <nav
          className="st-rail"
          style={{ '--glow': stops[at].glow } as CSSProperties}
          aria-label={tr('Các mốc', 'Stops', '주요 시점')}
        >
          <i aria-hidden>
            <b />
          </i>
          {stops.map((stop, i) => (
            <button
              key={stop.id}
              aria-current={i === at ? 'step' : undefined}
              aria-label={`${stop.date[lang]}, ${stop.title[lang]}`}
              onClick={() => goto(i)}
            >
              <span>{stop.short[lang]}</span>
            </button>
          ))}
        </nav>
      </div>
      <canvas ref={robot} className="st-guide" hidden aria-hidden />
      {open && (
        <Viewer
          shots={stops[open.stop].shots}
          index={open.shot}
          go={(shot) => view({ ...open, shot })}
          close={() => {
            view(null)
            opener.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </div>
  )
}
