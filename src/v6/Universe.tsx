import './styles'
import Education from '../v3/Education'
import Atlas from '../v3/Atlas'
import AgentWorkflow from './Simulation'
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
import { Workspace, Console } from '../v5/Workspace'
import Skills from './Skills'
import Story from '../story/Story'
import { lazy, Suspense } from 'react'
const Product = lazy(() => import('./Product'))
const Study = lazy(() => import('./Study'))
import { Command, Download, SlidersHorizontal } from 'lucide-react'
import { EXPERIENCE } from '../data/experience'
import { motion } from '../v5/motion'
import 'lenis/dist/lenis.css'
import { jobProject, modeLink } from './catalog'
import LookSelect from './LookSelect'

import { BriefcaseBusiness } from 'lucide-react'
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
  ],
}
export default function Universe({ ready }: { ready: () => void }) {
  const { lang, setLang, t } = useLang(),
    c = text[lang]
  const [paused, pause] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [menu, toggle] = useState(false),
    [copied, copy] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [transmitting, activateAI] = useState(false)
  const [active, setActive] = useState(() =>
    Math.max(0, chapters.indexOf(location.hash.replace(/^#(case\/)?/, ''))),
  )
  const [preview, setPreview] = useState(-1)
  const trigger = useRef<HTMLButtonElement | null>(null)
  function closePreview() {
    setPreview(-1)
    const el = trigger.current
    if (el) requestAnimationFrame(() => el.focus({ preventScroll: true }))
  }
  const consoleOpener = useRef<Element | null>(null)
  function openConsole() {
    consoleOpener.current = document.activeElement
    setConsole(true)
  }
  function closeConsole() {
    setConsole(false)
    const el = consoleOpener.current
    if (el instanceof HTMLElement) requestAnimationFrame(() => el.focus({ preventScroll: true }))
  }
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
  useEffect(() => motion(canvas.current!, settings, setActive, activateAI, ready), [ready])
  useEffect(() => {
    const hash = () => {
      setPreview(-1)
      setStudy(findStudy())
      setConsole(false)
      showPicker(false)
      toggle(false)
    }
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.in-scene')) closePreview()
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
  useEffect(() => {
    // Leaving a chapter closes its demo; arriving at the demo's own chapter keeps it open.
    setPreview((open) => (open >= 0 && chapters[active] === works[open].id ? open : -1))
  }, [active])
  useEffect(() => {
    if (preview < 0) return
    // The demo panel is positioned inside its chapter. Bring the chapter to its resting
    // position, or the panel's top and close button can sit under the fixed header.
    const section = document.getElementById(works[preview].id)
    if (section && Math.abs(section.getBoundingClientRect().top) > 8)
      section.scrollIntoView({
        behavior: settings.current.still ? 'instant' : 'smooth',
        block: 'start',
      })
  }, [preview])
  const jump = useRef<HTMLElement>(null)
  const pickerButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!picker) return
    // Keyboard users land on the current chapter, and get the trigger back when it closes.
    const list = jump.current
    const opener = pickerButton.current
    list?.querySelector<HTMLElement>('a[aria-current]')?.focus()
    return () => {
      const el = document.activeElement
      if (!el || el === document.body || list?.contains(el)) opener?.focus()
    }
  }, [picker])
  const jumpNames = [
    tr('Trang đầu', 'Home', '홈'),
    'Workspace',
    ...works.map((p) => p.name),
    tr('Hành trình của tôi', 'My journey', '나의 여정'),
    ...EXPERIENCE.map((j) => j.company),
    tr('Học vấn', 'Education', '학력'),
    'Skills Universe',
    'AI Workflow',
    t.sections.contact,
    tr('Bản đồ', 'Map', '지도'),
  ]
  const nav = [
    'workspace',
    'work',
    'story',
    'experience',
    'education',
    'skills',
    'contact',
  ] as const
  const group =
    active === 0
      ? ''
      : active === 1
        ? 'workspace'
        : active < chapters.indexOf('story')
          ? 'work'
          : chapters[active] === 'story'
            ? 'story'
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
          : k === 'story'
            ? tr('Hành trình', 'Journey', '여정')
            : t.sections[k]}
      {k === 'contact' && <ArrowUpRight size={17} />}
    </a>
  )
  return (
    <div data-version="6" className={paused ? 'still' : ''} data-dialog={busy} data-zoom={job}>
      <a
        className="skip-link"
        href={'#' + chapters[active]}
        onClick={(e) => {
          // Moves focus past the header into the chapter on screen, without scrolling away.
          e.preventDefault()
          const section = document.getElementById(chapters[active])
          if (!section) return
          section.tabIndex = -1
          section.focus({ preventScroll: true })
        }}
      >
        {tr('Bỏ qua tới nội dung', 'Skip to content', '본문으로 건너뛰기')}
      </a>
      <canvas aria-hidden ref={canvas} />
      <div className="fallback" />
      <header>
        <a className="brand" aria-label="AleamZ" href="#home">
          <img src="/aleamz.png" width="44" height="44" alt="" />
          AleamZ
        </a>
        <nav className={menu ? 'open' : ''}>{nav.map(link)}</nav>
        <div className="tools">
          <a
            className="brief-switch"
            href={modeLink(true)}
            aria-label={tr('Chế độ tuyển dụng', 'Recruiter mode', '채용 담당자 모드')}
          >
            <BriefcaseBusiness size={17} />
            <span>{tr('Tuyển dụng', 'Recruiter', '채용')}</span>
          </a>
          <button
            ref={pickerButton}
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
          <LookSelect now="universe" chapter={chapters[active]} />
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
        <aside
          ref={jump}
          className="jump-list"
          aria-label={tr('Điều hướng và đồ họa', 'Navigation and graphics', '탐색 및 그래픽')}
          data-lenis-prevent
        >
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
              {[
                tr('Tự động', 'Auto', '자동'),
                tr('Thấp', 'Low', '낮음'),
                tr('Vừa', 'Medium', '중간'),
                tr('Cao', 'High', '높음'),
              ].map((label, i) => (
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
      {consoleOpen && <Console close={closeConsole} />}
      {study >= 0 && (
        <Suspense fallback={<div role="status">…</div>}>
          <Study
            index={study}
            close={() => {
              history.replaceState(null, '', '#' + chapters[active])
              setStudy(-1)
            }}
          />
        </Suspense>
      )}
      <main>
        <section id="home">
          <div className="copy">
            <div className="available">
              <i />
              {t.status.available}
              <span className="edition">The Engineering Universe</span>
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
                  {/* Keeps the two lines apart in the heading's text ("Nguyen Tien Dat."). */}
                  {i === 0 && ' '}
                </span>
              ))}
            </h1>
            <p className="role">Creative Frontend Developer</p>
            <p className="mission">
              {tr('Tôi xây dựng ', 'I build ', '')}
              <a data-greet href="#guilink">
                {tr('ứng dụng web', 'production web apps', '웹 앱')}
              </a>
              {tr(', ', ', ', ', ')}
              <a data-greet href="#ai-workflow">
                {tr('quy trình tự động', 'automation workflows', '자동화 워크플로')}
              </a>
              {tr(' và ', ' and ', ' 및 ')}
              <a data-greet href="#hamlet">
                {tr('trải nghiệm 3D tương tác', 'interactive 3D experiences', '인터랙티브 3D 경험')}
              </a>
              {tr('.', '.', '을 만듭니다.')}
            </p>
            <div className="facts">
              <a href="#work">
                {works.length} {tr('dự án', 'projects', '프로젝트')}
              </a>
              <a href="#experience">
                {EXPERIENCE.length} {tr('công ty', 'companies', '기업')}
              </a>
              <a href="#story">
                {tr('Hành trình từ 2017', 'Journey since 2017', '2017년부터의 여정')}
              </a>
              <span>Ho Chi Minh City</span>
            </div>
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
        <Workspace open={openConsole} rgb={() => lights((n) => n + 1)} />
        {works.map((p, i) => (
          <section key={p.id} id={p.id} className="project" data-preview={i === preview}>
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
                <button
                  className="cta"
                  aria-expanded={preview === i}
                  onClick={(e) => {
                    trigger.current = e.currentTarget
                    setPreview(preview === i ? -1 : i)
                  }}
                >
                  {preview === i
                    ? tr('Xem 3D', 'Back to 3D', '3D 보기')
                    : tr('Thử ngay', 'Try it', '체험하기')}{' '}
                  <Rotate3d size={17} />
                </button>
                <a href={'#case/' + p.id}>
                  {tr('Case study', 'Case study', '사례 연구')} <ArrowUpRight />
                </a>
                {p.href && (
                  <a
                    className="launch"
                    href={p.href}
                    target={isWebsite(p.id) || p.href.startsWith('https:') ? '_blank' : undefined}
                    rel={
                      isWebsite(p.id) || p.href.startsWith('https:')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                  >
                    {isWebsite(p.id)
                      ? tr('Truy cập website', 'Visit website', '웹사이트 방문')
                      : i < 3
                        ? c[0]
                        : t.modal.live}
                    <ArrowUpRight />
                  </a>
                )}
                {p.repoUrl && <a href={p.repoUrl}>GitHub ↗</a>}
              </div>
            </div>
            {preview === i && (
              <div className="in-scene" role="region" aria-label={p.name} data-lenis-prevent>
                <button
                  className="close-lab"
                  aria-label={tr('Đóng', 'Close', '닫기')}
                  autoFocus
                  onClick={closePreview}
                >
                  <X size={18} />
                </button>
                <Suspense fallback={<div role="status">…</div>}>
                  <Product index={i} />
                </Suspense>
              </div>
            )}
          </section>
        ))}
        <Story paused={paused} />
        {EXPERIENCE.map((j, i) => (
          <section key={j.id} id={i ? j.id : 'experience'} className="career" tabIndex={-1}>
            <div className="copy">
              <div className="kicker">
                {t.sections.experience}
                <i />
                {j.period[lang]}
              </div>
              <h2>{j.company}</h2>
              <p>{[j.role[lang], j.team?.[lang]].filter(Boolean).join(' · ')}</p>
              {/* The first two share one stop, so there is no flight to skip between them. */}
              {i > 0 && i < EXPERIENCE.length - 1 && (
                <a data-skip className="skip-to-next" href={'#' + EXPERIENCE[i + 1].id}>
                  {tr('Đến thẳng', 'Skip flight to', '바로 이동')} {EXPERIENCE[i + 1].company} ↓
                </a>
              )}
              <div className="job-track">
                {EXPERIENCE.map((entry, n) => (
                  <a
                    key={entry.id}
                    href={'#' + (n ? entry.id : 'experience')}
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
                      {jobProject(p.name) ? (
                        <a className="job-study" href={'#case/' + jobProject(p.name)!.id}>
                          {jobProject(p.name)!.name}
                          {p.name === 'StreamCargo' ? ' · StreamCargo' : ''} ↗
                        </a>
                      ) : (
                        <strong>{p.name}</strong>
                      )}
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
        <a href={modeLink(true)}>{tr('Hồ sơ nhanh', 'Quick profile', '간단 프로필')} ↗</a>
      </footer>
      <a className="skip-flight" data-skip href="#education">
        {tr('Bỏ qua đường hầm', 'Skip tunnels', '터널 건너뛰기')} ↓
      </a>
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
