import { Braces, Database, Globe, Check, ArrowUpRight } from 'lucide-react'
import { SMEW } from '../data/smew'
import { useLang } from '../i18n/LanguageProvider'
import './smew.css'

const labels = {
  en: ['Web', 'API', 'Database'],
  vi: ['Web', 'API', 'Dữ liệu'],
  ko: ['웹', 'API', '데이터베이스'],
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
              {labels[lang][i] ?? 'Pass'}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Feature({ project: p, paused }: { project: (typeof SMEW)[number]; paused: boolean }) {
  const { lang } = useLang()
  const href = '/projects/' + p.id + (p.id === 'testops' ? '/' : '/index.html')
  const action = { en: 'Explore project', vi: 'Khám phá dự án', ko: '프로젝트 보기' }[lang]
  return (
    <article className="smew-card">
      <a
        className="cover"
        aria-label={action + ' · ' + p.name}
        href={href}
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
          {p.id !== 'testops' ? (
            <>
              <img className="game-bg" src={'/work/' + p.id + '.webp'} loading="lazy" alt="" />
              <img className="game-title" loading="lazy" src={'/work/' + p.id + '-logo.webp'} alt="" />
            </>
          ) : (
            <Flow />
          )}
        </div>
        <span>
          <ArrowUpRight size={19} />
        </span>
      </a>
      <h3>{p.name}</h3>
      <p>{p.blurb[lang]}</p>
      <div className="tags">
        {p.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className="links">
        <a href={href}>{action} ↗</a>
      </div>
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
