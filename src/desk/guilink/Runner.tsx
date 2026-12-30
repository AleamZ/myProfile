import { useText } from '../kit'
import { picture } from './pictures'
import { Badge, Head, Say, type View } from './pieces'
import { linkOf, profiles, shownOn, twinOf, type Order } from './shop'
import { cases, offerName, productName, profileName, statusName, steps } from './text'

// Where the pointer goes in the little browser at each step, in percent.
const spots = [
  [50, 34],
  [70, 45],
  [70, 63],
  [70, 82],
  [70, 82],
]
type State = 'done' | 'now' | 'bad' | 'skip'
function stateOf(o: Order | undefined, n: number): State | undefined {
  if (!o) return
  if (o.status === 'stopped') return n < o.step ? 'done' : n === o.step ? 'bad' : 'skip'
  if (n < o.step) return 'done'
  if (n === o.step) return o.status === 'check' ? 'bad' : 'now'
}
const marks: Record<State | 'todo', React.ReactNode> = {
  done: <path d="M4 10.5l4 4 8-9" />,
  bad: <path d="M5 5l10 10M15 5L5 15" />,
  now: <circle cx="10" cy="10" r="4" />,
  skip: <circle cx="10" cy="10" r="4" />,
  todo: <circle cx="10" cy="10" r="4" />,
}

export default function Runner({ s, act, show }: View) {
  const { lang, t } = useText()
  const heard: Record<State, string> = {
    done: t('xong', 'done', '완료'),
    now: t('đang làm', 'in progress', '진행 중'),
    bad: t('lỗi', 'failed', '실패'),
    skip: t('bỏ qua', 'skipped', '건너뜀'),
  }
  const tasks = s.orders.filter((o) => o.profile !== undefined),
    review = s.orders.filter((o) => o.status === 'review'),
    pair = review.find((o) => twinOf(s, o)),
    idle = !tasks.some((o) => ['queued', 'running', 'check'].includes(o.status))
  const says = (o?: Order) =>
    o && o.id + ': ' + (o.status === 'running' ? steps[o.step] : statusName[o.status])[lang]
  return (
    <div className="auto">
      <Head tab="auto" />
      <div
        className="tests"
        role="group"
        aria-label={t('Tình huống giả lập', 'Simulated situation', '가상 상황')}
      >
        <span>{t('Tình huống', 'Situation', '상황')}</span>
        {cases.map(([id, name]) => (
          <button
            key={id}
            aria-pressed={s.test === id}
            onClick={() => act({ do: 'test', test: id })}
          >
            {name[lang]}
          </button>
        ))}
        <p className="tip">
          {t(
            'Áp dụng cho đơn đang chạy và các đơn sau.',
            'Applies to the running order and later ones.',
            '실행 중인 주문과 이후 주문에 적용됩니다.',
          )}
        </p>
      </div>
      <p className="heard" role="status">
        {profiles
          .map((i) => says(shownOn(s, i)))
          .filter(Boolean)
          .join('. ')}
      </p>
      {pair ? (
        <div className="ask">
          <p>
            <Say>
              {t(
                `${pair.id} trùng với đơn đang xử lý.`,
                `${pair.id} is a duplicate of an order in progress.`,
                `${pair.id} 주문은 처리 중인 주문과 중복됩니다.`,
              )}
            </Say>
          </p>
          <button className="go" onClick={() => show('crm', pair.id)}>
            {t(`Duyệt thử ${pair.id}`, `Try to approve ${pair.id}`, `${pair.id} 승인해 보기`)}
          </button>
        </div>
      ) : (
        idle && (
          <div className="ask">
            <p>
              {tasks.length
                ? t('Máy đang rảnh.', 'The browsers are free.', '브라우저가 비어 있습니다.')
                : t(
                    'Máy chỉ mua đơn đã được duyệt.',
                    'Only approved orders are bought.',
                    '승인된 주문만 구매합니다.',
                  )}
            </p>
            {review.length ? (
              <button className="go" onClick={() => show('crm', review[0].id)}>
                {t(
                  `Duyệt đơn ${review[0].id}`,
                  `Review order ${review[0].id}`,
                  `${review[0].id} 주문 검토하기`,
                )}
              </button>
            ) : (
              <button className="go" onClick={() => show('shop')}>
                {t('Tạo đơn mới', 'Place a new order', '새 주문 만들기')}
              </button>
            )}
          </div>
        )
      )}
      <div className="profiles">
        {profiles.map((i) => {
          const mine = tasks.filter((o) => o.profile === i),
            queue = mine.filter((o) => o.status === 'queued'),
            now = shownOn(s, i),
            step = now?.step ?? 0
          return (
            <section key={i} aria-label={profileName[i][lang]}>
              <h3 tabIndex={-1} data-here>
                {profileName[i][lang]}
                {now && <Badge o={now} />}
              </h3>
              {mine
                .filter((o) => o.status === 'check')
                .map((o) => (
                  <div className="warn" key={o.id}>
                    <p>
                      <Say>
                        {t(
                          `Đã mua ${o.id}, chỉ thiếu bước báo kết quả.`,
                          `${o.id} was bought. Only the result was not delivered.`,
                          `${o.id} 구매는 끝났고 결과만 전송되지 않았습니다.`,
                        )}
                      </Say>
                    </p>
                    <button className="go" onClick={() => act({ do: 'resend', id: o.id })}>
                      {t('Gửi lại kết quả', 'Send the result again', '결과 다시 보내기')}
                    </button>
                  </div>
                ))}
              <div className="screen">
                <p>
                  {now
                    ? linkOf(now)
                    : t('Chưa mở trang nào', 'No page open yet', '아직 연 페이지가 없습니다')}
                </p>
                {now ? (
                  <div className="page" key={now.id}>
                    <img decoding="async" src={picture(now.product)} alt="" />
                    <div>
                      <b>{productName[now.product][lang]}</b>
                      <i data-on={step >= 1}>{offerName[now.offer][lang]}</i>
                      <i data-on={step >= 2} data-bad={now.status === 'stopped'}>
                        {now.status === 'stopped'
                          ? t('Hết hàng', 'Sold out', '품절')
                          : t('Còn hàng', 'In stock', '재고 있음')}
                      </i>
                      <i className="buy" data-on={now.bought}>
                        {now.bought
                          ? t('Đã thanh toán', 'Paid', '결제 완료')
                          : t('Thanh toán', 'Pay', '결제')}
                      </i>
                    </div>
                    {now.status === 'running' && (
                      <svg
                        className="hand"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        style={{ left: spots[step][0] + '%', top: spots[step][1] + '%' }}
                      >
                        <path d="M5 3l14 8-6 1.5-3 6z" />
                      </svg>
                    )}
                  </div>
                ) : (
                  <div className="page idle">
                    {t(
                      'Đang chờ đơn được duyệt',
                      'Waiting for an approved order',
                      '승인된 주문을 기다리는 중',
                    )}
                  </div>
                )}
              </div>
              <ol className="steps">
                {steps.map((text, n) => {
                  const state = stateOf(now, n)
                  return (
                    <li
                      key={n}
                      data-state={state}
                      aria-current={state === 'now' ? 'step' : undefined}
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        {marks[state ?? 'todo']}
                      </svg>
                      {text[lang]}
                      {state && <span className="heard">, {heard[state]}</span>}
                    </li>
                  )
                })}
              </ol>
              <p className="wait">
                {queue.length
                  ? t('Đang chờ: ', 'Waiting: ', '대기 중: ') + queue.map((o) => o.id).join(', ')
                  : t('Hàng đợi trống', 'The queue is empty', '대기열이 비어 있습니다')}
              </p>
            </section>
          )
        })}
      </div>
    </div>
  )
}
