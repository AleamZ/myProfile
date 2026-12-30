import { useEffect, useLayoutEffect, useRef, useState, type Dispatch } from 'react'
import { still, useText } from '../kit'
import Deck from './Deck'
import { Icon, type Shape } from './icons'
import type { Playback } from './playback'
import { picture } from './pictures'
import {
  inOrder,
  LENGTH,
  library,
  listeners,
  nameOf,
  people,
  type Act,
  type Room,
  type Who,
} from './room'
import Skyline from './Skyline'
import { spoken, whoIs } from './words'

type Props = { s: Room; act: Dispatch<Act> }
const clock = (n: number) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
const shapes = ['heart', 'flame', 'star', 'note'] as const satisfies Shape[]
type Float = { id: number; who: Who; of: Shape; late: boolean }

export default function RoomView({
  s,
  act,
  play,
  shown,
  skip,
  playName,
}: Props & { play: Playback; shown: boolean; skip: () => void; playName: string }) {
  const { t } = useText()
  const [part, turn] = useState<'queue' | 'chat'>('queue')
  const stage = useRef<HTMLElement>(null)
  return (
    <div className="mt-room" data-part={part}>
      <section
        className="mt-stage"
        ref={stage}
        data-on={play.playing}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || still()) return
          const box = e.currentTarget.getBoundingClientRect()
          const lean = (e.clientX - box.left) / box.width - 0.5
          e.currentTarget.style.setProperty('--lean', lean.toFixed(2))
        }}
      >
        <Stage
          {...{ s, act, play, skip, playName }}
          city={<Skyline id={s.now} play={play} shown={shown} stage={stage} />}
        />
      </section>
      <aside>
        <div className="mt-parts" role="group" aria-label={t('Xem', 'Show', '보기')}>
          <button aria-pressed={part === 'queue'} onClick={() => turn('queue')}>
            {t('Hàng đợi', 'Queue', '대기열')}
          </button>
          <button aria-pressed={part === 'chat'} onClick={() => turn('chat')}>
            {t('Trò chuyện', 'Chat', '채팅')}
          </button>
        </div>
        <Queue s={s} act={act} />
        <Chat s={s} act={act} part={part} />
      </aside>
    </div>
  )
}

function Stage({
  s,
  act,
  play,
  skip,
  playName,
  city,
}: Props & { play: Playback; skip: () => void; playName: string; city: React.ReactNode }) {
  const { t } = useText()
  const [passing, pass] = useState(false),
    [floats, set] = useState<Float[]>([])
  const role = useRef<HTMLButtonElement>(null),
    count = useRef(0)
  const mine = s.dj === 'you',
    dj = whoIs(t, s.dj)
  const asked = s.todo.some((x) => x.do === 'skip'),
    askedDj = s.todo.some((x) => x.do === 'hand over')
  const send = (who: Who, of: Shape, late = false) => {
    const id = ++count.current
    set((all) => [...all.slice(-14), { id, who, of, late }])
    setTimeout(() => set((all) => all.filter((f) => f.id !== id)), late ? 3100 : 2500)
  }
  useEffect(() => {
    if (!play.running || still()) return
    const timer = setInterval(() => {
      const n = ++count.current
      set((all) => [
        ...all.slice(-5),
        { id: n, who: listeners[n % 3], of: shapes[(n * 7) % 4], late: false },
      ])
    }, 5200)
    return () => clearInterval(timer)
  }, [play.running])
  const reactions = {
    heart: t('Thả tim', 'Send a heart', '하트 보내기'),
    flame: t('Thả lửa', 'Send a flame', '불꽃 보내기'),
    star: t('Thả sao', 'Send a star', '별 보내기'),
    note: t('Thả nốt nhạc', 'Send a note', '음표 보내기'),
  }
  return (
    <>
      <div className="mt-window">
        {city}
        <div className="mt-now">
          <h2 tabIndex={-1}>{nameOf(s.now)}</h2>
          <p>
            {s.by === 'you'
              ? t('Bạn đã chọn bài này', 'You picked this song', '내가 고른 곡')
              : t(
                  `${whoIs(t, s.by)} chọn bài này`,
                  `Picked by ${whoIs(t, s.by)}`,
                  `${whoIs(t, s.by)} 님이 고른 곡`,
                )}
          </p>
          {play.mute && play.playing && (
            <p role="status">
              {t(
                'Máy này chưa phát được âm thanh, bạn vẫn xem được phần hình.',
                'This device is not playing sound. The lights still work.',
                '이 기기에서 소리가 나지 않습니다. 화면은 그대로 볼 수 있어요.',
              )}
            </p>
          )}
        </div>
        <ul className="mt-people" data-passing={passing}>
          {people.map((who, i) => {
            const body = (
              <>
                <img src={picture(who)} alt="" style={{ animationDelay: -i * 0.31 + 's' }} />
                <span>
                  {whoIs(t, who)}
                  {s.dj === who && <em>DJ</em>}
                </span>
              </>
            )
            return (
              <li key={who} data-dj={s.dj === who}>
                {passing && who !== 'you' ? (
                  <button
                    aria-label={t(
                      `Nhường DJ cho ${whoIs(t, who)}`,
                      `Make ${whoIs(t, who)} the DJ`,
                      `${whoIs(t, who)} 님에게 DJ 넘기기`,
                    )}
                    onClick={() => {
                      act({ do: 'pass', to: who })
                      pass(false)
                      role.current?.focus()
                    }}
                  >
                    {body}
                  </button>
                ) : (
                  <div>{body}</div>
                )}
                {floats
                  .filter((f) => f.who === who)
                  .map((f) => (
                    <b
                      key={f.id}
                      className={'mt-float ' + f.of}
                      data-way={f.id % 3}
                      data-late={f.late}
                    >
                      <Icon of={f.of} />
                    </b>
                  ))}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mt-table">
        <Deck id={s.now} play={play} free={mine} />
        <div className="mt-bar">
          <button className="mt-play" aria-label={playName} onClick={play.toggle}>
            <Icon of={play.playing ? 'pause' : 'play'} />
          </button>
          <label className="mt-time">
            <span className="heard">
              {t('Vị trí trong bài', 'Position in the song', '재생 위치')}
            </span>
            <time>{clock(play.seconds)}</time>
            <input
              type="range"
              min={0}
              max={LENGTH - 1}
              step={1}
              disabled={!mine}
              value={Math.min(LENGTH - 1, Math.floor(play.seconds))}
              aria-valuetext={clock(play.seconds)}
              onChange={(e) => play.seek(+e.target.value)}
              style={{ '--fill': (play.seconds / LENGTH) * 100 + '%' } as React.CSSProperties}
            />
            <time>{clock(LENGTH)}</time>
          </label>
          <button className="mt-soft" aria-disabled={asked} onClick={skip}>
            {mine
              ? t('Chuyển bài', 'Next song', '다음 곡')
              : asked
                ? t(`Đang hỏi ${dj}`, `Asking ${dj}`, `${dj} 님에게 요청 중`)
                : t('Xin chuyển bài', 'Ask to skip', '다음 곡 요청')}
          </button>
        </div>
        <div className="mt-bar">
          <div className="mt-react" role="group" aria-label={t('Cảm xúc', 'Reactions', '리액션')}>
            {shapes.map((of) => (
              <button
                key={of}
                className={of}
                aria-label={reactions[of]}
                title={reactions[of]}
                onClick={() => {
                  send('you', of)
                  // Someone in the room joins in.
                  if (count.current % 2) send(listeners[count.current % 3], of, true)
                }}
              >
                <Icon of={of} />
              </button>
            ))}
          </div>
          <label className="mt-volume">
            <Icon of="sound" />
            <span className="heard">{t('Âm lượng', 'Volume', '음량')}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={play.volume}
              aria-valuetext={Math.round(play.volume * 100) + '%'}
              onChange={(e) => play.setVolume(+e.target.value)}
              style={{ '--fill': play.volume * 100 + '%' } as React.CSSProperties}
            />
          </label>
          <button
            className="mt-soft"
            ref={role}
            aria-disabled={askedDj}
            aria-expanded={mine ? passing : undefined}
            onClick={() => (mine ? pass(!passing) : act({ do: 'ask', for: 'dj' }))}
          >
            {passing
              ? t('Giữ quyền DJ', 'Stay the DJ', 'DJ 계속하기')
              : mine
                ? t('Nhường DJ', 'Pass the DJ role', 'DJ 넘기기')
                : askedDj
                  ? t(`Đang hỏi ${dj}`, `Asking ${dj}`, `${dj} 님에게 요청 중`)
                  : t('Xin làm DJ', 'Ask to be the DJ', 'DJ 요청')}
          </button>
        </div>
        <p className="mt-hint" role="status">
          {passing
            ? t(
                'Chọn một người phía trên để nhường DJ.',
                'Choose someone above to be the DJ.',
                '위에서 DJ를 맡을 사람을 고르세요.',
              )
            : mine
              ? t(
                  'Bạn đang là DJ. Bấm phát, hoặc kéo đĩa để tua.',
                  'You are the DJ. Press play, or drag the record to move through the song.',
                  '지금 DJ는 나예요. 재생을 누르거나 레코드를 돌려 보세요.',
                )
              : t(
                  `${dj} đang là DJ. Chỉ DJ được chuyển bài, bạn có thể xin.`,
                  `${dj} is the DJ. Only the DJ skips songs, but you can ask.`,
                  `지금 DJ는 ${dj} 님이에요. DJ만 곡을 넘길 수 있지만 요청할 수 있어요.`,
                )}
        </p>
      </div>
    </>
  )
}

function Queue({ s, act }: Props) {
  const { t } = useText()
  const list = useRef<HTMLOListElement>(null),
    tops = useRef(new Map<string, number>()),
    heading = useRef<HTMLHeadingElement>(null)
  const queue = inOrder(s.queue),
    more = library(s)
  // Songs slide to their new place when votes change the order.
  useLayoutEffect(() => {
    const next = new Map<string, number>()
    for (const row of list.current!.children as HTMLCollectionOf<HTMLElement>) {
      const id = row.dataset.id!,
        was = tops.current.get(id)
      next.set(id, row.offsetTop)
      if (was !== undefined && was !== row.offsetTop && !still() && row.animate)
        row.animate(
          [{ transform: `translateY(${was - row.offsetTop}px)` }, { transform: 'none' }],
          { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' },
        )
    }
    tops.current = next
  }, [s.queue])
  return (
    <section className="mt-queue">
      <h3 ref={heading} tabIndex={-1}>
        {t('Hàng đợi chung', 'Shared queue', '공유 대기열')}
      </h3>
      <ol ref={list}>
        {queue.map((q) => {
          const mine = q.votes.includes('you')
          return (
            <li key={q.track} data-id={q.track}>
              <img src={picture(q.track)} alt="" />
              <p>
                <b>{nameOf(q.track)}</b>
                <span>
                  {q.by === 'you'
                    ? t('Bạn thêm', 'Added by you', '내가 추가')
                    : t(
                        `${whoIs(t, q.by)} thêm`,
                        `Added by ${whoIs(t, q.by)}`,
                        `${whoIs(t, q.by)} 추가`,
                      )}
                </span>
              </p>
              <button
                aria-pressed={mine}
                aria-label={t(
                  `Bình chọn ${nameOf(q.track)}, đang có ${q.votes.length} phiếu`,
                  `Vote for ${nameOf(q.track)}, ${q.votes.length} so far`,
                  `${nameOf(q.track)}에 투표, 현재 ${q.votes.length}표`,
                )}
                onClick={() => act({ do: 'vote', track: q.track, by: 'you' })}
              >
                <Icon of="up" />
                {q.votes.length}
              </button>
            </li>
          )
        })}
      </ol>
      {more.length > 0 && (
        <>
          <h4>{t('Thêm bài', 'Add a song', '곡 추가')}</h4>
          <ul>
            {more.map((x) => (
              <li key={x.id}>
                <button
                  onClick={() => {
                    act({ do: 'add', track: x.id, by: 'you' })
                    heading.current?.focus({ preventScroll: true })
                  }}
                >
                  <img src={picture(x.id)} alt="" />
                  {x.name}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function Chat({ s, act, part }: Props & { part: string }) {
  const { t } = useText()
  const [text, write] = useState(''),
    log = useRef<HTMLDivElement>(null)
  const typing = s.todo[0]?.do === 'answer' ? s.todo[0].who : null
  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight)
  }, [s.chat, typing, s.queue.length, part])
  return (
    <section className="mt-chat">
      <h3>{t('Trò chuyện', 'Chat', '채팅')}</h3>
      <div className="mt-log" ref={log} tabIndex={0} role="log">
        {s.chat.map((m) => (
          <p key={m.id} data-you={m.who === 'you'}>
            {m.who !== 'you' && <img src={picture(m.who)} alt="" />}
            <span>
              <b>{whoIs(t, m.who)}</b>
              {spoken(t, m)}
            </span>
          </p>
        ))}
        {typing && (
          <p className="mt-typing">
            {t(
              `${whoIs(t, typing)} đang gõ`,
              `${whoIs(t, typing)} is typing`,
              `${whoIs(t, typing)} 님이 입력 중`,
            )}
          </p>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          act({ do: 'say', text })
          write('')
        }}
      >
        <input
          value={text}
          maxLength={200}
          onChange={(e) => write(e.target.value)}
          placeholder={t('Nhắn cho cả phòng', 'Message the room', '방에 메시지 보내기')}
          aria-label={t('Tin nhắn', 'Message', '메시지')}
        />
        <button className="mt-send">{t('Gửi', 'Send', '전송')}</button>
      </form>
    </section>
  )
}
