import './testops.css'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { About, ProjectTabs, Sample, still, useSection, useText, type AppProps } from '../kit'
import {
  FEE,
  FIELDS,
  first,
  goods,
  LAYERS,
  layerOf,
  move,
  play,
  start,
  step,
  stockAfter,
  type Kind,
  type Layer,
  type Order,
  type Outcome,
  type Step,
  type World,
} from './play'
import coffee from '../sales/img/coffee.webp'
import honey from '../sales/img/honey.webp'
import tea from '../sales/img/tea.webp'

const pictures: Record<string, string> = { coffee, honey, tea }
const layers = Object.keys(LAYERS) as Layer[]
const icons: Record<Layer, string> = {
  browser: 'M4 5h16v14H4zM4 9.5h16M7 7.2h.01',
  api: 'M9 5C6 5 8 11 4.5 12 8 13 6 19 9 19M15 5c3 0 1 6 4.5 7C16 13 18 19 15 19',
  database: 'M5 7c0-4 14-4 14 0v10c0 4-14 4-14 0zM5 7c0 4 14 4 14 0M5 12c0 4 14 4 14 0',
}
/** Every step takes two ticks: the pointer gets there, then it happens. */
const TICK = 560

function useWords() {
  const { lang, t } = useText()
  const place = { vi: 'vi-VN', en: 'en-US', ko: 'ko-KR' }[lang]
  const money = (n: number) => n.toLocaleString(place, { style: 'currency', currency: 'VND' })
  const goodsName = (id: string) => goods.find((p) => p.id === id)!.name[lang]
  const layer: Record<Layer, string> = {
    browser: t('Trình duyệt', 'Browser', '브라우저'),
    api: 'API',
    database: t('Cơ sở dữ liệu', 'Database', '데이터베이스'),
  }
  const say = (s: Step) => {
    const name = goodsName(s.product)
    return {
      open: t('Mở cửa hàng mẫu', 'Open the sample shop', '샘플 매장 열기'),
      cart: t(
        `Cho ${s.qty} món ${name.toLowerCase()} vào giỏ`,
        `Put ${s.qty} × ${name.toLowerCase()} in the cart`,
        `${name} ${s.qty}개를 장바구니에 담기`,
      ),
      order: t('Bấm nút Đặt hàng', 'Press Place order', '주문하기 누르기'),
      thanks: t(
        'Trang phải hiện mã đơn hàng',
        'The page must show an order code',
        '페이지에 주문 번호가 보여야 함',
      ),
      api: t(
        `API phải trả về đơn hàng, mã ${s.status}`,
        `The API must return the order, status ${s.status}`,
        `API가 주문을 반환해야 함, 상태 코드 ${s.status}`,
      ),
      total: t(
        `API phải báo tổng tiền ${money(s.total)}`,
        `The API total must be ${money(s.total)}`,
        `API 응답의 합계는 ${money(s.total)}이어야 함`,
      ),
      record: t(
        'Cơ sở dữ liệu phải lưu đúng đơn đó',
        'The database must hold the same order',
        '데이터베이스에 같은 주문이 있어야 함',
      ),
      stock: t(
        'Tồn kho phải giảm đúng số đã mua',
        'Stock must drop by the number bought',
        '구매한 수량만큼 재고가 줄어야 함',
      ),
    }[s.kind]
  }
  const because = ({ why }: Outcome) => {
    if (!why) return ''
    if (why.code === 'closed')
      return t(
        'Trình duyệt chưa mở cửa hàng. Đưa bước mở cửa hàng lên trước bước này.',
        'The shop is not open yet. Move the step that opens it above this one.',
        '아직 매장이 열리지 않았습니다. 매장을 여는 단계를 이 단계보다 앞에 두세요.',
      )
    if (why.code === 'empty')
      return t(
        'Giỏ hàng đang trống. Thêm bước cho hàng vào giỏ ngay trước bước này.',
        'The cart is empty. Put a step that fills it right before this one.',
        '장바구니가 비어 있습니다. 바로 앞에 상품을 담는 단계를 추가하세요.',
      )
    if (why.code === 'noOrder')
      return t(
        'Chưa có đơn hàng nào để kiểm tra. Đưa bước đặt hàng lên trước bước này.',
        'There is no order to check yet. Move the step that places it above this one.',
        '아직 확인할 주문이 없습니다. 주문 단계를 이 단계보다 앞에 두세요.',
      )
    if (why.code === 'status')
      return t(
        `API trả về mã ${why.got}, còn bước này đang chờ mã ${why.want}.`,
        `The API returned status ${why.got}, but this step expects ${why.want}.`,
        `API가 반환한 상태 코드는 ${why.got}, 이 단계가 기대한 코드는 ${why.want}입니다.`,
      )
    if (why.code === 'total')
      return t(
        `API báo ${money(why.got)}, còn bước này đang chờ ${money(why.want)}.`,
        `The API says ${money(why.got)}, but this step expects ${money(why.want)}.`,
        `API의 합계는 ${money(why.got)}이지만 이 단계는 ${money(why.want)}을 기대합니다.`,
      )
    return t(
      `API báo ${money(why.want)} nhưng cơ sở dữ liệu lưu ${money(why.got)}. Thiếu ${money(FEE)}, đúng bằng phí giao hàng.`,
      `The API says ${money(why.want)}, the database holds ${money(why.got)}. The missing ${money(FEE)} is the delivery fee.`,
      `API는 ${money(why.want)}이지만 데이터베이스에는 ${money(why.got)}으로 저장되었습니다. 부족한 ${money(FEE)}은 배송비와 같습니다.`,
    )
  }
  return { t, money, goodsName, layer, say, because }
}

type Run = { done: Outcome[]; tick: number }
type Shared = 'no' | 'sending' | string
export default function TestOps({ shown, go }: AppProps) {
  const { t, say, because } = useWords()
  const [view, show] = useState<'use' | 'about'>('use')
  const [steps, set] = useState(first)
  const [broken, breakShop] = useState(false)
  const [run, setRun] = useState<Run | null>(null)
  // What the team has is a copy of the steps. Comparing it with ours tells if there is news to send.
  const [team, share] = useState<Shared>('no')
  const verdict = useRef<HTMLHeadingElement>(null),
    stage = useRef<HTMLElement>(null)
  useSection(go, (section) => show(section === 'about' ? 'about' : 'use'))

  const busy = !!run && run.tick < run.done.length * 2
  useEffect(() => {
    if (!busy || !shown) return
    const timer = setInterval(() => setRun((r) => r && { ...r, tick: r.tick + 1 }), TICK)
    return () => clearInterval(timer)
  }, [busy, shown])
  useEffect(() => {
    if (team !== 'sending') return
    const timer = setTimeout(() => share(JSON.stringify(steps)), 900)
    return () => clearTimeout(timer)
  }, [team, steps])

  const at = run ? run.tick >> 1 : 0
  const now = run && busy ? run.done[at] : undefined,
    last = run && !busy ? run.done[run.done.length - 1] : undefined
  // The step being done shows its effect on the second of its two ticks.
  const reached = run
    ? run.done[now && run.tick % 2 === 0 ? at - 1 : Math.min(at, run.done.length - 1)]
    : undefined
  const world = reached?.world ?? start
  const layer = now && layerOf(now.step.kind)
  const ended = !!last
  useEffect(() => {
    // The verdict takes more room than the running line, so the comparison is brought back at the end.
    if (layer || ended)
      stage.current
        ?.querySelector(layer === 'browser' ? '.to-page' : '.to-facts')
        ?.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' })
  }, [layer, ended])

  const edit = (next: Step[]) => {
    set(next)
    setRun(null)
  }
  const begin = (bug = broken) => {
    breakShop(bug)
    setRun({ done: play(steps, bug), tick: 0 })
    verdict.current?.focus({ preventScroll: true })
    stage.current?.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' })
  }
  const bug = last?.why?.code === 'record'
  const checked = run?.done.some((o) => o.step.kind === 'record')
  const copy = JSON.stringify(steps)
  const news =
    team === 'no' ? 'local' : team === 'sending' ? 'sending' : team === copy ? 'synced' : 'changed'
  return (
    <div className="to">
      <header>
        <div>
          {view === 'use' && (
            <>
              <h2>{t('Khách đặt hàng online', 'A customer orders online', '온라인 주문')}</h2>
              <Sample />
            </>
          )}
        </div>
        <ProjectTabs view={view} show={show} />
      </header>
      {view === 'about' ? (
        <div className="to-story">
          <About id="testops">
            <p className="to-note">
              {t(
                'Phần dùng thử là bản mô phỏng tôi làm riêng cho trang này để cho thấy ý tưởng: viết kịch bản bằng lời, chạy qua trình duyệt, API và cơ sở dữ liệu, rồi thấy ngay chỗ lệch.',
                'The demo here is a simulation I made for this page. It shows the idea: describe a case in words, run it through the browser, API and database, and see at once where they disagree.',
                '여기의 체험판은 이 페이지를 위해 만든 시뮬레이션입니다. 말로 쓴 시나리오를 브라우저, API, 데이터베이스에서 실행하고 어디가 다른지 바로 확인합니다.',
              )}
            </p>
          </About>
        </div>
      ) : (
        <>
          <div className="to-work">
            <section className="to-case" aria-label={t('Các bước', 'Steps', '단계')}>
              <div className="to-team">
                <p data-news={news} role="status">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {news === 'synced' ? (
                      <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1 0 7zM9.5 13.5l2 2 3.5-4" />
                    ) : news === 'sending' ? (
                      <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1 0 7M12 20v-7M9.5 15l2.5-2.5 2.5 2.5" />
                    ) : (
                      <path d="M5 6h14v10H5zM3 19h18" />
                    )}
                  </svg>
                  {
                    {
                      local: t(
                        'Chỉ có trên máy này',
                        'Only on this computer',
                        '이 컴퓨터에만 있음',
                      ),
                      sending: t('Đang gửi cho nhóm', 'Sending to the team', '팀에 보내는 중'),
                      synced: t('Đã đồng bộ với nhóm', 'Synced with the team', '팀과 동기화됨'),
                      changed: t(
                        'Có thay đổi nhóm chưa thấy',
                        'The team has an older copy',
                        '팀에 없는 변경 사항이 있음',
                      ),
                    }[news]
                  }
                </p>
                <button
                  className="go light"
                  aria-disabled={news === 'sending' || news === 'synced'}
                  onClick={() => {
                    if (news === 'local' || news === 'changed') share('sending')
                  }}
                >
                  {news === 'changed'
                    ? t('Gửi thay đổi', 'Send changes', '변경 사항 보내기')
                    : t('Chia sẻ với nhóm', 'Share with the team', '팀과 공유')}
                </button>
              </div>
              <Steps steps={steps} edit={edit} run={run} at={busy ? at : -1} />
            </section>
            <section
              className="to-stage"
              ref={stage}
              aria-label={t('Màn hình chạy thử', 'Test run', '테스트 실행')}
            >
              <div className="to-verdict" data-end={last ? (last.why ? 'bad' : 'good') : undefined}>
                <div role="status">
                  <h3 ref={verdict} tabIndex={-1}>
                    {now
                      ? t(
                          `Bước ${at + 1}: ${say(now.step)}`,
                          `Step ${at + 1}: ${say(now.step)}`,
                          `${at + 1}단계: ${say(now.step)}`,
                        )
                      : !last
                        ? t('Sẵn sàng chạy', 'Ready to run', '실행 준비 완료')
                        : last.why
                          ? t(
                              `Chưa đạt ở bước ${run!.done.length}`,
                              `Failed at step ${run!.done.length}`,
                              `${run!.done.length}단계에서 실패`,
                            )
                          : t(
                              `Đạt cả ${steps.length} bước`,
                              `All ${steps.length} steps passed`,
                              `${steps.length}단계 모두 통과`,
                            )}
                  </h3>
                  <p>
                    {last
                      ? last.why
                        ? because(last)
                        : checked
                          ? t(
                              'Đơn hàng trong API và trong cơ sở dữ liệu khớp nhau.',
                              'The API and the database hold the same order.',
                              'API와 데이터베이스의 주문이 일치합니다.',
                            )
                          : t(
                              'Kịch bản chưa kiểm tra đơn trong cơ sở dữ liệu.',
                              'This case does not check the order in the database yet.',
                              '아직 데이터베이스의 주문을 확인하지 않는 시나리오입니다.',
                            )
                      : now
                        ? t(
                            'Máy đang tự làm từng bước.',
                            'Each step runs by itself.',
                            '각 단계가 자동으로 실행됩니다.',
                          )
                        : t(
                            'Máy sẽ tự mở cửa hàng, đặt hàng rồi kiểm tra đơn được lưu.',
                            'The tool will open the shop, place an order and check what was saved.',
                            '도구가 매장을 열고 주문한 뒤 저장된 내용을 확인합니다.',
                          )}
                  </p>
                </div>
                {bug ? (
                  <button className="to-next" onClick={() => begin(false)}>
                    {t(
                      'Sửa cửa hàng rồi chạy lại',
                      'Fix the shop and run again',
                      '매장을 고치고 다시 실행',
                    )}
                  </button>
                ) : (
                  last &&
                  !last.why &&
                  checked &&
                  !broken && (
                    <button className="to-next" onClick={() => begin(true)}>
                      {t(
                        'Thử khi cửa hàng lưu sai',
                        'Try it with a faulty shop',
                        '오류가 있는 매장으로 실행',
                      )}
                    </button>
                  )
                )}
              </div>
              <Page world={world} now={now} hit={!!run && run.tick % 2 === 1} />
              <Facts world={world} layer={layer} end={!!last} />
            </section>
          </div>
          <footer>
            <label className="to-switch">
              <input
                type="checkbox"
                role="switch"
                checked={broken}
                onChange={(e) => {
                  breakShop(e.target.checked)
                  setRun(null)
                }}
              />
              <i aria-hidden="true" />
              {t(
                'Cố tình cho cửa hàng lưu sai tổng tiền',
                'Make the shop save a wrong total',
                '매장이 합계를 잘못 저장하게 하기',
              )}
            </label>
            {/* One button for both, so the keyboard stays on it. */}
            <button
              className="go"
              disabled={!steps.length}
              onClick={() => (busy ? setRun(null) : begin())}
            >
              {busy
                ? t('Dừng', 'Stop', '중지')
                : run
                  ? t('Chạy lại', 'Run again', '다시 실행')
                  : t('Chạy kịch bản', 'Run the test', '테스트 실행')}
            </button>
          </footer>
        </>
      )}
    </div>
  )
}

const Icon = ({ layer }: { layer: Layer }) => (
  <svg className="to-icon" data-layer={layer} viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[layer]} />
  </svg>
)
type Drag = { from: number; to: number; dy: number; height: number }
function Steps({
  steps,
  edit,
  run,
  at,
}: {
  steps: Step[]
  edit: (next: Step[]) => void
  run: Run | null
  /** The step running now, or -1. */
  at: number
}) {
  const { t, layer, say } = useWords()
  const [open, look] = useState<number | null>(1),
    [adding, add] = useState(false)
  const [drag, pull] = useState<Drag | null>(null)
  const [told, tell] = useState('')
  const list = useRef<HTMLOListElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    refocus = useRef<{ id: number; does: string } | null>(null),
    kinds = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // The choices open under the last step, which is often the bottom of the list.
    if (adding)
      kinds.current?.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' })
  }, [adding])
  // Moving a row takes the focus away from its button, so it is given back.
  useLayoutEffect(() => {
    const want = refocus.current
    if (!want) return
    refocus.current = null
    const row = list.current?.querySelector(`[data-id="${want.id}"]`)
    const button =
      row?.querySelector<HTMLElement>(`[data-does="${want.does}"]:not(:disabled)`) ??
      row?.querySelector<HTMLElement>('[data-does]:not(:disabled)')
    button?.focus()
  })
  useEffect(() => {
    // Only a wide window scrolls the list by itself. A phone follows the browser picture instead.
    const row = list.current?.children[at] as HTMLElement | undefined,
      box = list.current?.closest('.to-case')
    if (!row || !box) return
    const a = row.getBoundingClientRect(),
      b = box.getBoundingClientRect()
    const by =
      a.top < b.top ? a.top - b.top - 12 : a.bottom > b.bottom ? a.bottom - b.bottom + 12 : 0
    if (by) box.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' })
  }, [at])
  const shift = (s: Step, from: number, to: number, does?: string) => {
    if (does) refocus.current = { id: s.id, does }
    edit(move(steps, from, to))
    tell(
      t(
        `${say(s)}, giờ là bước ${to + 1}`,
        `${say(s)}, now step ${to + 1}`,
        `${say(s)}, 이제 ${to + 1}단계`,
      ),
    )
  }
  const change = (s: Step, part: Partial<Step>) =>
    edit(steps.map((one) => (one.id === s.id ? { ...one, ...part } : one)))
  const grab = (from: number) => (e: PointerEvent<HTMLElement>) => {
    if (e.button) return
    const handle = e.currentTarget,
      box = handle.closest('ol')!.parentElement!
    const rows = [...list.current!.children].map((row) => row.getBoundingClientRect())
    const y = e.clientY,
      scrolled = box.scrollTop
    const height = (rows[1]?.top ?? rows[0].bottom) - rows[0].top
    let now: Drag | null = null
    handle.setPointerCapture(e.pointerId)
    const track = (m: globalThis.PointerEvent) => {
      const dy = m.clientY - y + box.scrollTop - scrolled,
        middle = rows[from].top + rows[from].height / 2 + dy
      const to = rows.filter((row, i) => i !== from && row.top + row.height / 2 < middle).length
      now = { from, to, dy, height: from ? rows[from].bottom - rows[from - 1].bottom : height }
      pull(now)
    }
    const stop = () => {
      handle.removeEventListener('pointermove', track)
      handle.removeEventListener('pointerup', drop)
      handle.removeEventListener('pointercancel', stop)
      pull(null)
    }
    const drop = () => {
      stop()
      if (now && now.to !== from) shift(steps[from], from, now.to)
    }
    handle.addEventListener('pointermove', track)
    handle.addEventListener('pointerup', drop)
    handle.addEventListener('pointercancel', stop)
  }
  const place = (i: number) => {
    if (!drag) return undefined
    if (i === drag.from) return { transform: `translateY(${drag.dy}px) scale(1.02)` }
    const by = i > drag.from && i <= drag.to ? -1 : i < drag.from && i >= drag.to ? 1 : 0
    return { transform: `translateY(${by * drag.height}px)` }
  }
  return (
    <div className="to-steps">
      <h3 ref={heading} tabIndex={-1}>
        {t('Các bước', 'Steps', '단계')}
        <span>
          {t(
            'Bấm vào một bước để sửa, kéo để đổi thứ tự',
            'Choose a step to edit it, drag to reorder',
            '단계를 눌러 수정하고 끌어서 순서를 바꾸세요',
          )}
        </span>
      </h3>
      <ol ref={list} data-dragging={!!drag}>
        {steps.map((s, i) => {
          const done = run?.done[i]
          const state = !run
            ? 'idle'
            : i === at
              ? 'now'
              : at >= 0 && i > at
                ? 'idle'
                : !done
                  ? 'skip'
                  : done.why
                    ? 'bad'
                    : 'good'
          return (
            <li
              key={s.id}
              data-id={s.id}
              data-state={state}
              data-open={open === s.id}
              data-held={drag?.from === i}
              style={place(i)}
              aria-current={state === 'now' ? 'step' : undefined}
            >
              <div className="to-row">
                <span className="to-grip" onPointerDown={grab(i)} aria-hidden="true">
                  <svg viewBox="0 0 12 20">
                    <path d="M3 4h.01M9 4h.01M3 10h.01M9 10h.01M3 16h.01M9 16h.01" />
                  </svg>
                </span>
                <button
                  aria-expanded={open === s.id}
                  onClick={() => look(open === s.id ? null : s.id)}
                >
                  <Icon layer={layerOf(s.kind)} />
                  <b>{say(s)}</b>
                  <span className="to-mark">
                    {state === 'good' || state === 'bad' ? (
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d={state === 'good' ? 'M5 10.5l3.5 3.5 7-8' : 'M6 6l8 8M14 6l-8 8'} />
                      </svg>
                    ) : (
                      i + 1
                    )}
                    <span className="heard">
                      {
                        {
                          idle: '',
                          now: t('đang chạy', 'running', '실행 중'),
                          good: t('đạt', 'passed', '통과'),
                          bad: t('chưa đạt', 'failed', '실패'),
                          skip: t('chưa chạy tới', 'not reached', '실행되지 않음'),
                        }[state]
                      }
                    </span>
                  </span>
                </button>
              </div>
              {open === s.id && (
                <div className="to-edit">
                  <Values s={s} change={(part) => change(s, part)} />
                  <div>
                    <button data-does="up" disabled={!i} onClick={() => shift(s, i, i - 1, 'up')}>
                      {t('Lên', 'Up', '위로')}
                    </button>
                    <button
                      data-does="down"
                      disabled={i === steps.length - 1}
                      onClick={() => shift(s, i, i + 1, 'down')}
                    >
                      {t('Xuống', 'Down', '아래로')}
                    </button>
                    <button
                      className="to-drop"
                      onClick={() => {
                        edit(steps.filter((one) => one !== s))
                        heading.current?.focus()
                      }}
                    >
                      {t('Xóa', 'Remove', '삭제')}
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      {!steps.length && (
        <p className="to-none">
          {t(
            'Chưa có bước nào. Thêm một bước hoặc ',
            'No steps yet. Add one or ',
            '단계가 없습니다. 추가하거나 ',
          )}
          <button
            onClick={() => {
              edit(first)
              heading.current?.focus()
            }}
          >
            {t('dùng lại kịch bản mẫu', 'bring back the sample case', '예시 시나리오 복원')}
          </button>
        </p>
      )}
      <button className="to-add" aria-expanded={adding} onClick={() => add(!adding)}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 4v12M4 10h12" />
        </svg>
        {t('Thêm bước', 'Add a step', '단계 추가')}
      </button>
      {adding && (
        <div className="to-kinds" ref={kinds}>
          {layers.map((one) => (
            <fieldset key={one}>
              <legend>{layer[one]}</legend>
              {LAYERS[one].map((kind: Kind) => (
                <button
                  key={kind}
                  onClick={() => {
                    const s = step(Math.max(0, ...steps.map((one) => one.id)) + 1, kind)
                    edit([...steps, s])
                    look(s.id)
                    add(false)
                    refocus.current = { id: s.id, does: 'up' }
                  }}
                >
                  <Icon layer={one} />
                  {say(step(0, kind))}
                </button>
              ))}
            </fieldset>
          ))}
        </div>
      )}
      <p className="heard" role="status">
        {told}
      </p>
    </div>
  )
}
function Values({ s, change }: { s: Step; change: (part: Partial<Step>) => void }) {
  const { t, goodsName } = useWords()
  if (s.kind === 'cart')
    return (
      <p>
        <select
          aria-label={t('Sản phẩm', 'Product', '상품')}
          value={s.product}
          onChange={(e) => change({ product: e.target.value })}
        >
          {goods.map((p) => (
            <option key={p.id} value={p.id}>
              {goodsName(p.id)}
            </option>
          ))}
        </select>
        <span className="to-qty">
          <button
            aria-label={t('Bớt một', 'One less', '하나 빼기')}
            aria-disabled={s.qty < 2}
            onClick={() => s.qty > 1 && change({ qty: s.qty - 1 })}
          >
            −
          </button>
          <b role="status">{s.qty}</b>
          <button
            aria-label={t('Thêm một', 'One more', '하나 더하기')}
            aria-disabled={s.qty > 4}
            onClick={() => s.qty < 5 && change({ qty: s.qty + 1 })}
          >
            +
          </button>
        </span>
      </p>
    )
  if (s.kind === 'api')
    return (
      <label>
        {t('Mã phản hồi', 'Status', '상태 코드')}
        <select value={s.status} onChange={(e) => change({ status: Number(e.target.value) })}>
          <option value={201}>201, {t('đã tạo', 'created', '생성됨')}</option>
          <option value={200}>200, OK</option>
          <option value={404}>404, {t('không tìm thấy', 'not found', '찾을 수 없음')}</option>
        </select>
      </label>
    )
  if (s.kind === 'total')
    return (
      <label>
        {t('Tổng tiền', 'Total', '합계')} (₫)
        <input
          type="number"
          min={0}
          step={1000}
          value={s.total || ''}
          onChange={(e) => change({ total: Math.max(0, Math.round(Number(e.target.value))) })}
        />
      </label>
    )
  return null
}

/** Where the pointer rests for each browser step, in percent of the page. */
const spots: Partial<Record<Kind, [number, number]>> = {
  open: [30, 6],
  cart: [84, 44],
  order: [70, 86],
  thanks: [62, 60],
}
function Page({ world, now, hit }: { world: World; now?: Outcome; hit: boolean }) {
  const { t, money, goodsName } = useWords()
  const { cart, page, response } = world
  const p = goods.find((one) => one.id === cart.product)!
  const spot = now && spots[now.step.kind]
  return (
    <div className="to-page" data-on={!!spot}>
      <p>
        <i />
        <i />
        <i />
        <span>
          {page === 'closed' ? t('Trang trống', 'Blank page', '빈 페이지') : 'shop.example'}
        </span>
      </p>
      {page === 'closed' ? (
        <div className="to-blank">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={icons.browser} />
          </svg>
        </div>
      ) : (
        <div className="to-shop" key={page}>
          <img src={pictures[cart.product]} alt="" />
          {page === 'thanks' && response ? (
            <div className="to-thanks">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <circle cx="20" cy="20" r="18" />
                <path d="M12 20.5l5.5 5.5L28.5 14.5" />
              </svg>
              <b>{t('Đã đặt hàng', 'Order placed', '주문 완료')}</b>
              <span>
                {t('Mã đơn', 'Order', '주문 번호')} {response.code}
              </span>
              <strong>{money(response.total)}</strong>
            </div>
          ) : (
            <dl>
              <div>
                <dt>{goodsName(p.id)}</dt>
                <dd>{money(p.price)}</dd>
              </div>
              <div data-new={cart.qty > 0}>
                <dt>{t('Số lượng', 'Quantity', '수량')}</dt>
                <dd>{cart.qty}</dd>
              </div>
              <div>
                <dt>{t('Giao hàng', 'Delivery', '배송비')}</dt>
                <dd>{money(FEE)}</dd>
              </div>
              <div className="to-sum">
                <dt>{t('Tổng', 'Total', '합계')}</dt>
                <dd>{money(cart.qty ? p.price * cart.qty + FEE : 0)}</dd>
              </div>
              <span data-off={!cart.qty}>{t('Đặt hàng', 'Place order', '주문하기')}</span>
            </dl>
          )}
        </div>
      )}
      {spot && (
        <svg
          className="to-hand"
          data-hit={hit}
          viewBox="0 0 24 24"
          aria-hidden="true"
          style={{ left: spot[0] + '%', top: spot[1] + '%' }}
        >
          <circle cx="5" cy="3" r="4" />
          <path d="M5 3l14 8-6 1.5-3 6z" />
        </svg>
      )}
    </div>
  )
}

function Facts({ world, layer, end }: { world: World; layer?: Layer; end: boolean }) {
  const { t, money, goodsName } = useWords()
  const { response, record, seen } = world
  const name = {
    code: t('Mã đơn', 'Order', '주문 번호'),
    product: t('Sản phẩm', 'Product', '상품'),
    qty: t('Số lượng', 'Quantity', '수량'),
    total: t('Tổng tiền', 'Total', '합계'),
  }
  const show = (order: Order, field: (typeof FIELDS)[number]) =>
    field === 'total'
      ? money(order.total)
      : field === 'product'
        ? goodsName(order.product)
        : String(order[field])
  const stock = seen.record && record ? stockAfter(record) : null
  return (
    <div className="to-facts" data-on={layer === 'api' || layer === 'database'}>
      <table>
        <caption className="heard">
          {t(
            'So sánh phản hồi API với bản ghi trong cơ sở dữ liệu',
            'The API response next to the database record',
            'API 응답과 데이터베이스 기록 비교',
          )}
        </caption>
        <thead>
          <tr>
            <td />
            <th scope="col" data-on={layer === 'api'}>
              <Icon layer="api" />
              {t('API trả về', 'API response', 'API 응답')}
            </th>
            <th scope="col" data-on={layer === 'database'}>
              <Icon layer="database" />
              {t('Đã lưu', 'Database record', '저장된 기록')}
            </th>
            <th scope="col">
              <span className="heard">{t('Kết quả', 'Result', '결과')}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {FIELDS.map((field) => {
            const both = seen.record && response && record,
              same = both && response[field] === record[field]
            return (
              <tr key={field} data-same={both ? !!same : undefined}>
                <th scope="row">{name[field]}</th>
                <td>{seen.response && response ? <b>{show(response, field)}</b> : <i />}</td>
                <td>{both ? <b>{show(record, field)}</b> : <i />}</td>
                <td>
                  {both && (
                    <span className="to-same">
                      {same ? t('Khớp', 'Match', '일치') : t('Khác', 'Differs', '다름')}
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p>
        {stock
          ? t(
              `Tồn kho: từ ${stock.before} còn ${stock.after}`,
              `Stock: from ${stock.before} to ${stock.after}`,
              `재고: ${stock.before}개에서 ${stock.after}개로`,
            )
          : end
            ? t(
                'Kịch bản dừng trước khi đọc bản ghi.',
                'The run ended before reading the record.',
                '기록을 읽기 전에 실행이 끝났습니다.',
              )
            : t(
                'Số liệu hiện ra khi bước kiểm tra chạy.',
                'Values appear when the checks run.',
                '확인 단계가 실행되면 값이 나타납니다.',
              )}
      </p>
    </div>
  )
}
