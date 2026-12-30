import './styles'
import { useEffect, useState, lazy, Suspense } from 'react'
import { ArrowUpRight, Download, Orbit, Printer } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { LANGS } from '../i18n/lang'
import { EXPERIENCE } from '../data/experience'
import { works, words, mail, cv, jobProject, modeLink } from './catalog'
import { resume } from './resume'
import './resume.css'
const Study = lazy(() => import('./Study'))
export default function Recruiter({ ready }: { ready: () => void }) {
  const { lang, setLang } = useLang(),
    tr = words(lang)
  const find = () => works.findIndex((p) => location.hash === '#case/' + p.id)
  const [index, select] = useState(find)
  useEffect(() => {
    ready()
    const onHash = () => select(find())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [ready])

  const { tasksOf, skills } = resume(lang)
  const contact = [
    [tr('Ngày sinh', 'Date of birth', '생년월일'), '14/08/2002'],
    [tr('Giới tính', 'Gender', '성별'), tr('Nam', 'Male', '남성')],
    [tr('Điện thoại', 'Phone', '전화'), '0977 844 114', 'tel:+84977844114'],
    ['Email', mail, 'mailto:' + mail],
    ['Website', 'aleamz.info.vn', 'https://www.aleamz.info.vn/'],
    [
      tr('Địa chỉ', 'Location', '지역'),
      tr('Thủ Đức, TP. Hồ Chí Minh', 'Thu Duc, Ho Chi Minh City', '호찌민시 투득'),
    ],
  ]
  return (
    <div className="brief">
      <div className="brief-top">
        <a href={modeLink(false)}>
          <Orbit size={19} />
          Portfolio
        </a>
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
        <a href={cv} download>
          <Download size={16} />
          {tr('CV 1 trang', '1-page CV', '요약 이력서')}
        </a>
        <button onClick={() => window.print()}>
          <Printer size={16} />
          {tr('In / Lưu PDF', 'Print / Save PDF', '인쇄 / PDF 저장')}
        </button>
      </div>
      <main className="paper">
        <div className="identity">
          <img width="145" height="193" src="/portrait.png" alt="Nguyen Tien Dat" />
          <div>
            <h1>Nguyen Tien Dat</h1>
            <div className="profession">Frontend Developer</div>
            <dl>
              {contact.map(([label, value, href]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{href ? <a href={href}>{value}</a> : value}</dd>
                </div>
              ))}
            </dl>
            <div className="profile-links">
              <a href="https://github.com/AleamZ">GitHub ↗</a>
              <a href="https://www.linkedin.com/in/aleamz/">LinkedIn ↗</a>
              <a href="https://www.facebook.com/Aleam007">Facebook ↗</a>
            </div>
          </div>
        </div>
        <h2>{tr('Mục tiêu nghề nghiệp', 'Career objective', '커리어 목표')}</h2>
        <p>
          {tr(
            'Trong ba năm tới, tôi đặt mục tiêu trở thành Senior Frontend Developer. Tôi muốn đào sâu JavaScript, React và Next.js, cải thiện tốc độ tải trang và xây dựng các thành phần dễ bảo trì. Tôi hướng tới việc cùng đội ngũ thiết kế kiến trúc frontend và đơn giản hóa những quy trình phức tạp cho người dùng.',
            'My goal is to become a Senior Frontend Developer within three years. I am deepening my expertise in JavaScript, React and Next.js, with a focus on faster page loads and maintainable components. I want to help shape frontend architecture and make complex workflows easier for users.',
            '향후 3년 안에 시니어 프론트엔드 개발자로 성장하는 것이 목표입니다. JavaScript, React, Next.js 역량을 심화하고 로딩 속도와 유지보수성을 개선하며 프론트엔드 설계와 사용자 경험 개선에 기여하고 싶습니다.',
          )}
        </p>
        <h2>{tr('Học vấn', 'Education', '학력')}</h2>
        <div className="cv-row">
          <div className="date">2020 – 2024</div>
          <div>
            <h3>Greenwich University (FPT Education)</h3>
            <p>
              {tr('Chuyên ngành Công nghệ thông tin', 'Information Technology', '정보기술 전공')}
            </p>
          </div>
        </div>
        <h2>{tr('Kinh nghiệm làm việc', 'Work experience', '경력')}</h2>
        {EXPERIENCE.map((j) => (
          <article key={j.id} className="cv-row employment">
            <div className="date">{j.period[lang]}</div>
            <div>
              <h3>{j.company}</h3>
              <div className="position">
                {[j.role[lang], j.team?.[lang]].filter(Boolean).join(' · ')}
              </div>
              {j.projects.map((p) => {
                const product = jobProject(p.name),
                  lines = tasksOf(j.id, p.name)
                const title = p.name === 'StreamCargo' ? 'StreamCargo / GUILINK' : p.name
                const tech =
                  p.name === 'StreamCargo'
                    ? ['Next.js', 'TypeScript', 'Electron', 'Playwright', 'Socket.IO']
                    : p.tags
                return (
                  <div key={p.name} className="assignment">
                    <h4>
                      {product ? (
                        <a className="brief-project" href={'#case/' + product.id}>
                          {title} <ArrowUpRight size={15} />
                        </a>
                      ) : (
                        title
                      )}
                    </h4>
                    {p.name === 'Trippick' && (
                      <strong>
                        {tr(
                          'Lập trình viên full-stack, tập trung vào backend',
                          'Full-stack Developer · Backend focus',
                          '풀스택 개발자 · 백엔드 중심',
                        )}
                      </strong>
                    )}
                    <div className="stack">{tech.join(' · ')}</div>
                    {lines ? (
                      <ul>
                        {lines.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{p.summary[lang]}</p>
                    )}
                  </div>
                )
              })}
            </div>
          </article>
        ))}
        <h2>{tr('Kỹ năng', 'Skills', '기술')}</h2>
        {skills.map(([name, detail]) => (
          <div className="cv-row competency" key={name}>
            <strong>{name}</strong>
            <p>{detail}</p>
          </div>
        ))}
        <div className="cv-projects">
          <h2>{tr('Dự án khác', 'Additional projects', '기타 프로젝트')}</h2>
          {works
            .filter(
              (p) =>
                !EXPERIENCE.some((j) =>
                  j.projects.some((job) => jobProject(job.name)?.id === p.id),
                ),
            )
            .map((p) => (
              <div key={p.id} className="cv-row competency">
                <a className="brief-project" href={'#case/' + p.id}>
                  {p.name}
                  <ArrowUpRight size={15} />
                </a>
                <p>{p.blurb[lang]}</p>
              </div>
            ))}
        </div>
      </main>
      {index >= 0 && (
        <Suspense fallback={<div role="status">…</div>}>
          <Study
            index={index}
            close={() => {
              history.replaceState(null, '', location.pathname + location.search)
              select(-1)
            }}
          />
        </Suspense>
      )}
    </div>
  )
}
