import { works } from '../../v6/catalog'
import { Story as Case, useText } from '../kit'
import { Head, type View } from './pieces'
import { parts } from './text'

const at = works.findIndex((p) => p.id === 'guilink')
/** How it was made. Every part leads to the tab where it can be tried. */
export default function Story({ show }: Pick<View, 'show'>) {
  const { lang, t } = useText()
  return (
    <div className="about">
      <Head tab="about">
        <a className="go light" href={works[at].href} target="_blank" rel="noopener noreferrer">
          {t('Mở guilink.vn', 'Open guilink.vn', 'guilink.vn 열기')}
        </a>
      </Head>
      <p className="big">
        {t(
          'GUILINK kết nối người mua tại Việt Nam với các cửa hàng ở Nhật Bản.',
          'GUILINK connects shoppers in Vietnam with Japanese stores.',
          'GUILINK는 베트남 고객과 일본 매장을 연결합니다.',
        )}
      </p>
      <ul>
        {parts.map((part) => (
          <li key={part.tab}>
            <h3>{part.name[lang]}</h3>
            <span className={part.tab === 'crm' ? 'own part' : 'own'}>{part.mine[lang]}</span>
            <p>{part.does[lang]}</p>
            <p className="tip">{part.tech}</p>
            <button className="text" onClick={() => show(part.tab)}>
              {t('Dùng thử phần này', 'Try this part', '이 부분 체험하기')}
            </button>
          </li>
        ))}
      </ul>
      <Case id="guilink" />
    </div>
  )
}
