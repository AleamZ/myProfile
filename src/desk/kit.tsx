/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { useLang } from '../i18n/LanguageProvider'
import { isWebsite, words, works } from '../v6/catalog'
import { projectText } from './projects'
import type { AppId, ProjectId } from './route'

// The long texts load when someone opens the story, not with the app.
const CaseStory = lazy(() => import('../cases/CaseStory'))
export function Story({ id }: { id: ProjectId }) {
  return (
    <Suspense fallback={null}>
      <CaseStory id={id} />
    </Suspense>
  )
}

/** What every app gets from the desktop. */
export type AppProps = {
  /** A small widget-like window. The full app opens when the visitor enlarges it. */
  mini: boolean
  /** False while minimised, or while a phone shows another app. Sound and video stop then. */
  shown: boolean
  /** A section someone asked for. A new object each time, so asking twice works. */
  go?: { section: string }
  open: (app: AppId, section?: string) => void
}
export type Tr = (vi: string, en: string, ko: string) => string
export function useText() {
  const { lang } = useLang()
  return { lang, t: words(lang) as Tr }
}
/** Runs when another part of the desktop asks this app for a section. */
export function useSection(go: AppProps['go'], show: (section: string) => void) {
  const latest = useRef(show)
  useEffect(() => {
    latest.current = show
  })
  useEffect(() => {
    if (go) latest.current(go.section)
  }, [go])
}
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** The two views every project has: something to use, and the story behind it. */
export function ProjectTabs({
  view,
  show,
  use,
}: {
  view: 'use' | 'about'
  show: (view: 'use' | 'about') => void
  use?: string
}) {
  const { t } = useText()
  return (
    <div className="views" role="group">
      <button aria-pressed={view === 'use'} onClick={() => show('use')}>
        {use ?? t('Dùng thử', 'Try it', '체험하기')}
      </button>
      <button aria-pressed={view === 'about'} onClick={() => show('about')}>
        {t('Về dự án', 'About the project', '프로젝트 소개')}
      </button>
    </div>
  )
}
export function Links({ id }: { id: ProjectId }) {
  const { t } = useText()
  const work = works.find((p) => p.id === id)!
  return (
    <p className="links">
      {work.href && (
        <a className="go" href={work.href} target="_blank" rel="noopener noreferrer">
          {isWebsite(id)
            ? t('Mở website', 'Open the website', '웹사이트 열기')
            : work.href.startsWith('https:')
              ? t('Mở bản chạy thử', 'Open the live demo', '라이브 데모 열기')
              : t('Mở trang giới thiệu', 'Open the project page', '소개 페이지 열기')}
        </a>
      )}
      {work.repoUrl && (
        <a className="go light" href={work.repoUrl} target="_blank" rel="noopener noreferrer">
          {t('Mã nguồn', 'Source code', '소스 코드')}
        </a>
      )}
    </p>
  )
}
/** Problem, solution, outcome and my part, the same way in every project window. */
export function About({ id, children }: { id: ProjectId; children?: ReactNode }) {
  const { lang, t } = useText()
  const at = works.findIndex((p) => p.id === id)
  return (
    <div className="story">
      <h2 tabIndex={-1}>{projectText[id].what[lang]}</h2>
      <Links id={id} />
      {children && <div className="about-note">{children}</div>}
      <Story id={id} />
      <h3>{t('Công nghệ', 'Built with', '사용 기술')}</h3>
      <p>{works[at].tags.join(', ')}</p>
    </div>
  )
}
export function Sample() {
  const { t } = useText()
  return (
    <p className="sample">
      {t('Mô phỏng, dữ liệu mẫu', 'Simulation, sample data', '시뮬레이션, 예시 데이터')}
    </p>
  )
}
