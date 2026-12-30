import { useState } from 'react'
import { GraduationCap, Plane, CodeXml } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { places } from './places'
import { content } from './educationText'
import './education.css'

const milestones = [GraduationCap, Plane, CodeXml]
export default function Education() {
  const { lang } = useLang()
  const [current, setCurrent] = useState(0)
  const copy = content[lang]
  const trip = places.find((p) => p.id === 'kuala-lumpur')!
  return (
    <section id="education" aria-labelledby="edu-title">
      <svg className="edu-orbit" aria-hidden="true" viewBox="0 0 500 500" fill="none">
        <circle
          cx="250"
          cy="250"
          r="212"
          stroke="currentColor"
          strokeOpacity=".3"
          strokeDasharray="1 7"
          strokeWidth="3"
        />
        <path
          d="M 48 250 A 202 202 0 0 1 250 48 M 452 250 A 202 202 0 0 1 250 452"
          stroke="currentColor"
          strokeOpacity=".5"
        />
        {[0, 90, 180, 270].map((a) => (
          <path
            key={a}
            transform={`rotate(${a} 250 250)`}
            d="M250 24 L253 35 L264 38 L253 41 L250 52 L247 41 L236 38 L247 35Z"
            fill="currentColor"
          />
        ))}
      </svg>
      <div className="copy">
        <div className="kicker">
          <GraduationCap size={21} />
          {copy.heading}
          <i />
          2020 — 2024
        </div>
        <h2 id="edu-title">
          {copy.school}
          <em>.</em>
        </h2>
        <div className="edu-major">
          <span>FPT</span>
          {copy.major}
        </div>
        <div className="edu-track" role="group" aria-label={copy.heading}>
          {milestones.map((Icon, i) => (
            <button
              key={i}
              aria-pressed={i === current}
              aria-controls="edu-story"
              onClick={() => setCurrent(i)}
            >
              <Icon size={18} />
              {copy.tabs[i]}
            </button>
          ))}
        </div>
        <div id="edu-story" aria-live="polite">
          <article key={current}>
            <strong>
              {['2020 · Greenwich', 'Kuala Lumpur', '06/2024 · Amazing Tech'][current]}
            </strong>
            <p>{[copy.start, trip.story[lang], copy.work][current]}</p>
          </article>
        </div>
      </div>
    </section>
  )
}
