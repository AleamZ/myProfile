import { useRef, useState } from 'react'
import { Braces, Database, Globe, Check, Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { SMEW } from '../data/smew'
import { useLang } from '../i18n/LanguageProvider'
import './smew.css'

const labels = {
  en: [
    'View details',
    'Gameplay gallery',
    'Previous',
    'Next',
    'Test flow preview',
    'Web',
    'API',
    'Database',
  ],
  vi: [
    'Xem chi tiết',
    'Ảnh trong game',
    'Ảnh trước',
    'Ảnh tiếp',
    'Minh họa luồng kiểm thử',
    'Web',
    'API',
    'Dữ liệu',
  ],
  ko: ['상세 보기', '게임 갤러리', '이전', '다음', '테스트 흐름 예시', '웹', 'API', '데이터베이스'],
}
function Flow() {
  const { lang } = useLang()
  return (
    <div className="test-visual">
      <div className="flow-board">
        <div className="flow-logo">
          <i /> SMEW TestOps
        </div>
        <div className="flow-line">
          {[Globe, Braces, Database, Check].map((Icon, i) => (
            <div key={i}>
              <Icon aria-hidden="true" />
              {labels[lang][5 + i] ?? 'Pass'}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Feature({ project: p, paused }: { project: (typeof SMEW)[number]; paused: boolean }) {
  const { lang, t } = useLang()
  const dialog = useRef<HTMLDialogElement>(null)
  const [slide, setSlide] = useState(0)
  const [shown, show] = useState(false)
  const count = p.shots.length,
    l = labels[lang]
  const open = () => {
    setSlide(0)
    show(true)
    dialog.current?.showModal()
  }
  const shift = (d: number) => setSlide((n) => (n + count + d) % count)
  const title = p.id + '-title'
  const action = count ? l[1] : l[0]
  return (
    <article className="smew-card">
      <button
        className="cover"
        aria-label={action + ' · ' + p.name}
        onClick={open}
        onPointerMove={(e) => {
          if (paused || e.pointerType === 'touch') return
          const r = e.currentTarget.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5
          e.currentTarget.style.transform =
            'perspective(950px) rotateY(' + x * 9 + 'deg) rotateX(' + -y * 9 + 'deg)'
          e.currentTarget.style.setProperty('--shift', x * 24 + 'px')
        }}
        onPointerLeave={(e) => e.currentTarget.removeAttribute('style')}
      >
        <div className={'art ' + p.id} aria-hidden="true">
          {count ? (
            <>
              <img className="game-bg" src={'/work/' + p.id + '.webp'} loading="lazy" alt="" />
              <img className="game-title" loading="lazy" src={'/work/' + p.id + '-logo.webp'} alt="" />
            </>
          ) : (
            <Flow />
          )}
        </div>
        <span>
          <Maximize2 size={19} />
        </span>
      </button>
      <h3>{p.name}</h3>
      <p>{p.blurb[lang]}</p>
      <div className="tags">
        {p.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className="links">
        <button onClick={open}>{action} ↗</button>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby={title}
        className="showcase-dialog"
        onClose={() => show(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        onKeyDown={(e) => {
          if (count && e.key === 'ArrowLeft') shift(-1)
          if (count && e.key === 'ArrowRight') shift(1)
        }}
      >
        <div>
          <div className="showcase-head">
            <h3 id={title}>{p.name}</h3>
            <button aria-label={t.modal.close} onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          {shown &&
            (count ? (
              <>
                <img
                  className="game-shot"
                  alt={p.name + ' · ' + l[1] + ' ' + (slide + 1)}
                  src={'/work/' + p.shots[slide] + '.webp'}
                />
                <div className="shot-nav">
                  <button aria-label={l[2]} onClick={() => shift(-1)}>
                    <ChevronLeft />
                  </button>
                  <span aria-live="polite">
                    {slide + 1} / {count}
                  </span>
                  <button aria-label={l[3]} onClick={() => shift(1)}>
                    <ChevronRight />
                  </button>
                </div>
              </>
            ) : (
              <figure>
                <Flow />
                <figcaption>{l[4]}</figcaption>
              </figure>
            ))}
          <p>{p.summary[lang]}</p>
        </div>
      </dialog>
    </article>
  )
}
export default function SmewShowcase({ paused }: { paused: boolean }) {
  return (
    <>
      {SMEW.map((project) => (
        <Feature key={project.id} project={project} paused={paused} />
      ))}
    </>
  )
}
