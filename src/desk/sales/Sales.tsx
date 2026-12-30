import './sales.css'
import { useEffect, useReducer, useRef, useState, type PointerEvent } from 'react'
import { About, ProjectTabs, Sample, still, useSection, useText, type AppProps } from '../kit'
import { columns, readCode, type Read } from './ean'
import {
  best,
  find,
  first,
  LOW,
  products,
  revenue,
  shop,
  TODAY,
  type Product,
  type Shop,
  type Week,
} from './store'

const images = import.meta.glob('./img/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
const picture = (id: string) => images[`./img/${id}.webp`]
const DAYS = [0, 1, 2, 3, 4, 5, 6]
const WEEKS: Week[] = [0, 1]
const MILLION = 1e6

/** Money, day names and axis labels the way each language writes them. */
function useFormat() {
  const { lang, t } = useText()
  const place = { vi: 'vi-VN', en: 'en-US', ko: 'ko-KR' }[lang]
  // The sample days end on the visitor's own today, so "today" is always the right weekday.
  const day = (week: Week, n: number, options: Intl.DateTimeFormatOptions) => {
    const date = new Date()
    date.setDate(date.getDate() - 13 + week * 7 + n)
    return date.toLocaleDateString(place, options)
  }
  return {
    money: (n: number) => n.toLocaleString(place, { style: 'currency', currency: 'VND' }),
    round: (n: number) => n.toLocaleString(place, { notation: 'compact' }).replace('Tr', 'tr'),
    weekday: (n: number) => day(1, n, { weekday: 'long' }),
    short: (n: number) => day(1, n, { weekday: 'short' }).replace('Th ', 'T'),
    long: (week: Week, n: number) =>
      week && n === TODAY
        ? t('Hôm nay', 'Today', '오늘')
        : day(week, n, { weekday: 'long', day: 'numeric', month: 'numeric' }),
  }
}
/** A number that runs to its new value. */
function useCount(to: number, shown: boolean) {
  const [now, set] = useState(to),
    from = useRef(to)
  useEffect(() => {
    if (from.current === to) return
    if (!shown || still()) {
      from.current = to
      set(to)
      return
    }
    const start = from.current,
      began = performance.now()
    let frame = requestAnimationFrame(function run(time) {
      const part = Math.min(1, Math.max(0, (time - began) / 500))
      from.current = Math.round(start + (to - start) * (1 - (1 - part) ** 3))
      set(from.current)
      if (part < 1) frame = requestAnimationFrame(run)
    })
    return () => cancelAnimationFrame(frame)
  }, [to, shown])
  return now
}

type Chosen = { week: Week; day: number }
export default function Sales({ mini, shown, go, open }: AppProps) {
  const { t } = useText()
  const [s, act] = useReducer(shop, first)
  const [at, choose] = useState<Chosen>({ week: 1, day: TODAY })
  const [view, show] = useState<'use' | 'about'>('use')
  // Both parts share a wide window. A narrow one shows them one at a time.
  const [part, turn] = useState<'chart' | 'stock'>('chart')
  const [scan, read] = useState<Scan>({ code: products[0].code, times: 0 })
  const [last, sold] = useState<{ price: number; n: number } | null>(null)
  const panel = useRef<HTMLElement>(null)
  useSection(go, (section) => show(section === 'about' ? 'about' : 'use'))
  if (mini) return <Mini s={s} at={at} choose={choose} shown={shown} open={open} />
  const pick = (code: string) => {
    read((now) => ({ code, times: now.times + 1 }))
    // Hidden here means a phone is showing the chart.
    if (!panel.current?.offsetParent) turn('stock')
    else panel.current.scrollIntoView({ block: 'nearest' })
  }
  const sell = (p: Product) => {
    act({ do: 'sell', id: p.id })
    choose({ week: 1, day: TODAY })
    sold((now) => ({ price: p.price, n: (now?.n ?? 0) + 1 }))
  }
  return (
    <div className="sm" data-view={view}>
      <header>
        <div>
          {view === 'use' && (
            <>
              <h2>{t('Cửa hàng mẫu', 'Sample shop', '샘플 매장')}</h2>
              <Sample />
            </>
          )}
        </div>
        <ProjectTabs view={view} show={show} />
      </header>
      {view === 'about' ? (
        <div className="sm-story">
          <About id="sales-management">
            <p className="sm-note">
              {t(
                'Phần dùng thử là bản mô phỏng tôi làm riêng cho trang này: mỗi lần bán, tồn kho giảm và doanh thu hôm nay tăng.',
                'The demo here is a simulation I made for this page: each sale lowers the stock and raises today’s revenue.',
                '여기의 체험판은 이 페이지를 위해 만든 시뮬레이션입니다. 판매할 때마다 재고가 줄고 오늘 매출이 늘어납니다.',
              )}
            </p>
          </About>
        </div>
      ) : (
        <>
          <div className="sm-main" data-part={part}>
            <Overview s={s} at={at} choose={choose} shown={shown} last={last} pick={pick} />
            <Stock s={s} code={scan.code} pick={pick} />
            <Scanner
              ref={panel}
              s={s}
              scan={scan}
              pick={pick}
              sell={sell}
              restock={(p) => act({ do: 'restock', id: p.id })}
              sold={!!last}
              shown={shown}
              chart={() => turn('chart')}
            />
          </div>
          <nav aria-label={t('Cửa hàng mẫu', 'Sample shop', '샘플 매장')}>
            <button
              aria-current={part === 'chart' ? 'page' : undefined}
              onClick={() => turn('chart')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 20v-7M12 20V5M18 20v-10" />
              </svg>
              {t('Doanh thu', 'Revenue', '매출')}
            </button>
            <button
              aria-current={part === 'stock' ? 'page' : undefined}
              onClick={() => turn('stock')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 6v12M8 6v12M11 6v12M15 6v12M20 6v12M17.5 6v12" />
              </svg>
              {t('Kho hàng', 'Stock', '재고')}
            </button>
          </nav>
        </>
      )}
    </div>
  )
}

type Days = { s: Shop; at: Chosen; choose: (at: Chosen) => void; shown: boolean }
function Bars({ s, at, choose, top, last }: Omit<Days, 'shown'> & { top: number; last?: Sold }) {
  const { t } = useText(),
    { money, short, long } = useFormat()
  return (
    <div
      className="sm-bars"
      role="group"
      aria-label={t('Chọn một ngày', 'Choose a day', '날짜 선택')}
    >
      {DAYS.map((day) => {
        const sum = revenue(s, at.week, day),
          today = at.week === 1 && day === TODAY
        return (
          <button
            key={day}
            aria-pressed={at.day === day}
            aria-label={`${long(at.week, day)}, ${money(sum)}`}
            onClick={() => choose({ ...at, day })}
          >
            <span className="sm-track">
              <i style={{ height: (sum / top) * 100 + '%' }}>
                {today && s.mine > 0 && <b style={{ height: (s.mine / sum) * 100 + '%' }} />}
              </i>
              {today && last && (
                <em key={last.n} aria-hidden="true" style={{ bottom: (sum / top) * 100 + '%' }}>
                  +{money(last.price)}
                </em>
              )}
            </span>
            <small>{short(day)}</small>
          </button>
        )
      })}
    </div>
  )
}
/** One scale for both weeks, so switching between them compares fairly. */
const peak = (s: Shop) =>
  Math.max(...WEEKS.map((week) => Math.max(...DAYS.map((day) => revenue(s, week, day)))))

function Mini({ s, at, choose, shown, open }: Days & Pick<AppProps, 'open'>) {
  const { t } = useText(),
    { money, weekday } = useFormat()
  const sum = useCount(revenue(s, at.week, at.day), shown),
    name = weekday(at.day)
  return (
    <div className="sm sm-mini">
      <Bars s={s} at={at} choose={choose} top={peak(s)} />
      <div>
        <p>
          {t(
            `Doanh thu ${name}, dữ liệu mẫu`,
            `${name} revenue, sample data`,
            `${name} 매출, 예시 데이터`,
          )}
        </p>
        <strong role="status">{money(sum)}</strong>
        <button className="go light" onClick={() => open('sales-management')}>
          {t('Mở', 'Open', '열기')}
        </button>
      </div>
    </div>
  )
}

type Sold = { price: number; n: number } | null
function Overview({
  s,
  at,
  choose,
  shown,
  last,
  pick,
}: Days & { last: Sold; pick: (code: string) => void }) {
  const { t, lang } = useText(),
    { money, round, long } = useFormat()
  const now = revenue(s, at.week, at.day),
    before = revenue(s, 0, at.day),
    sum = useCount(now, shown)
  const top = Math.ceil((peak(s) * 1.02) / MILLION) * MILLION,
    lines = Array.from({ length: top / MILLION }, (_, i) => (i + 1) * MILLION)
  const gap = now - before
  return (
    <section className="sm-over" aria-label={t('Doanh thu', 'Revenue', '매출')}>
      <div className="sm-chart">
        <div className="sm-head">
          <h3>{t('Doanh thu', 'Revenue', '매출')}</h3>
          <div className="sm-weeks" role="group" aria-label={t('Tuần', 'Week', '주')}>
            {WEEKS.map((week) => (
              <button
                key={week}
                aria-pressed={at.week === week}
                onClick={() => choose({ ...at, week })}
              >
                {week
                  ? t('7 ngày qua', 'Last 7 days', '최근 7일')
                  : t('7 ngày trước đó', 'Previous 7 days', '이전 7일')}
              </button>
            ))}
          </div>
        </div>
        <div className="sm-plot">
          <div className="sm-lines" aria-hidden="true">
            {lines.map((n) => (
              <span key={n} style={{ bottom: (n / top) * 100 + '%' }}>
                {round(n)}
              </span>
            ))}
          </div>
          <Bars s={s} at={at} choose={choose} top={top} last={last} />
        </div>
        <p className="sm-key">
          {s.mine > 0 ? (
            <>
              <i />
              {t(
                `Bạn vừa bán ${money(s.mine)}`,
                `You sold ${money(s.mine)}`,
                `직접 판매한 금액 ${money(s.mine)}`,
              )}
            </>
          ) : (
            t(
              'Bấm vào một cột để xem ngày đó.',
              'Choose a bar to see that day.',
              '막대를 눌러 그날을 확인하세요.',
            )
          )}
        </p>
      </div>
      <div className="sm-day">
        <h3>{long(at.week, at.day)}</h3>
        <strong>{money(sum)}</strong>
        <p>
          {t(
            `${s.orders[at.week * 7 + at.day]} đơn hàng`,
            `${s.orders[at.week * 7 + at.day]} orders`,
            `주문 ${s.orders[at.week * 7 + at.day]}건`,
          )}
          {at.week === 1 && (
            <span>
              {gap === 0
                ? t(
                    'Bằng cùng ngày tuần trước',
                    'Same as a week earlier',
                    '지난주 같은 요일과 동일',
                  )
                : gap > 0
                  ? t(
                      `Hơn cùng ngày tuần trước ${money(gap)}`,
                      `${money(gap)} more than a week earlier`,
                      `지난주 같은 요일보다 ${money(gap)} 많음`,
                    )
                  : t(
                      `Kém cùng ngày tuần trước ${money(-gap)}`,
                      `${money(-gap)} less than a week earlier`,
                      `지난주 같은 요일보다 ${money(-gap)} 적음`,
                    )}
            </span>
          )}
        </p>
        <h4>{t('Bán chạy trong ngày', 'Best sellers that day', '그날의 인기 상품')}</h4>
        <ul>
          {best(s, at.week, at.day).map(({ p, count }) => (
            <li key={p.id}>
              <button onClick={() => pick(p.code)}>
                <img src={picture(p.id)} alt="" width="40" height="40" />
                <b>{p.name[lang]}</b>
                <span aria-label={t(`${count} món`, `${count} sold`, `${count}개`)}>×{count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Stock({ s, code, pick }: { s: Shop; code: string; pick: (code: string) => void }) {
  const { t, lang } = useText(),
    { money } = useFormat()
  const [text, search] = useState(''),
    [low, only] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const list = find(s, text, lang, low),
    few = products.filter((p) => s.stock[p.id] <= LOW).length
  return (
    <section className="sm-stock" aria-label={t('Kho hàng', 'Stock', '재고')}>
      <div className="sm-head">
        <h3 ref={title} tabIndex={-1}>
          {t('Kho hàng', 'Stock', '재고')}
        </h3>
        <input
          type="search"
          value={text}
          onChange={(e) => search(e.target.value)}
          placeholder={t('Tìm tên hoặc mã', 'Name or code', '이름 또는 코드')}
          aria-label={t('Tìm sản phẩm', 'Search products', '상품 검색')}
        />
        <button className="sm-low" aria-pressed={low} onClick={() => only(!low)}>
          {t(`Sắp hết (${few})`, `Running low (${few})`, `재고 부족 (${few})`)}
        </button>
      </div>
      {list.length ? (
        <ul>
          {list.map((p) => {
            const left = s.stock[p.id]
            return (
              <li key={p.id}>
                <button aria-pressed={p.code === code} onClick={() => pick(p.code)}>
                  <img src={picture(p.id)} alt="" width="44" height="44" />
                  <span className="sm-name">
                    <b>{p.name[lang]}</b>
                    <small>{p.code}</small>
                  </span>
                  <span className="sm-price">{money(p.price)}</span>
                  <Left n={left} />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="sm-none">
          {t('Không có món nào khớp.', 'No product matches.', '일치하는 상품이 없습니다.')}
          <button
            onClick={() => {
              search('')
              only(false)
              title.current?.focus({ preventScroll: true })
            }}
          >
            {t('Xem tất cả', 'Show all', '전체 보기')}
          </button>
        </p>
      )}
    </section>
  )
}
function Left({ n }: { n: number }) {
  const { t } = useText()
  return (
    <span className="sm-left" data-low={n <= LOW}>
      <span>
        {n ? t(`Còn ${n}`, `${n} left`, `${n}개 남음`) : t('Hết hàng', 'Sold out', '품절')}
      </span>
      <i>
        <i style={{ transform: `scaleX(${Math.min(1, n / 30)})` }} />
      </i>
    </span>
  )
}

type Scan = { code: string; times: number }
function Barcode({ code }: { code: string }) {
  // Neighbouring dark columns are joined, otherwise hairlines show between them.
  const bars = [...columns(code).matchAll(/1+/g)].map((m) => [m.index, m[0].length])
  const guard = (x: number) => x < 3 || x > 91 || (x > 44 && x < 50)
  return (
    <svg viewBox="0 0 113 64" role="img" aria-label={code}>
      <path
        shapeRendering="crispEdges"
        d={bars.map(([x, w]) => `M${x + 11} 4h${w}v${guard(x) ? 52 : 47}h-${w}z`).join('')}
      />
      <text x="4" y="61">
        {code[0]}
      </text>
      <text x="35.5" y="61" textLength="38" textAnchor="middle">
        {code.slice(1, 7)}
      </text>
      <text x="81.5" y="61" textLength="38" textAnchor="middle">
        {code.slice(7)}
      </text>
    </svg>
  )
}
function Scanner({
  ref,
  s,
  scan,
  pick,
  sell,
  restock,
  sold,
  shown,
  chart,
}: {
  ref: React.Ref<HTMLElement>
  s: Shop
  scan: Scan
  pick: (code: string) => void
  sell: (p: Product) => void
  restock: (p: Product) => void
  sold: boolean
  shown: boolean
  chart: () => void
}) {
  const { t, lang } = useText(),
    { money, short } = useFormat()
  const [typed, type] = useState(scan.code),
    [problem, explain] = useState<Exclude<Read, { code: string }> | null>(null)
  const [seen, note] = useState(scan)
  if (seen !== scan) {
    note(scan)
    type(scan.code)
    explain(null)
  }
  const item = products.find((p) => p.code === scan.code),
    left = item ? s.stock[item.id] : 0
  const today = useCount(revenue(s, 1, TODAY), shown)
  const week = item ? s.sold[item.id].slice(7) : [],
    most = Math.max(...week, 1)
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || still()) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', String((e.clientX - box.x) / box.width - 0.5))
    e.currentTarget.style.setProperty('--y', String((e.clientY - box.y) / box.height - 0.5))
  }
  const rest = (e: PointerEvent<HTMLDivElement>) => e.currentTarget.removeAttribute('style')
  return (
    <section className="sm-scan" ref={ref} aria-label={t('Máy quét', 'Scanner', '스캐너')}>
      <div className="sm-stage" key={scan.times} onPointerMove={lean} onPointerLeave={rest}>
        <div className="sm-lean">
          {item ? (
            <img src={picture(item.id)} alt="" width="150" height="150" />
          ) : (
            <span className="sm-blank">?</span>
          )}
          <div className="sm-label">
            <Barcode code={scan.code} />
          </div>
          <i className="sm-ray" />
        </div>
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const read = readCode(typed)
          if ('code' in read) pick(read.code)
          else explain(read)
        }}
      >
        <label htmlFor="sm-code">{t('Mã vạch', 'Barcode', '바코드')}</label>
        <input
          id="sm-code"
          aria-label={t('Mã vạch', 'Barcode', '바코드')}
          inputMode="numeric"
          autoComplete="off"
          value={typed}
          onChange={(e) => type(e.target.value)}
          aria-invalid={!!problem}
          aria-describedby="sm-problem"
        />
        <button className="go light">{t('Quét', 'Scan', '스캔')}</button>
        <p id="sm-problem" role="status">
          {problem &&
            (problem.wrong === 'letters'
              ? t(
                  'Mã vạch chỉ gồm chữ số.',
                  'A barcode has digits only.',
                  '바코드는 숫자로만 이루어집니다.',
                )
              : problem.wrong === 'length'
                ? t(
                    'Mã cần 13 chữ số. Nhập 12 số đầu cũng được.',
                    'A code has 13 digits. The first 12 are enough.',
                    '코드는 13자리입니다. 앞의 12자리만 입력해도 됩니다.',
                  )
                : t(
                    `Số cuối dùng để kiểm tra, với mã này phải là ${problem.want}.`,
                    `The last digit is a check. For this code it must be ${problem.want}.`,
                    `마지막 숫자는 검증용이며 이 코드에서는 ${problem.want}이어야 합니다.`,
                  ))}
        </p>
      </form>
      <p className="heard" role="status">
        {scan.times > 0 &&
          (item
            ? `${item.name[lang]}, ${t(`còn ${left}`, `${left} left`, `${left}개 남음`)}`
            : t('Không có món này', 'Not in this shop', '이 매장에 없는 상품'))}
      </p>
      {item ? (
        <div className="sm-item" key={'i' + scan.times}>
          <div className="sm-title">
            <h3>{item.name[lang]}</h3>
            <strong>{money(item.price)}</strong>
          </div>
          <Left n={left} />
          <h4>{t('Đã bán 7 ngày qua', 'Sold in the last 7 days', '최근 7일 판매량')}</h4>
          <ol className="sm-week">
            {week.map((n, day) => (
              <li key={day} data-now={day === TODAY}>
                <b>{n}</b>
                <i style={{ transform: `scaleY(${n / most})` }} />
                <small>{short(day)}</small>
              </li>
            ))}
          </ol>
          <div className="sm-do">
            <button className="go" aria-disabled={!left} onClick={() => left && sell(item)}>
              {t('Bán 1 món', 'Sell one', '1개 판매')}
            </button>
            <button className="go light" onClick={() => restock(item)}>
              {t('Nhập thêm 10', 'Add 10 more', '10개 입고')}
            </button>
          </div>
          {sold && (
            <p className="sm-today">
              {t('Doanh thu hôm nay', 'Revenue today', '오늘 매출')} <b>{money(today)}</b>
              <button onClick={chart}>{t('Xem biểu đồ', 'See the chart', '차트 보기')}</button>
            </p>
          )}
        </div>
      ) : (
        <p className="sm-item">
          {t(
            'Mã này hợp lệ nhưng cửa hàng mẫu không bán. Chọn một món trong kho để quét lại.',
            'The code is valid, but the sample shop does not sell it. Choose a product from the stock list.',
            '올바른 코드이지만 샘플 매장에 없는 상품입니다. 재고 목록에서 상품을 선택하세요.',
          )}
        </p>
      )}
    </section>
  )
}
