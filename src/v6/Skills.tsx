import marks from '../v5/marks.json'
import { useState } from 'react'
import { useLang } from '../i18n/LanguageProvider'
import { planets, words, works } from '../v5/catalog'
import { ArrowUpRight } from 'lucide-react'
import { SKILLS } from '../data/skills'

export default function Skills() {
  const { lang } = useLang(),
    t = words(lang)
  const [selected, select] = useState(0)
  const [category, setCategory] = useState('')
  const current = planets[selected]
  return (
    <section id="skills">
      <div className="copy">
        <div className="kicker">
          {t('Kỹ năng', 'Skills', '기술')}
          <i />
          {current.cluster}
        </div>
        <h2>
          Skills Universe<em>.</em>
        </h2>
        <p>
          {t(
            'Chọn logo để xem công nghệ được dùng ở đâu.',
            'Pick a logo to see where I used the technology.',
            '로고를 선택해 기술을 적용한 프로젝트를 확인하세요.',
          )}
        </p>
        <div className="clusters">
          {['Frontend', 'Backend', 'Database', 'DevOps', '3D'].map((name) => (
            <button
              key={name}
              aria-pressed={category === name}
              onClick={() => {
                setCategory(category === name ? '' : name)
                select(planets.findIndex((p) => p.cluster === name))
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="skill-links" aria-live="polite">
          <strong>{current.name}</strong>
          {current.ids.map((id) => {
            const p = works.find((w) => w.id === id)
            return (
              <a key={id} href={p ? '#case/' + id : '#' + id}>
                {p?.name ??
                  (id === 'home' ? 'The Engineering Universe' : 'Trippick · Amazing Tech')}
                <ArrowUpRight size={16} />
              </a>
            )
          })}
          {!current.ids.length && (
            <span>
              {t(
                'Quản lý trạng thái dùng chung với actions, reducers và selectors.',
                'Shared state management with actions, reducers and selectors.',
                '액션, 리듀서, 셀렉터를 사용한 공통 상태 관리.',
              )}
            </span>
          )}
        </div>
        <details>
          <summary>{t('Toàn bộ kỹ năng', 'All skills', '전체 기술')} +</summary>
          {SKILLS.map((g) => (
            <p key={g.id}>{g.items.join(' · ')}</p>
          ))}
        </details>
        <a href="#ai-workflow" className="flow-link">
          AI Workflow ↓
        </a>
      </div>
      <div className="orbit">
        {planets.map((p, i) => (
          <button
            key={p.name}
            data-dim={!!category && category !== p.cluster}
            aria-pressed={i === selected}
            onClick={() => {
              select(i)
              setCategory('')
            }}
          >
            <svg className="skill-mark" aria-hidden="true" viewBox="0 0 24 24">
              <path
                fill={marks[p.name as keyof typeof marks].color}
                d={marks[p.name as keyof typeof marks].path}
              />
            </svg>
            {p.name}
          </button>
        ))}
      </div>
    </section>
  )
}
