import './profile.css'
import { useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { cv, modeLink } from '../../v6/catalog'
import { useSection, useText, type AppProps } from '../kit'
import Education from './Education'
import Experience from './Experience'
import Skills from './Skills'
import { EXPERIENCE } from '../../data/experience'

type View = 'experience' | 'skills' | 'education'

export default function Profile({ go, open }: AppProps) {
  const { t } = useText(),
    { t: shared } = useLang()
  const [view, setView] = useState<View>('experience'),
    [job, pick] = useState(0)
  const page = useRef<HTMLDivElement>(null)
  const show = (next: View) => {
    setView(next)
    const el = page.current!
    el.scrollTo(0, 0)
    // On a phone the whole app scrolls. The tabs then come back to the top of the screen.
    el.parentElement!.scrollTop = Math.min(el.parentElement!.scrollTop, el.offsetTop)
  }
  const showJob = (id: string) => {
    pick(EXPERIENCE.findIndex((one) => one.id === id))
    show('experience')
    page.current?.focus({ preventScroll: true })
  }
  useSection(go, (section) => {
    if (section === 'skills' || section === 'education' || section === 'experience') show(section)
    else if (EXPERIENCE.some((one) => one.id === section)) showJob(section)
  })
  const views: [View, string][] = [
    ['experience', t('Kinh nghiệm', 'Experience', '경력')],
    ['skills', t('Kỹ năng', 'Skills', '기술')],
    ['education', t('Học vấn', 'Education', '학력')],
  ]
  return (
    <div className="pf">
      <aside className="pf-me">
        <div className="pf-photo">
          <img src="/portrait.png" width="145" height="193" alt="Nguyen Tien Dat" />
        </div>
        <div className="pf-name">
          <h2>Nguyen Tien Dat</h2>
          <p>{t('Lập trình viên Frontend', 'Frontend Developer', '프론트엔드 개발자')}</p>
          <p className="pf-city">{shared.aside.city}</p>
        </div>
        <div className="pf-act">
          <a className="go" href={cv} download>
            {t('Tải CV', 'Download CV', '이력서 받기')}
          </a>
          <button className="go light" onClick={() => open('contact')}>
            {t('Viết cho tôi', 'Write to me', '메일 쓰기')}
          </button>
        </div>
        <p className="pf-links">
          <a href={modeLink(true)}>{t('Hồ sơ nhanh', 'Quick profile', '간단 프로필')}</a>
          <a href="https://github.com/AleamZ" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/aleamz/" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href="https://www.facebook.com/Aleam007" target="_blank" rel="noopener noreferrer">
            Facebook
          </a>
        </p>
      </aside>
      <div className="pf-page" ref={page} tabIndex={-1}>
        <div className="views pf-tabs" role="group" aria-label={t('Hồ sơ', 'Profile', '프로필')}>
          {views.map(([id, name]) => (
            <button key={id} aria-pressed={view === id} onClick={() => show(id)}>
              {name}
            </button>
          ))}
        </div>
        <div className="pf-view" key={view}>
          {view === 'experience' && <Experience at={job} pick={pick} open={open} />}
          {view === 'skills' && <Skills open={open} showJob={showJob} />}
          {view === 'education' && <Education open={open} showJob={showJob} />}
        </div>
      </div>
    </div>
  )
}
