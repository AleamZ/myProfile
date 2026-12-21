import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  ArrowUp,
  Check,
  Copy,
  Pause,
  Play,
  Rotate3D,
  Menu,
  X,
  Plus,
  MapPin,
  Globe2,
  Boxes,
  Box,
} from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { LANGS } from '../i18n/lang'
import SmewShowcase from './SmewShowcase'
import { PROJECTS } from '../data/projects'
import { EDUCATION, EXPERIENCE } from '../data/experience'
import { SKILLS } from '../data/skills'
import { trackJourney, chapters } from './journey'
import type { Pose } from './robot'
import '@fontsource-variable/manrope'
import './studio.css'

const email = 'datnguyentien.work@gmail.com'
const github = 'https://github.com/AleamZ'
const palette = ['#245aff', '#ed5323', '#7846df']
const copy = {
  en: [
    'Frontend Developer',
    'I build interactive interfaces with React, TypeScript and Three.js.',
    'View work',
    'Let’s talk',
    'Drag to rotate',
    'Selected work',
    'Copy email',
    'Copied',
    'Wave',
    'Skip to content',
    'Change color',
  ],
  vi: [
    'Lập trình viên Frontend',
    'Mình xây dựng giao diện tương tác với React, TypeScript và Three.js.',
    'Xem dự án',
    'Liên hệ',
    'Kéo để xoay',
    'Dự án nổi bật',
    'Sao chép email',
    'Đã chép',
    'Vẫy tay',
    'Đến nội dung',
    'Đổi màu',
  ],
  ko: [
    '프론트엔드 개발자',
    'React, TypeScript, Three.js로 인터랙티브한 웹을 만듭니다.',
    '프로젝트 보기',
    '연락하기',
    '드래그하여 회전',
    '주요 프로젝트',
    '이메일 복사',
    '복사됨',
    '손 흔들기',
    '본문으로',
    '색상 변경',
  ],
}

function Robot({ accent, paused }: { accent: string; paused: boolean }) {
  const { lang, t } = useLang()
  const [exploded, setExploded] = useState(false)
  const el = useRef<HTMLCanvasElement>(null)
  const pose = useRef<Pose>({
    steps: [0, 0, 0, 0],
    local: 0,
    yaw: 0,
    pitch: 0,
    color: accent,
    wave: 0,
    paused,
    dragging: false,
    exploded: false,
  })
  useEffect(() => {
    if (!paused && typeof ResizeObserver !== 'undefined') return trackJourney(el.current!, pose.current)
  }, [paused])
  const [fallback, setFallback] = useState(false)
  const start = useRef({ x: 0, y: 0, yaw: 0 })
  useEffect(() => {
    pose.current.color = accent
    pose.current.paused = paused
    pose.current.exploded = exploded
  }, [accent, paused, exploded])
  useEffect(() => {
    let disposed = false,
      release: (() => void) | undefined
    const canvas = el.current!,
      p = pose.current
    const fail = () => {
      if (!disposed) setFallback(true)
    }
    if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) fail()
    else
      import('./robot')
        .then(({ mountRobot }) => {
          if (!disposed) release = mountRobot(canvas, p, fail)
        })
        .catch(fail)
    const follow = (e: globalThis.PointerEvent) => {
      if (!p.dragging && !p.paused && e.pointerType === 'mouse') {
        const r = canvas.getBoundingClientRect()
        if (r.bottom < 0) return
        p.yaw =
          Math.round(p.yaw / ((Math.PI * 2) / 0.86)) * ((Math.PI * 2) / 0.86) +
          (e.clientX / innerWidth - 0.48) * 0.67
        p.pitch = (e.clientY / innerHeight - 0.5) * 1.18
      }
    }
    window.addEventListener('pointermove', follow)
    return () => {
      disposed = true
      release?.()
      window.removeEventListener('pointermove', follow)
    }
  }, [])
  function wave() {
    pose.current.wave++
    el.current?.parentElement?.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-4%)' }, { transform: 'translateY(0)' }],
      { duration: paused ? 0 : 460 },
    )
  }
  function drag(e: PointerEvent<HTMLButtonElement>) {
    const p = pose.current
    if (!p.dragging) return
    p.yaw = start.current.yaw + (e.clientX - start.current.x) * 0.016
    p.pitch = Math.max(-1, Math.min(1, (e.clientY - start.current.y) * 0.01))
    e.currentTarget.style.setProperty('--turn', p.yaw * 18 + 'deg')
  }
  const mode = exploded
    ? { en: 'Assemble', vi: 'Lắp lại', ko: '조립' }
    : { en: 'Exploded view', vi: 'Tách khối', ko: '분해 보기' }
  return (
    <>
      <div className="chapter-rail" aria-hidden="true">
        {chapters.map((id, i) => (
          <span key={id} className={id}>
            <small>0{i + 1} / 04</small>
            {t.sections[id]}
          </span>
        ))}
      </div>
      <div className="flight">
        <button
          className="model"
          aria-label={copy[lang][8] + ' / ' + copy[lang][4]}
          onPointerDown={(e) => {
            start.current = { x: e.clientX, y: e.clientY, yaw: pose.current.yaw }
            pose.current.dragging = true
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={drag}
          onLostPointerCapture={() => (pose.current.dragging = false)}
          onPointerUp={(e) => {
            pose.current.dragging = false
            if (Math.abs(e.clientX - start.current.x) < 6) wave()
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault()
              pose.current.yaw += e.key === 'ArrowRight' ? 0.5 : -0.5
              e.currentTarget.style.setProperty('--turn', pose.current.yaw * 18 + 'deg')
            }
          }}
          onClick={(e) => {
            if (e.detail === 0) wave()
          }}
        >
          <canvas ref={el} aria-hidden="true" />
          {fallback && (
            <img
              src="/bot.svg"
              alt=""
              style={{ filter: 'hue-rotate(' + [0, 148, 35][palette.indexOf(accent)] + 'deg)' }}
            />
          )}
        </button>
      </div>
      {!fallback && (
        <button className="exploded" aria-pressed={exploded} onClick={() => setExploded(!exploded)}>
          {exploded ? <Box size={16} /> : <Boxes size={16} />}
          {mode[lang]}
        </button>
      )}
    </>
  )
}

function Art({ id }: { id: string }) {
  return (
    <div className={'art ' + id} aria-hidden="true">
      {id === 'music-together' ? (
        <>
          <div className="vinyl" />
          <div className="sleeve">
            {Array.from({ length: 29 }, (_, i) => (
              <i
                key={i}
                style={{ height: 9 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.18)) * 70 + '%' }}
              />
            ))}
          </div>
        </>
      ) : id === 'genflow' ? (
        <svg viewBox="0 0 500 300">
          <g fill="none" stroke="#b9ffac" strokeWidth="1.5">
            {Array.from({ length: 17 }, (_, i) => (
              <ellipse
                key={i}
                cx="250"
                cy="150"
                rx="153"
                ry="58"
                transform={'rotate(' + i * 10.6 + ' 250 150)'}
              />
            ))}
          </g>
          <circle cx="250" cy="150" r="28" fill="#b9ffac" />
        </svg>
      ) : id === 'sales-management' ? (
        <div className="bars">
          {[0.35, 0.5, 0.45, 0.68, 0.58, 0.83, 1].map((h, i) => (
            <i key={i} style={{ height: h * 100 + '%' }} />
          ))}
        </div>
      ) : (
        <img loading="lazy" src="/streamcargo.png" alt="" />
      )}
    </div>
  )
}

export default function Studio() {
  const { lang, setLang, t } = useLang(),
    c = copy[lang]
  const [open, setOpen] = useState(false),
    [color, setColor] = useState(0)
  const [paused, pause] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [copied, mark] = useState(false)
  useEffect(() => {
    const scroll = () => {
      const y = window.scrollY
      document.documentElement.style.setProperty(
        '--progress',
        String(y / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
      )
    }
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('keydown', close)
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', close)
    }
  }, [])
  const sections = ['work', 'experience', 'skills'] as const
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      mark(true)
      setTimeout(() => mark(false), 1800)
    } catch {
      location.href = 'mailto:' + email
    }
  }
  return (
    <div
      id="top"
      className={paused ? 'still' : ''}
      style={{ '--accent': palette[color] } as CSSProperties}
    >
      <a className="skip" href="#main">
        {c[9]}
      </a>
      <div className="meter" />
      <section className="intro">
        <header className="wrap">
          <a href="#top" className="brand" aria-label="AleamZ">
            <svg viewBox="0 0 54 40" width="43" fill="currentColor">
              <path d="M0 36 19 4h11L11 36zm17 0L36 4h11L28 36zm17 0 6-10h14l-6 10z" />
            </svg>
            AleamZ
          </a>
          <nav className={open ? 'shown' : ''}>
            {sections.map((s) => (
              <a key={s} href={'#' + s} onClick={() => setOpen(false)}>
                {t.sections[s]}
              </a>
            ))}
          </nav>
          <div className="actions">
            <label>
              <Globe2 size={17} />
              {lang.toUpperCase()}
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as typeof lang)}
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <a className="pill dark" href="#contact" onClick={() => setOpen(false)}>
              {c[3]}
              <ArrowUpRight size={18} />
            </a>
            <button
              className="hamb"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </header>
        <main className="hero wrap" id="main">
          <div className="bio">
            <div className="status">
              <i />
              {t.aside.available}
            </div>
            <h1>
              Nguyen
              <br />
              Tien Dat<span>.</span>
            </h1>
            <h2>{c[0]}</h2>
            <p>{c[1]}</p>
            <div className="ctas">
              <a className="pill primary" href="#work">
                {c[2]}
                <ArrowDownRight size={20} />
              </a>
              <a className="round" href={github} aria-label="GitHub" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="22" fill="currentColor">
                  <path d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.58-.3-5.3-1.29-5.3-5.74 0-1.27.45-2.3 1.2-3.12-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.65 1.6.24 2.78.12 3.08a4.5 4.5 0 0 1 1.2 3.12c0 4.46-2.72 5.43-5.3 5.73.42.36.79 1.07.79 2.15v3.19c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7" />
                </svg>
              </a>
              <a
                className="round linkedin"
                href="https://www.linkedin.com/in/aleamz/"
                aria-label="LinkedIn"
                target="_blank"
                rel="noreferrer"
              >
                in
              </a>
            </div>
          </div>
          <div className="stage">
            <div className="orbit">
              <i />
              <i />
            </div>
            <div className="stars" aria-hidden="true">
              ✦
            </div>
            <div className="shade" />
            <Robot accent={palette[color]} paused={paused} />
            <div className="console">
              <Rotate3D size={18} />
              {c[4]}
              <b />
              {palette.map((v, i) => (
                <button
                  key={v}
                  aria-label={c[10] + ' ' + (i + 1)}
                  aria-pressed={color === i}
                  style={{ background: v }}
                  onClick={() => setColor(i)}
                />
              ))}
            </div>
          </div>
        </main>
        <div className="lower wrap">
          <span>
            <MapPin size={17} />
            {t.aside.city}, {{ vi: 'Việt Nam', en: 'Vietnam', ko: '베트남' }[lang]}
          </span>
          <a href="#work" aria-label={t.sections.work}>
            <ArrowDown size={22} />
          </a>
          <button aria-pressed={!paused} onClick={() => pause(!paused)}>
            {paused ? <Play size={15} /> : <Pause size={15} />} {t.footer.motion}{' '}
            {paused
              ? { vi: 'tắt', en: 'off', ko: '꺼짐' }[lang]
              : { vi: 'bật', en: 'on', ko: '켜짐' }[lang]}
          </button>
        </div>
      </section>
      <section id="work" className="wrap section">
        <h2>
          {c[5]}
          <span>.</span>
        </h2>
        <div className="gallery">
          <SmewShowcase paused={paused} />
          {PROJECTS.filter((p) => !['toast', 'amanotes'].includes(p.id)).map((p) => {
            const demo = p.id === 'genflow' ? 'https://gen-flow-analyzer.vercel.app' : p.demoUrl
            return (
              <article key={p.id}>
                <a
                  className="cover"
                  aria-label={p.name + ' ' + t.modal.live}
                  href={demo}
                  target="_blank"
                  rel="noreferrer"
                  onPointerMove={(e) => {
                    if (paused) return
                    const r = e.currentTarget.getBoundingClientRect()
                    e.currentTarget.style.transform =
                      'perspective(950px) rotateY(' +
                      ((e.clientX - r.left) / r.width - 0.5) * 9 +
                      'deg) rotateX(' +
                      (0.5 - (e.clientY - r.top) / r.height) * 9 +
                      'deg)'
                  }}
                  onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
                >
                  <Art id={p.id} />
                  <span>
                    <ArrowUpRight />
                  </span>
                </a>
                <h3>
                  {p.name}
                  <small>{p.year}</small>
                </h3>
                <p>{p.blurb[lang]}</p>
                <div className="tags">
                  {p.tech.slice(0, 4).map((k) => (
                    <span key={k}>{k}</span>
                  ))}
                </div>
                <div className="links">
                  <a href={demo} target="_blank" rel="noreferrer">
                    {t.modal.live} ↗
                  </a>
                  {p.repoUrl && (
                    <a href={p.repoUrl} target="_blank" rel="noreferrer">
                      GitHub ↗
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <section className="wrap section" id="experience">
        <h2>
          {t.sections.experience}
          <span>.</span>
        </h2>
        {EXPERIENCE.map((j, i) => (
          <details key={j.id} open={i === 0 || j.id==='smew-tech'}>
            <summary>
              <small>{j.period[lang]}</small>
              <strong>{j.company}</strong>
              <span>{j.role[lang]}</span>
              <Plus />
            </summary>
            <div className="jobs">
              {j.projects.map((p) => (
                <div key={p.name}>
                  <b>{p.name}</b>
                  <p>{p.summary[lang]}</p>
                </div>
              ))}
            </div>
          </details>
        ))}
        <p>{EDUCATION[lang]}</p>
      </section>
      <section className="wrap section" id="skills">
        <h2>
          {t.sections.skills}
          <span>.</span>
        </h2>
        {SKILLS.map((g) => (
          <div key={g.id} className="skill">
            <h3>{g.title[lang]}</h3>
            <div className="tags">
              {[...g.items, ...(g.id === 'frontend' ? ['Three.js', 'GSAP'] : [])].map((k) => (
                <span key={k}>{k}</span>
              ))}
            </div>
          </div>
        ))}
      </section>
      <footer id="contact">
        <div className="wrap section">
          <h2>
            {c[3]}
            <ArrowUpRight />
          </h2>
          <p>{t.contact.lead}</p>
          <div className="mail">
            <a href={'mailto:' + email}>{email}</a>
            <button aria-label={c[6]} title={c[6]} onClick={copyEmail}>
              {copied ? (
                <>
                  <Check />
                  {c[7]}
                </>
              ) : (
                <Copy />
              )}
            </button>
          </div>
          <div className="links">
            <a href={github}>GitHub</a>
            <a href="https://www.linkedin.com/in/aleamz/">LinkedIn</a>
            <a href="https://www.facebook.com/Aleam007/">Facebook</a>
            <a href="/classic">Classic</a>
            <a href="#top" aria-label={t.footer.backToTop}>
              <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
