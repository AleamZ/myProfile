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
import { PROJECTS } from '../data/projects'
import { SMEW } from '../data/smew'
import { EXPERIENCE } from '../data/experience'
import { SKILLS } from '../data/skills'
import { motion } from './motion'
import { tech } from '../v3/journey'
import '@fontsource-variable/manrope'
import 'lenis/dist/lenis.css'
import '../v3/style.css'
import './cinema.css'

const mail = 'datnguyentien.work@gmail.com'
const works = [
  ...SMEW.map((p) => ({
    ...p,
    href: '/projects/' + p.id + '/' + (p.id === 'testops' ? '' : 'index.html') + '?from=v4',
    repoUrl: '',
  })),
  ...PROJECTS.filter((p) => ['music-together', 'genflow'].includes(p.id)).map((p) => ({
    ...p,
    tags: p.tech.slice(0, 4),
    href: p.id === 'genflow' ? 'https://gen-flow-analyzer.vercel.app' : p.demoUrl!,
  })),
]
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
    [copied, copy] = useState(false),
    [selected, select] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const [transmitting, activateAI] = useState(false)
  const [active, setActive] = useState(0)
  const [job, setJob] = useState('')
  const [expanded] = useState(
    () => matchMedia('(min-width: 761px), (min-width: 380px) and (min-height: 830px)').matches,
  )
  useEffect(() => motion(canvas.current!, paused, setActive, activateAI), [paused])
  const nav = ['work', 'experience', 'education', 'skills', 'contact'] as const
  const group =
    active === 0
      ? ''
      : active <= 5
        ? 'work'
        : active <= 8
          ? 'experience'
          : active === 9
            ? 'education'
            : active <= 11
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
      {k === 'education' ? { vi: 'Học vấn', en: 'Education', ko: '학력' }[lang] : t.sections[k]}
      {k === 'contact' && <ArrowUpRight size={17} />}
    </a>
  )
  return (
    <div
      data-version="4"
      className={paused ? 'still' : ''}
      data-selected={selected}
      data-zoom={job}
    >
      <canvas aria-hidden ref={canvas} />
      <div className="fallback" />
      <header>
        <a className="brand" href="#home">
          <svg width="37" height="34" viewBox="0 0 40 34" fill="currentColor">
            <path d="M0 31 17 3h8L8 31zm13 0 14-23 4 7-10 16zm12 0 8-13 7 13z" />
          </svg>
          AleamZ
        </a>
        <nav className={menu ? 'open' : ''}>{nav.map(link)}</nav>
        <div className="tools">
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
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section id="home">
          <div className="copy">
            <div className="available">
              <i />
              {t.status.available}
            </div>
            <h1>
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
        {works.map((p, i) => (
          <section key={p.id} id={p.id} className="project">
            {i === 0 && <span className="anchor" id="work" />}
            <div className="copy">
              <div className="kicker">
                {t.sections.work} <i /> 0{i + 1} / 05
              </div>
              <h2>{p.name}</h2>
              <p>{p.blurb[lang]}</p>
              <div className="tags">
                {p.tags.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
              <div className="actions">
                <a className="cta launch" href={p.href}>
                  {i < 3 ? c[0] : t.modal.live}
                  <ArrowUpRight />
                </a>
                {p.repoUrl && <a href={p.repoUrl}>GitHub ↗</a>}
              </div>
              {i === 4 && (
                <div className="more">
                  {c[2]}
                  {PROJECTS.filter((p) => ['sales-management', 'streamcargo'].includes(p.id)).map(
                    (p) => (
                      <a key={p.id} href={p.demoUrl}>
                        {p.name} ↗
                      </a>
                    ),
                  )}
                </div>
              )}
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
              <p>{j.role[lang]}</p>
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
        <section id="skills">
          <div className="copy">
            <h2>{t.sections.skills}</h2>
            <p>{selected || c[6]}</p>
            <div className="skills">
              {SKILLS.map((g, i) =>
                g.id === 'ai-assisted' ? (
                  <a className="flow-link" href="#ai-workflow" key={g.id}>
                    AI Workflow <ArrowDown size={18} />
                  </a>
                ) : (
                  <details key={g.id} open={expanded && !i && location.hash !== '#ai-workflow'}>
                    <summary>
                      {g.title[lang]}
                      <Plus size={19} />
                    </summary>
                    {[...g.items, ...(!i ? ['Three.js', 'Unity', 'GSAP'] : [])].join('   ·   ')}
                  </details>
                ),
              )}
            </div>
          </div>
          <div className="orbit">
            {tech.map((name) => (
              <button
                key={name}
                aria-pressed={name === selected}
                onClick={() => select(name === selected ? '' : name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>
        <AgentWorkflow paused={paused} active={transmitting} />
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
        <Atlas paused={paused} visible={active >= 12} />
      </main>
      <footer>
        <a
          href={
            active === 13
              ? '#home'
              : '#' +
                [
                  'testops',
                  'hamlet',
                  'hoka',
                  'music-together',
                  'genflow',
                  'experience',
                  EXPERIENCE[1].id,
                  EXPERIENCE[2].id,
                  'education',
                  'skills',
                  'ai-workflow',
                  'contact',
                  'journey',
                ][active]
          }
        >
          {active === 13 ? <ArrowUp /> : <ArrowDown />}
          {active === 13 ? t.footer.backToTop : c[1]}
        </a>
        <div className="meter">
          <i />
        </div>
        <a
          href={
            '/v3/' +
            (active
              ? '#' +
                [
                  'home',
                  ...works.map((p) => p.id),
                  'experience',
                  EXPERIENCE[1].id,
                  EXPERIENCE[2].id,
                  'education',
                  'skills',
                  'ai-workflow',
                  'contact',
                  'journey',
                ][active]
              : '')
          }
          title={c[9]}
        >
          V3 ↗
        </a>
      </footer>
      <div className="cursor" />
      <div className="wipe" />
    </div>
  )
}
