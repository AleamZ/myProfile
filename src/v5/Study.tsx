import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { isWebsite, works, words } from './catalog'
import { studies } from './studies'

export default function Study({ index, close }: { index: number; close: () => void }) {
  const { lang } = useLang(),
    t = words(lang),
    p = works[index],
    s = studies(lang)[index]
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    ref.current?.scrollTo(0, 0)
  }, [index])
  const role =
    'summary' in p
      ? p.summary[lang]
      : index === 3
        ? t(
            'Tôi xây dựng giao diện phòng nghe nhạc và các tính năng tương tác thời gian thực.',
            'I built the listening room UI and its real-time interactions.',
            '실시간 청취방 인터페이스를 개발했습니다.',
          )
        : t(
            'Tôi phát triển phần phân tích mã và giao diện đồ thị.',
            'I built the code analyzer and graph interface.',
            '코드 분석기와 그래프 UI를 개발했습니다.',
          )
  return (
    <dialog ref={ref} className="v5-study" aria-label={p.name} data-lenis-prevent onCancel={close}>
      <button className="dismiss" onClick={close} aria-label={t('Đóng', 'Close', '닫기')}>
        <X />
      </button>
      <article>
        <div className="kicker">{p.tags.join(' / ')}</div>
        <h2>{p.name}</h2>
        {p.id !== 'guilink' && <p>{p.blurb[lang]}</p>}
        <div className="actions">
          <a
            className="cta"
            href={p.href}
            target={isWebsite(p.id) ? '_blank' : undefined}
            rel={isWebsite(p.id) ? 'noopener noreferrer' : undefined}
          >
            {isWebsite(p.id)
              ? t('Truy cập website', 'Visit website', '웹사이트 방문')
              : index < 3
                ? t('Mở sản phẩm', 'Explore product', '제품 보기')
                : 'Live demo'}{' '}
            <ArrowUpRight />
          </a>
          {p.repoUrl && <a href={p.repoUrl}>GitHub ↗</a>}
        </div>
        {s.image && <img src={s.image} alt={p.name} />}
        <h3>{t('Vai trò của tôi', 'My role', '담당 역할')}</h3>
        <p>{role}</p>
        {s.details?.map((detail, n) => (
          <div className="study-scope" key={detail.title}>
            <h4>
              <span>0{n + 1}</span>
              {detail.title}
            </h4>
            <small>{detail.tech}</small>
            <p>{detail.body}</p>
            <p className="study-example">{detail.example}</p>
          </div>
        ))}
        <h3>
          {s.details
            ? t(
                'Một đơn mua hộ đi qua hệ thống thế nào?',
                'How a purchase moves through the system',
                '구매 대행 처리 과정',
              )
            : t('Luồng hoạt động', 'How it works', '작동 방식')}
        </h3>
        <ol>
          {s.flow.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        {[
          [t('Bài toán', 'Challenge', '과제'), s.problem],
          [t('Cách giải quyết', 'Solution', '해결 방법'), s.solution],
          [t('Kết quả', 'Outcome', '결과'), s.impact],
        ].map(([title, body]) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
        <a className="next-study" href={'#case/' + works[(index + 1) % works.length].id}>
          {t('Tiếp theo', 'Next project', '다음 프로젝트')} ·{' '}
          {works[(index + 1) % works.length].name} →
        </a>
      </article>
    </dialog>
  )
}
