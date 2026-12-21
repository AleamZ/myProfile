import { useEffect } from 'react'
import { useLang } from '../i18n/LanguageProvider'
import { LANGS } from '../i18n/lang'
import { getLanding } from './landing'
import { Icon, IconSprite } from './renders/kit'
import { buildStrings } from './renders/strings-build'
import Stage from './renders/Stage'
import { Facts, Problem, Platform, How, Control, SecuritySpear, Deploy } from './Sections'
import PlatformTabs from './PlatformTabs'
import '@fontsource-variable/manrope'
import './site.css'
import './renders/render.css'
import './portfolio.css'

const labels = {
  en: [
    'Explore the studios',
    'See the product in action',
    'Database',
    'Reports',
    'Security',
    'Deployment',
  ],
  vi: [
    'Khám phá các Studio',
    'Xem SMEW TestOps hoạt động',
    'Cơ sở dữ liệu',
    'Báo cáo',
    'Bảo mật',
    'Triển khai',
  ],
  ko: ['스튜디오 살펴보기', '제품 기능 미리보기', '데이터베이스', '보고서', '보안', '배포'],
}

const fromPortfolio = new URLSearchParams(location.search).get('from')
const portfolioLink = fromPortfolio === 'v5' || fromPortfolio === 'v4' || fromPortfolio === 'v3' ? '/' + fromPortfolio + '/#testops' : '/#work'

export default function TestOps() {
  const { lang: locale, setLang } = useLang()
  const ctx = { locale }
  const h = getLanding(locale).hero
  const words = labels[locale]
  const names = ['Integration', 'AI', 'API', words[2], 'Mobile', words[3]]
  const tabs = (['flow', 'record', 'api', 'db', 'mobile', 'report'] as const).map((name, i) => ({
    key: name,
    label: names[i],
    panel: (
      <div className="testops-panel">
        <Stage name={name} locale={locale} />
      </div>
    ),
  }))
  useEffect(() => {
    document.title = 'SMEW TestOps · AleamZ'
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  return (
    <>
      <IconSprite />
      <header className="site-header">
        <div className="container product-nav">
          <a className="brand" href="#intro">
            <img src="/brand/smew-logo-128.png" width="30" height="30" alt="" />
            SMEW TestOps
          </a>
          <nav>
            <a href="#studios">Studio</a>
            <a href="#how">{h.ctaHow}</a>
            <a href="#security">{words[4]}</a>
            <a href="#deploy">{words[5]}</a>
          </nav>
          <select
            aria-label="Language"
            value={locale}
            onChange={(e) => setLang(e.target.value as typeof locale)}
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <a className="btn btn-secondary" href={portfolioLink}>
            ← AleamZ
          </a>
        </div>
      </header>
      <main id="intro" key={locale}>
        <section className="hero lp-hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">{h.eyebrow}</span>
              <h1 className="h1" id="hero-title">
                {h.title}
              </h1>
              <p className="lead">{h.lead}</p>
              <div className="hero-ctas">
                <a className="btn btn-primary btn-lg" href="#studios">
                  {words[0]}
                </a>
                <a className="btn btn-secondary btn-lg" href="#how">
                  {h.ctaHow}
                </a>
              </div>
              <div className="hero-meta">
                {h.assure.map((a) => (
                  <span key={a}>
                    <Icon n="check-circle" />
                    {a}
                  </span>
                ))}
                <span>
                  <Icon n="monitor" />
                  {h.os}
                </span>
              </div>
            </div>
            <div className="hero-media">
              <Stage name="build" locale={locale} />
              <ol className="hero-steps">
                {buildStrings(locale).steps.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>
        <Facts ctx={ctx} />
        <Problem ctx={ctx} />
        <section className="section lp-tour" id="studios">
          <div className="container">
            <div className="section-head">
              <h2 className="h2">{words[1]}</h2>
            </div>
            <PlatformTabs tabs={tabs} label={words[0]} />
          </div>
        </section>
        <Platform ctx={ctx} />
        <How ctx={ctx} />
        <Control ctx={ctx} />
        <SecuritySpear ctx={ctx} />
        <Deploy ctx={ctx} />
      </main>
      <footer className="site-footer">
        <div className="container product-nav">
          <a href={portfolioLink}>← AleamZ Portfolio</a>
          <a href="#intro">SMEW TestOps ↑</a>
        </div>
      </footer>
    </>
  )
}
