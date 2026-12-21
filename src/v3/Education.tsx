import { useState } from 'react'
import { GraduationCap, Plane, CodeXml } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { places } from './places'
import './education.css'

const content = {
  vi: {
    heading: 'Học vấn',
    school: 'Đại học Greenwich',
    major: 'Công nghệ Thông tin',
    tabs: ['Nhập học', 'Malaysia', 'Đi làm'],
    start:
      'Năm 2020, tôi bắt đầu học Công nghệ Thông tin tại Đại học Greenwich (FPT). Bốn năm sau, tôi bước vào nghề lập trình Frontend.',
    work: 'Tháng 6/2024, tôi gia nhập Amazing Tech với vai trò lập trình viên Frontend, làm việc trong nhóm từ 10 đến 20 người.',
  },
  en: {
    heading: 'Education',
    school: 'Greenwich University',
    major: 'Information Technology',
    tabs: ['Enrolment', 'Malaysia', 'First role'],
    start:
      'I started studying Information Technology at Greenwich University (FPT) in 2020. Four years later, I began working as a frontend developer.',
    work: 'In June 2024, I joined Amazing Tech as a frontend developer on a team of 10 to 20 people.',
  },
  ko: {
    heading: '학력',
    school: '그리니치 대학교',
    major: '정보기술',
    tabs: ['입학', '말레이시아', '취업'],
    start:
      '2020년 그리니치 대학교(FPT)에서 정보기술을 공부하기 시작했습니다. 4년 후 프론트엔드 개발자로 일하기 시작했습니다.',
    work: '2024년 6월 Amazing Tech에 프론트엔드 개발자로 합류해 10~20명 규모의 팀에서 일했습니다.',
  },
}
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
