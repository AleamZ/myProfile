import { useState } from 'react'
import { EXPERIENCE } from '../../data/experience'
import { jobProject } from '../../v6/catalog'
import { resume } from '../../v6/resume'
import { APPS } from '../apps'
import { useText, type AppProps } from '../kit'
import { projectText } from '../projects'
import type { ProjectId } from '../route'
import { scale } from './timeline'

export default function Experience({
  at,
  pick,
  open,
}: {
  at: number
  pick: (job: number) => void
  open: AppProps['open']
}) {
  const { lang, t } = useText(),
    { tasksOf } = resume(lang)
  const [today] = useState(() => new Date())
  const { bars, years } = scale(
    EXPERIENCE.map((job) => job.period),
    today,
  )
  const job = EXPERIENCE[at]
  return (
    <>
      <p className="pf-lead">
        {t(
          'Chọn một công ty để xem tôi đã làm gì ở đó.',
          'Pick a company to see what I did there.',
          '회사를 선택하면 제가 한 일을 볼 수 있습니다.',
        )}
      </p>
      <div className="pf-time">
        <div className="pf-years" aria-hidden="true">
          {years.map(({ year, at }) => (
            <span key={year} style={{ left: at + '%' }}>
              {year}
            </span>
          ))}
        </div>
        <ul>
          {EXPERIENCE.map((one, i) => {
            const [from, to] = one.period[lang].split(' — ')
            const { left, width } = bars[i]
            return (
              <li key={one.id}>
                <button aria-pressed={at === i} onClick={() => pick(i)}>
                  <span className="pf-who">
                    <b>{one.company}</b> <span>{from + ' – ' + to}</span>
                  </span>
                  <span className="pf-track" aria-hidden="true">
                    <i style={{ left: left + '%', width: width + '%' }} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="pf-job" key={job.id}>
        <h3>{job.company}</h3>
        <p className="pf-role">
          {job.role[lang].replace(' · ', ', ')}
          {job.team && ', ' + job.team[lang].toLowerCase()}
        </p>
        <ul className="pf-works">
          {job.projects.map((p) => {
            const work = jobProject(p.name),
              app = APPS.find((one) => one.id === work?.id)
            const cargo = p.name === 'StreamCargo'
            const tags = cargo
              ? ['Next.js', 'TypeScript', 'Electron', 'Playwright', 'Socket.IO']
              : p.tags
            const did =
              tasksOf(job.id, p.name) ??
              (work ? [projectText[work.id as ProjectId].mine[lang]] : [p.summary[lang]])
            return (
              <li key={p.name} data-app={!!app}>
                <div>
                  <h4>{cargo ? 'GUILINK (StreamCargo)' : p.name}</h4>
                  {p.name === 'Trippick' && (
                    <p className="pf-part">
                      {t(
                        'Lập trình viên full-stack, tập trung vào backend',
                        'Full-stack developer, mostly backend',
                        '풀스택 개발자, 백엔드 중심',
                      )}
                    </p>
                  )}
                  {did.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <p className="pf-tags">{tags.join(', ')}</p>
                </div>
                {app && (
                  <button className="pf-open" onClick={() => open(app.id)}>
                    {app.icon}
                    <span>
                      {t('Dùng thử', 'Try it', '체험하기')}
                      <span className="heard"> {app.name[lang]}</span>
                    </span>
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
