import Education from '../v3/Education'
import Atlas from '../v3/Atlas'
import AgentWorkflow from '../v3/AgentWorkflow'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Pause,
  Play,
  Copy,
  Check,
  Plus,
  Menu,
  X,
  Rotate3d,
} from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { LANGS } from '../i18n/lang'
import { isWebsite, chapters, works, mail, cv, words } from './catalog'
import { Workspace, Console } from './Workspace'
import Skills from './Skills'
import Study from './Study'
import { Command, Download, SlidersHorizontal } from 'lucide-react'
import { EXPERIENCE } from '../data/experience'
import { motion } from './motion'
import '@fontsource-variable/manrope'
import 'lenis/dist/lenis.css'
import '../v3/style.css'
import './cinema.css'

import './universe.css'
const text = {
  vi: [
    'Khám phá dự án',
    'Cuộn để khám phá',
    'Dự án khác',
    'Sao chép email',
    'Đã sao chép',
    'Kéo để xoay',
    'Chọn công nghệ để xem gần',
    'Gửi email',
    'Chào robot',
    'Bản cũ',
  ],
  en: [
    'Explore work',
    'Scroll to explore',
    'More work',
    'Copy email',
    'Copied',
    'Drag to rotate',
    'Select a tool for a closer look',
    'Email me',
    'Say hi',
    'Previous version',
  ],
  ko: [
    '프로젝트 보기',
    '스크롤하여 탐색',
    '다른 프로젝트',
    '이메일 복사',
    '복사됨',
    '드래그하여 회전',
    '기술을 선택해 확대하세요',
    '메일 보내기',
    '인사하기',
    '이전 버전',
  ],
}
export default function Experience() {
  const { lang, setLang, t } = useLang(),
    c = text[lang]
  const [paused, pause] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [menu, toggle] = useState(false),
    [copied, copy] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [transmitting, activateAI] = useState(false)
  const [active, setActive] = useState(0)
  const [job, setJob] = useState('')
  const tr = words(lang)
  const [quality, qualityTo] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('universe-quality') ?? '-1')
      return [-1, 0, 1, 2].includes(saved) ? saved : -1
    } catch {
      return -1
    }
  })
  const [rgb, lights] = useState(0)
  const [consoleOpen, setConsole] = useState(false)
  const [picker, showPicker] = useState(false)
  const [hover, hoverName] = useState(false)
  const findStudy = () => works.findIndex((p) => location.hash === '#case/' + p.id)
  const [study, setStudy] = useState(findStudy)
  const busy = consoleOpen || study >= 0
  const settings = useRef({ still: paused, quality, rgb, hover, busy })
  useEffect(() => {
    settings.current = { still: paused, quality, rgb, hover, busy }
  }, [paused, quality, rgb, hover, busy])
  useEffect(() => motion(canvas.current!, settings, setActive, activateAI), [])
  useEffect(() => {
    const hash = () => {
      setStudy(findStudy())
      setConsole(false)
      showPicker(false)
      toggle(false)
    }
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        showPicker(false)
        toggle(false)
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !busy) {
        e.preventDefault()
        showPicker((v) => !v)
      }
    }
    window.addEventListener('hashchange', hash)
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('keydown', keys)
    }
  }, [busy])
  const jumpNames = [
    tr('Trang đầu', 'Home', '홈'),
    'Workspace',
    ...works.map((p) => p.name),
    ...EXPERIENCE.map((j) => j.company),
    tr('Học vấn', 'Education', '학력'),
    'Skills Universe',
    'AI Workflow',
    t.sections.contact,
    tr('Hành trình', 'Journey', '여정'),
  ]
  const nav = ['workspace', 'work', 'experience', 'education', 'skills', 'contact'] as const
  const group =
    active === 0
      ? ''
      : active === 1
        ? 'workspace'
        : active <= works.length + 1
          ? 'work'
          : active < chapters.indexOf('education')
            ? 'experience'
            : chapters[active] === 'education'
              ? 'education'
              : active < chapters.indexOf('contact')
                ? 'skills'
                : 'contact'
  const link = (k: (typeof nav)[number]) => (
    <a
      key={k}
      className={k === 'contact' ? 'contactLink' : ''}
      href={'#' + k}
      aria-current={group === k ? 'location' : undefined}
      onClick={() => toggle(false)}
    >
      {k === 'workspace'
        ? 'Workspace'
        : k === 'education'
          ? { vi: 'Học vấn', en: 'Education', ko: '학력' }[lang]
          : t.sections[k]}
      {k === 'contact' && <ArrowUpRight size={17} />}
    </a>
  )
  return (
    <div data-version="5" className={paused ? 'still' : ''} data-dialog={busy} data-zoom={job}>
      <canvas aria-hidden ref={canvas} />
      <div className="fallback" />
      <header>
        <a className="brand" href="#home">
          <img src="/aleamz.png" width="44" height="44" alt="" />
          AleamZ
        </a>
        <nav className={menu ? 'open' : ''}>{nav.map(link)}</nav>
        <div className="tools">
          <button
            className="navigator"
            aria-expanded={picker}
            aria-label={tr('Điều hướng và đồ họa', 'Navigation and graphics', '탐색 및 그래픽')}
            title="Ctrl + K"
            onClick={() => {
              showPicker(!picker)
              toggle(false)
            }}
          >
            <Command size={18} />
          </button>
          <button
            title={t.footer.motion}
            aria-label={t.footer.motion}
            aria-pressed={!paused}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(LANGS.find((l) => l.code === e.target.value)!.code)}
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          {link('contact')}
          <button
            className="hamb"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => {
              toggle(!menu)
              showPicker(false)
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {picker && (
        <aside className="jump-list" data-lenis-prevent>
          <label>
            <SlidersHorizontal size={17} />
            {tr('Đồ họa', 'Graphics', '그래픽')}
            <select
              value={quality}
              onChange={(e) => {
                qualityTo(Number(e.target.value))
                try {
                  localStorage.setItem('universe-quality', e.target.value)
                } catch {
                  /* session only */
                }
              }}
            >
              {['Auto', 'Low', 'Medium', 'High'].map((label, i) => (
                <option key={label} value={i - 1}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {chapters.map((id, i) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={i === active ? 'location' : undefined}
              onClick={() => showPicker(false)}
            >
              <span>{String(i + 1).padStart(2, '0')}</span>
              {jumpNames[i]}
            </a>
          ))}
        </aside>
      )}
      {consoleOpen && <Console close={() => setConsole(false)} />}
      {study >= 0 && (
        <Study
          index={study}
          close={() => {
            history.replaceState(null, '', '#' + chapters[active])
            setStudy(-1)
          }}
        />
      )}
      <main>
        <section id="home">
          <div className="copy">
            <div className="available">
              <i />
              {t.status.available}
              <span className="edition">The Developer Universe</span>
            </div>
            <h1
              onPointerEnter={() => hoverName(true)}
              onPointerLeave={() => hoverName(false)}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.setProperty(
                  '--light',
                  ((e.clientX - r.left) / r.width) * 100 + '%',
                )
              }}
            >
              {['Nguyen', 'Tien Dat'].map((name, i) => (
                <span key={name}>
                  <b>
                    {name}
                    {i === 1 && <em>.</em>}
                  </b>
                </span>
              ))}
            </h1>
            <p className="role">Creative Frontend Developer</p>
            <div className="actions">
              <a className="cta" href="#work">
                {c[0]}
                <ArrowDown size={19} />
              </a>
              <a href={cv} download>
                <Download size={17} />
                {tr('Tải CV', 'Download CV', '이력서')}
              </a>
              <a href="https://github.com/AleamZ">
                GitHub <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <button className="drag" aria-label={c[8]}>
            <span>
              <Rotate3d size={19} />
              {c[5]}
            </span>
          </button>
        </section>
        <Workspace open={() => setConsole(true)} rgb={() => lights((n) => n + 1)} />
        {works.map((p, i) => (
          <section key={p.id} id={p.id} className="project">
            {i === 0 && <span className="anchor" id="work" />}
            <div className="copy">
              <div className="kicker">
                {t.sections.work} <i /> 0{i + 1} / 0{works.length}
              </div>
              <h2>{p.name}</h2>
              <p>{p.blurb[lang]}</p>
              <div className="tags">
                {p.tags.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
              <div className="actions">
                <a className="cta" href={'#case/' + p.id}>
                  Case study <ArrowUpRight />
                </a>
                <a
                  className="launch"
                  href={p.href}
                  target={isWebsite(p.id) ? '_blank' : undefined}
                  rel={isWebsite(p.id) ? 'noopener noreferrer' : undefined}
                >
                  {isWebsite(p.id)
                    ? tr('Truy cập website', 'Visit website', '웹사이트 방문')
                    : i < 3
                      ? c[0]
                      : t.modal.live}
                  <ArrowUpRight />
                </a>
                {p.repoUrl && <a href={p.repoUrl}>GitHub ↗</a>}
              </div>
            </div>
          </section>
        ))}
        {EXPERIENCE.map((j, i) => (
          <section key={j.id} id={i ? j.id : 'experience'} className="career">
            <div className="copy">
              <div className="kicker">
                {t.sections.experience}
                <i />
                {j.period[lang]}
              </div>
              <h2>{j.company}</h2>
              <p>
                {j.role[lang]} · {j.team?.[lang]}
              </p>
              <div className="job-track">
                {EXPERIENCE.map((entry, n) => (
                  <a
                    key={entry.id}
                    href={'#' + chapters[n + works.length + 2]}
                    aria-current={n === i ? 'step' : undefined}
                  >
                    {entry.period[lang].slice(0, 7)}
                  </a>
                ))}
              </div>
              <button
                className="details"
                aria-expanded={job === j.id}
                onClick={() => setJob(job === j.id ? '' : j.id)}
              >
                {t.sections.work} · {j.projects.length}
                <Plus />
              </button>
              {job === j.id && (
                <div className="jobs">
                  {j.projects.map((p) => (
                    <article key={p.name}>
                      <strong>{p.name}</strong>
                      <p>{p.summary[lang]}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
        <Education />
        <Skills />
        <AgentWorkflow paused={paused || busy} active={transmitting} />
        <section id="contact">
          <div className="copy">
            <div className="kicker">
              Ho Chi Minh City <i /> UTC+7
            </div>
            <h2>
              {t.sections.contact}
              <em>.</em>
            </h2>
            <p>{t.contact.lead}</p>
            <div className="mail">
              <a href={'mailto:' + mail}>{mail}</a>
              <button
                title={copied ? c[4] : c[3]}
                aria-label={copied ? c[4] : c[3]}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(mail)
                    copy(true)
                    setTimeout(() => copy(false), 2300)
                  } catch {
                    window.prompt(c[3], mail)
                  }
                }}
              >
                {copied ? <Check /> : <Copy />}
              </button>
            </div>
            <div className="actions">
              <a className="cta" href={'mailto:' + mail}>
                {c[7]}
                <ArrowUpRight />
              </a>
              <a href="https://www.linkedin.com/in/aleamz/">LinkedIn ↗</a>
              <a href="https://www.facebook.com/Aleam007/">Facebook ↗</a>
            </div>
          </div>
        </section>
        <Atlas paused={paused || busy} visible={active >= chapters.indexOf('contact')} />
      </main>
      <footer>
        <a
          data-explore={active < chapters.length - 1 ? '' : undefined}
          href={'#' + (chapters[active + 1] ?? 'home')}
        >
          {active === chapters.length - 1 ? <ArrowUp /> : <ArrowDown />}
          {active === chapters.length - 1 ? t.footer.backToTop : c[1]}
        </a>
        <div className="meter">
          <i />
        </div>
        <button onClick={() => showPicker((v) => !v)}>
          {String(active + 1).padStart(2, '0')} / {chapters.length}
        </button>
        <a
          href={
            '/v4/#' +
            (active === 1 ? 'home' : isWebsite(chapters[active]) ? 'work' : chapters[active])
          }
          title={c[9]}
        >
          V4 ↗
        </a>
      </footer>
      <aside className="flight-game" hidden>
        <div className="flight-score">
          <span>
            {tr('Điểm', 'Score', '점수')} <b data-score="">00</b>
          </span>
          <span>
            Combo <b data-streak="">00</b>
          </span>
          <span>
            {tr('Kỷ lục', 'Best', '최고')} <b data-record="">00</b>
          </span>
        </div>
        <div className="flight-status">
          <span className="flight-help">
            {tr(
              'Né vòng đỏ · Cuộn để tiếp tục',
              'Dodge red rings · Scroll to continue',
              '빨간 고리를 피하세요 · 스크롤하여 계속',
            )}
          </span>
          <strong className="flight-hit">
            {tr('Va chạm · Mất combo', 'Hit · Combo lost', '충돌 · 콤보 종료')}
          </strong>
          <strong className="flight-safe">{tr('Né thành công', 'Dodged', '회피 성공')}</strong>
        </div>
        <div className="flight-pad" aria-hidden="true">
          <i />
        </div>
      </aside>
      <div className="cursor" />
      <div className="wipe" />
    </div>
  )
}
