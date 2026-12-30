import './guilink.css'
import { useEffect, useReducer, useRef, useState } from 'react'
import { useSection, useText, type AppProps } from '../kit'
import Review from './Review'
import Runner from './Runner'
import { first, readCart, shop, type Shop } from './shop'
import Store from './Store'
import Story from './Story'
import { tabs, type Tab } from './text'

const KEY = 'desk-guilink-cart'
// The cart survives a reload, as it does in the real shop.
const start = (): Shop => {
  try {
    return { ...first, cart: readCart(localStorage.getItem(KEY)) }
  } catch {
    return first
  }
}

export default function Guilink({ shown, go }: AppProps) {
  const { lang, t } = useText()
  const [s, act] = useReducer(shop, undefined, start)
  const [tab, turn] = useState<Tab>('shop')
  const [chosen, choose] = useState('GL-001')
  const pane = useRef<HTMLDivElement>(null)
  const busy = s.orders.some((o) => o.status === 'queued' || o.status === 'running')
  const waiting = s.orders.filter((o) => o.status === 'review').length
  useEffect(() => {
    if (!busy || !shown) return
    const timer = setInterval(() => act({ do: 'tick' }), 1100)
    return () => clearInterval(timer)
  }, [busy, shown])
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s.cart))
    } catch {
      /* private window */
    }
  }, [s.cart])
  // Buttons vanish as an order moves on. Whoever was on one with the keyboard lands on the new heading.
  useEffect(() => {
    const box = pane.current!
    let last: HTMLElement | null = null,
      region: Element | null = null
    const seen = (e: FocusEvent) => {
      last = e.target as HTMLElement
      region = last.closest('aside,section,article')
    }
    const watch = new MutationObserver(() => {
      if (!last || last.isConnected || document.activeElement !== document.body) return
      const to =
        (region?.isConnected && region.querySelector<HTMLElement>('[data-here]')) ||
        box.querySelector<HTMLElement>('[data-here]') ||
        box.querySelector<HTMLElement>('h2')
      last = null
      to?.focus({ preventScroll: true })
    })
    box.addEventListener('focusin', seen)
    watch.observe(box, { childList: true, subtree: true })
    return () => {
      box.removeEventListener('focusin', seen)
      watch.disconnect()
    }
  }, [])
  const show = (next: Tab, order?: string) => {
    if (order) choose(order)
    turn(next)
    pane.current?.scrollTo(0, 0)
  }
  useSection(go, (section) => section === 'about' && show('about'))
  return (
    <div className="gl">
      <nav aria-label="GUILINK">
        {tabs.map((x) => (
          <button
            key={x.id}
            aria-current={tab === x.id ? 'page' : undefined}
            onClick={() => show(x.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={x.icon} />
            </svg>
            <span>{x.name[lang]}</span>
            {x.id === 'crm' && waiting > 0 && (
              <>
                <em aria-hidden="true">{waiting}</em>
                <span className="heard">
                  {t(`${waiting} đơn chờ duyệt`, `${waiting} waiting`, `대기 ${waiting}건`)}
                </span>
              </>
            )}
            {x.id === 'auto' && busy && (
              <>
                <em className="live" />
                <span className="heard">{t('đang chạy', 'running', '실행 중')}</span>
              </>
            )}
          </button>
        ))}
        <p>
          {t(
            'Mô phỏng với dữ liệu mẫu, không mua hàng thật.',
            'Simulation with sample data. Nothing is really bought.',
            '예시 데이터 시뮬레이션이며 실제 구매는 없습니다.',
          )}
        </p>
      </nav>
      <div className="pane" ref={pane}>
        {tab === 'shop' && <Store s={s} act={act} show={show} />}
        {tab === 'crm' && <Review s={s} act={act} show={show} chosen={chosen} choose={choose} />}
        {tab === 'auto' && <Runner s={s} act={act} show={show} />}
        {tab === 'about' && <Story show={show} />}
      </div>
    </div>
  )
}
