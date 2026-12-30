import { useState } from 'react'
import { SKILLS } from '../../data/skills'
import { planets } from '../../v5/catalog'
import marks from '../../v5/marks.json'
import { resume } from '../../v6/resume'
import { APPS } from '../apps'
import { useText, type AppProps } from '../kit'
import { PROJECT_IDS } from '../route'

/** Some logos are white, made for a dark sky. On paper they are drawn in ink. */
const ink = (color: string) => (/^#(E7F5FF|FFFFFF)$/i.test(color) ? '#241a17' : color)
/** Which line of the resume says how I use a technology. */
const line: Record<string, number> = {
  TypeScript: 0,
  React: 1,
  'Next.js': 1,
  NestJS: 3,
  SQL: 3,
  'Linux VPS': 3,
}
const trip = (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path fill="#e8785a" d="M0 0h64v64H0z" />
    <path
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14 24h36v24H14zM25 24v-6h14v6M14 35h36"
    />
  </svg>
)

export default function Skills({
  open,
  showJob,
}: {
  open: AppProps['open']
  showJob: (id: string) => void
}) {
  const { lang, t } = useText()
  const [at, select] = useState(0)
  const skill = planets[at],
    { skills } = resume(lang)
  // The 3D scenes of this website are its Universe style and the globe in the Journey app.
  const places = [
    ...PROJECT_IDS.map((id) => {
      const app = APPS.find((one) => one.id === id)!
      return { id: id as string, name: app.short[lang], icon: app.icon, show: () => open(id) }
    }),
    { id: 'amazing-tech', name: 'Trippick', icon: trip, show: () => showJob('amazing-tech') },
    {
      id: 'home',
      name: t('Quả địa cầu', 'the 3D globe', '3D 지구본'),
      icon: APPS.find((one) => one.id === 'journey')!.icon,
      show: () => open('journey'),
    },
  ]
  const used = places.filter((place) => skill.ids.includes(place.id))
  const how =
    skill.name === 'Redux'
      ? t(
          'Tôi dùng Redux để quản lý trạng thái dùng chung với actions, reducers và selectors.',
          'I use Redux to manage shared state with actions, reducers and selectors.',
          '액션, 리듀서, 셀렉터로 공통 상태를 관리할 때 사용합니다.',
        )
      : skills[line[skill.name]]?.[1]
  return (
    <>
      <p className="pf-lead">
        {t(
          'Chọn một logo để xem tôi đã dùng nó ở đâu, rồi mở sản phẩm đó ra.',
          'Pick a logo to see where I used it, then open that product.',
          '로고를 선택해 사용한 곳을 확인하고 해당 제품을 열어 보세요.',
        )}
      </p>
      <div className="pf-logos" role="group" aria-label={t('Công nghệ', 'Technologies', '기술')}>
        {planets.map((p, i) => {
          const mark = marks[p.name as keyof typeof marks]
          return (
            <button key={p.name} aria-pressed={at === i} onClick={() => select(i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill={ink(mark.color)} d={mark.path} />
              </svg>
              {p.name}
            </button>
          )
        })}
      </div>
      <div className="pf-used">
        <div role="status">
          <h3>
            {used.length
              ? t(
                  `Tôi dùng ${skill.name} trong ${used.map((p) => p.name).join(', ')}`,
                  `I used ${skill.name} in ${used.map((p) => p.name).join(', ')}`,
                  `${skill.name} 사용 제품: ${used.map((p) => p.name).join(', ')}`,
                )
              : skill.name}
          </h3>
          {how && <p>{how}</p>}
        </div>
        <ul>
          {places.map((place) => (
            <li key={place.id}>
              <button disabled={!used.includes(place)} onClick={place.show}>
                {place.icon}
                {place.name.replace(/^the /, '')}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <h3 className="pf-all">{t('Toàn bộ kỹ năng', 'All my skills', '전체 기술')}</h3>
      <dl className="pf-groups">
        {SKILLS.map((group) => (
          <div key={group.id}>
            <dt>{group.title[lang]}</dt>
            <dd>{group.items.join(', ')}</dd>
            {group.id === 'ways-of-working' && <dd className="pf-more">{skills[2][1]}</dd>}
          </div>
        ))}
      </dl>
    </>
  )
}
