import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { isWebsite, works, words } from './catalog'
import CaseStory from '../cases/CaseStory'

export default function Study({ index, close }: { index: number; close: () => void }) {
  const { lang } = useLang(),
    t = words(lang),
    p = works[index]
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    ref.current?.scrollTo(0, 0)
  }, [index])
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
        <CaseStory id={p.id} />
        <a className="next-study" href={'#case/' + works[(index + 1) % works.length].id}>
          {t('Tiếp theo', 'Next project', '다음 프로젝트')} ·{' '}
          {works[(index + 1) % works.length].name} →
        </a>
      </article>
    </dialog>
  )
}
