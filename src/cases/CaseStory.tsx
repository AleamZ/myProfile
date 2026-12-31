import type { CSSProperties } from 'react'
import { useLang } from '../i18n/LanguageProvider'
import type { Localized } from '../i18n/lang'
import { cases } from '.'
import type { Decision, Picture, Runs, Share, System, Table } from './types'
import './cases.css'

/** The full case study of one project. Each edition sets its own colours in cases.css. */
export default function CaseStory({ id }: { id: string }) {
  const { lang } = useLang()
  const say = (text: Localized) => text[lang]
  const t = (vi: string, en: string, ko: string) => ({ vi, en, ko })[lang]
  const study = cases[id]
  // A long study is told in groups. The others have a single one.
  const parts: { title: Localized; list: Decision[] }[] = []
  for (const d of study.decisions) {
    if (d.part || !parts.length)
      parts.push({
        title: d.part ?? {
          vi: 'Những chỗ khó nhất',
          en: 'The hardest parts',
          ko: '가장 어려웠던 부분',
        },
        list: [],
      })
    parts[parts.length - 1].list.push(d)
  }
  return (
    <div className="case">
      <p className="case-lead">{say(study.context)}</p>

      <div className="case-part case-role">
        <div>
          <h3>{t('Phần tôi làm', 'What I did', '담당한 일')}</h3>
          <ul>
            {study.mine.map((line) => (
              <li key={line.en}>{say(line)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{t('Thời gian', 'When', '기간')}</h3>
          <p>{say(study.period)}</p>
          <h3>{t('Không phải phần tôi', 'Not my work', '담당하지 않은 일')}</h3>
          <p>{say(study.others)}</p>
        </div>
      </div>

      {study.system && <Plan system={study.system} />}

      <div className="case-part">
        <h3>{t('Cách hoạt động', 'How it works', '작동 방식')}</h3>
        <ol className="case-steps">
          {study.steps.map((step) => (
            <li key={step.name.en}>
              <strong>{say(step.name)}</strong>
              <p>{say(step.text)}</p>
            </li>
          ))}
        </ol>
        {study.tour && (
          <div className="case-tour">
            {study.tour.map((picture) => (
              <Shown key={picture.caption.en} picture={picture} />
            ))}
          </div>
        )}
      </div>

      {parts.length > 1 && (
        // Not a <nav>: the site's own rules for its header would apply to it.
        <div
          className="case-contents"
          role="navigation"
          aria-label={t('Nội dung', 'Contents', '목차')}
        >
          {parts.map((part, i) => (
            <button
              key={part.title.en}
              onClick={(e) => {
                const root = e.currentTarget.closest('.case')!
                const title = root.querySelector<HTMLElement>(`[data-part="${i}"] h3`)!
                const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
                title.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
                title.focus({ preventScroll: true })
              }}
            >
              {say(part.title)}
              <span>{part.list.length}</span>
            </button>
          ))}
        </div>
      )}

      {parts.map((part, i) => (
        <div className="case-part" key={part.title.en} data-part={i}>
          <h3 tabIndex={-1}>{say(part.title)}</h3>
          {part.list.map((d) => (
            <article className="case-decision" key={d.title.en}>
              <h4>{say(d.title)}</h4>
              <div>
                <h5>{t('Vấn đề', 'Problem', '문제')}</h5>
                <p>{say(d.hard)}</p>
                <h5>{t('Cách làm', 'What I did', '해결')}</h5>
                <p>{say(d.did)}</p>
                <h5>{t('Cái giá', 'The cost', '대가')}</h5>
                <p>{say(d.cost)}</p>
              </div>
              {d.table && <Grid table={d.table} name={say(d.title)} say={say} />}
              {d.runs && <Chart runs={d.runs} say={say} />}
              {d.picture && <Shown picture={d.picture} />}
            </article>
          ))}
        </div>
      ))}

      <div className="case-part case-role">
        <div>
          <h3>{t('Kết quả', 'Outcome', '결과')}</h3>
          <ul>
            {study.results.map((line) => (
              <li key={line.en}>{say(line)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{t('Nếu làm tiếp', 'What I would do next', '다음에 할 일')}</h3>
          <p>{say(study.next)}</p>
        </div>
      </div>
    </div>
  )
}

function Grid({
  table,
  name,
  say,
}: {
  table: Table
  name: string
  say: (text: Localized) => string
}) {
  // Explicit roles: the narrow layout changes `display`, which would drop the table semantics.
  return (
    <table role="table" aria-label={name}>
      <thead role="rowgroup">
        <tr role="row">
          {table.head.map((cell) => (
            <th role="columnheader" scope="col" key={cell.en}>
              {say(cell)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {table.rows.map(([first, ...rest]) => (
          <tr role="row" key={first.en}>
            <th role="rowheader" scope="row">
              {say(first)}
            </th>
            {rest.map((cell, i) => (
              <td role="cell" key={cell.en} data-head={say(table.head[i + 1])}>
                {say(cell)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** A picture that opens in full size, because an interface is hard to read on a phone. */
function Shown({ picture }: { picture: Picture }) {
  const { lang } = useLang()
  const src = typeof picture.src === 'string' ? picture.src : picture.src[lang]
  return (
    <figure>
      <a href={src} target="_blank" rel="noopener">
        <img
          src={src}
          width={picture.width}
          height={picture.height}
          loading="lazy"
          alt={{ vi: 'Mở ảnh lớn', en: 'Open the full picture', ko: '큰 이미지 열기' }[lang]}
        />
      </a>
      <figcaption>{picture.caption[lang]}</figcaption>
    </figure>
  )
}

function Chart({ runs, say }: { runs: Runs; say: (text: Localized) => string }) {
  const [low, high] = runs.scale
  return (
    <figure className="case-runs">
      {runs.rows.map((row) => (
        <div key={row.name.en}>
          <strong>{say(row.name)}</strong>
          <ol>
            {row.values.map((value, i) => (
              <li
                key={i}
                data-off={value !== Math.max(...row.values)}
                style={{ '--up': (value - low) / (high - low) } as CSSProperties}
              >
                {value}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption>{say(runs.caption)}</figcaption>
    </figure>
  )
}

const shares: Record<Share, Localized> = {
  mine: { vi: 'Tôi làm chính', en: 'Mainly my work', ko: '주로 제가 만든 부분' },
  shared: { vi: 'Làm chung', en: 'Shared', ko: '함께 만든 부분' },
  team: { vi: 'Của đồng nghiệp', en: 'My colleagues’ work', ko: '동료들이 만든 부분' },
}
function Plan({ system }: { system: System }) {
  const { lang } = useLang()
  return (
    <div className="case-part">
      <h3>{{ vi: 'Bên trong sản phẩm', en: 'Inside the product', ko: '제품의 구조' }[lang]}</h3>
      <p>{system.text[lang]}</p>
      <div className="case-plan">
        {system.rows.map((row) => (
          <div key={row.boxes[0].name.en}>
            <ul>
              {row.boxes.map((box) => (
                <li key={box.name.en} data-share={box.share}>
                  <strong>{box.name[lang]}</strong>
                  <span>{box.text[lang]}</span>
                  <small>{shares[box.share][lang]}</small>
                </li>
              ))}
            </ul>
            {row.link && <p>{row.link[lang]}</p>}
          </div>
        ))}
      </div>
      <dl className="case-areas">
        {(Object.keys(shares) as Share[]).map((share) => (
          <div key={share} data-share={share}>
            <dt>{shares[share][lang]}</dt>
            <dd>{system.areas[share][lang]}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
