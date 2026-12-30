import './hamlet.css'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { About, ProjectTabs, still, useSection, useText, type AppProps } from '../kit'
import {
  emptyLog,
  GENTLE,
  KINDS,
  NORMAL,
  press,
  record,
  rest,
  step,
  type Kind,
  type Trip,
} from './fishing'
import carp from './img/carp.webp'
import loach from './img/loach.webp'
import perch from './img/perch.webp'
import { lake } from './lake'
import Photos from './Photos'

const pictures: Record<Kind, string> = { perch, carp, loach }
type Feel = 'loose' | 'good' | 'tight'

export default function Hamlet({ shown, go }: AppProps) {
  const { t } = useText()
  const [view, show] = useState<'use' | 'about'>('use'),
    [phase, setPhase] = useState<Trip['phase']>('idle'),
    [last, setLast] = useState<Trip>(rest),
    [feel, setFeel] = useState<Feel>('good'),
    [fresh, setFresh] = useState(false),
    [log, setLog] = useState(emptyLog),
    [night, setNight] = useState(false),
    [gentle, setGentle] = useState(still)
  const root = useRef<HTMLDivElement>(null),
    scene = useRef<HTMLDivElement>(null),
    water = useRef<HTMLDivElement>(null),
    front = useRef<HTMLCanvasElement>(null),
    panel = useRef<HTMLElement>(null),
    needle = useRef<HTMLElement>(null),
    near = useRef<HTMLElement>(null)
  const trip = useRef<Trip>(rest()),
    holding = useRef(false),
    look = useRef({ x: 0, y: 0 }),
    world = useRef<ReturnType<typeof lake> | null>(null)
  const now = useRef({ log, night, gentle })
  useEffect(() => {
    now.current = { log, night, gentle }
  })
  const turn = (to: 'use' | 'about') => {
    show(to)
    root.current?.scrollTo(0, 0)
  }
  useSection(go, (section) => {
    turn(section === 'about' ? 'about' : 'use')
  })

  useEffect(() => {
    world.current = lake(water.current!, front.current!, pictures)
    return () => world.current?.free()
  }, [])
  const update = (next: Trip) => {
    const old = trip.current
    trip.current = next
    if (next.phase === old.phase) return
    setPhase(next.phase)
    if (next.phase === 'caught') {
      setFresh(!now.current.log[next.kind].count)
      setLog((all) => record(all, next))
    }
    if (next.phase === 'caught' || next.phase === 'lost') setLast(next)
  }
  const tick = useRef<(dt: number) => void>(() => {})
  useEffect(() => {
    tick.current = (dt) => {
      if (!panel.current) return // the window is closing
      const pace = now.current.gentle ? GENTLE : NORMAL
      update(step(trip.current, dt, holding.current, pace))
      const { tension, phase: at } = trip.current
      if (at === 'reel') {
        setFeel(tension < pace.zone[0] ? 'loose' : tension > pace.zone[1] ? 'tight' : 'good')
        if (needle.current) needle.current.style.left = tension * 100 + '%'
        if (near.current) near.current.style.transform = `scaleX(${trip.current.near})`
      }
      const cover = panel.current!,
        side = cover.offsetTop < 40 && cover.offsetLeft > 0,
        // On a phone held sideways the card takes half the water, so the rod moves over.
        low = side && cover.offsetHeight < 340 ? 200 : 0
      world.current?.frame(dt, {
        trip: trip.current,
        night: now.current.night,
        calm: still(),
        look: look.current,
        room: side ? cover.offsetLeft - low : water.current!.clientWidth,
      })
    }
  })
  const playing = shown && view === 'use'
  useEffect(() => {
    if (!playing) return
    let frame = 0,
      seen = true,
      before = performance.now()
    const run = (time: number) => {
      frame = requestAnimationFrame(run)
      const dt = Math.min(0.05, (time - before) / 1000)
      before = time
      if (seen) tick.current(dt)
    }
    frame = requestAnimationFrame(run)
    const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting))
    watch.observe(scene.current!)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      holding.current = false
    }
  }, [playing])

  const down = () => {
    holding.current = true
    update(press(trip.current, now.current.log, Math.random))
  }
  const up = () => (holding.current = false)
  useEffect(() => {
    if (!playing) return
    // Space works before anything is clicked, as long as this window is the one in front.
    const mine = (e: globalThis.KeyboardEvent) =>
      e.key === ' ' &&
      !e.repeat &&
      !!document.activeElement?.contains(root.current) &&
      !!root.current?.closest('[data-front="true"]')
    const start = (e: globalThis.KeyboardEvent) => {
      if (!mine(e)) return
      e.preventDefault()
      down()
    }
    const end = (e: globalThis.KeyboardEvent) => e.key === ' ' && up()
    addEventListener('keydown', start)
    addEventListener('keyup', end)
    return () => {
      removeEventListener('keydown', start)
      removeEventListener('keyup', end)
    }
  })
  const keys = {
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return
      e.preventDefault()
      if (!e.repeat) down()
    },
    onKeyUp: up,
    onBlur: up,
  }
  const touch = (e: PointerEvent<HTMLElement>) => {
    if (e.button || (e.target as Element).closest('button, .ht-book, .ht-top')) return
    const area = water.current!.getBoundingClientRect()
    world.current?.touch(e.clientX - area.x, e.clientY - area.y)
    if ((e.target as Element).closest('.ht-card')) return
    // A finger on calm water may only be scrolling past. The button below the lake casts the line.
    if (e.pointerType !== 'mouse' && !['bite', 'reel'].includes(trip.current.phase)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    down()
  }

  const names: Record<Kind, string> = {
    perch: t('Cá rô đồng', 'Climbing perch', '등목어'),
    carp: t('Cá diếc', 'Crucian carp', '붕어'),
    loach: t('Cá chạch đá', 'Stone loach', '종개'),
  }
  const label = {
    idle: t('Quăng cần', 'Cast the line', '낚싯대 던지기'),
    cast: t('Đợi phao chìm', 'Wait for the float', '찌를 기다리세요'),
    wait: t('Đợi phao chìm', 'Wait for the float', '찌를 기다리세요'),
    bite: t('Giật cần!', 'Pull now!', '지금 당기기!'),
    reel: t('Giữ để kéo', 'Hold to reel in', '눌러서 감기'),
    caught: t('Câu con nữa', 'Fish again', '한 마리 더'),
    lost: t('Quăng lại', 'Cast again', '다시 던지기'),
  }[phase]
  const why = {
    early: t(
      'Thu cần sớm, mất mồi rồi. Đợi phao chìm hẳn nhé.',
      'Too early, the bait is gone. Wait until the float goes under.',
      '너무 빨라 미끼를 잃었어요. 찌가 잠길 때까지 기다리세요.',
    ),
    late: t(
      'Cá nhả mồi rồi. Phao vừa chìm là bấm ngay.',
      'The fish let go. Press as soon as the float goes under.',
      '물고기가 놓았어요. 찌가 잠기면 바로 누르세요.',
    ),
    snap: t(
      'Kéo căng quá nên đứt dây. Thả nút khi vạch chạm vùng đỏ.',
      'The line snapped. Let go when the marker reaches red.',
      '줄이 끊어졌어요. 표시가 빨간 곳에 가면 손을 떼세요.',
    ),
    slack: t(
      'Dây chùng nên cá thoát mất. Giữ nút lâu hơn một chút.',
      'The line went slack and the fish got away. Hold a little longer.',
      '줄이 느슨해 물고기가 달아났어요. 조금 더 오래 누르세요.',
    ),
  }
  const full = KINDS.every((kind) => log[kind].count)
  const message =
    phase === 'idle'
      ? t(
          'Quăng cần, đợi phao đỏ chìm rồi bấm thật nhanh.',
          'Cast, wait for the red float to go under, then press fast.',
          '던진 뒤 빨간 찌가 잠기면 재빨리 누르세요.',
        )
      : phase === 'cast' || phase === 'wait'
        ? t(
            'Nhìn phao đỏ. Chưa bấm vội.',
            'Watch the red float. Not yet.',
            '빨간 찌를 보세요. 아직이에요.',
          )
        : phase === 'bite'
          ? t(
              'Phao chìm rồi, bấm ngay!',
              'It went under, press now!',
              '찌가 잠겼어요, 지금 누르세요!',
            )
          : phase === 'reel'
            ? {
                loose: t(
                  'Dây chùng quá, giữ nút.',
                  'Too loose, hold the button.',
                  '느슨해요, 누르고 계세요.',
                ),
                good: t(
                  'Vừa tay, giữ vạch trong vùng xanh.',
                  'Good, stay in the green.',
                  '좋아요, 초록 구간을 지키세요.',
                ),
                tight: t(
                  'Căng quá, thả nút ra.',
                  'Too tight, let go.',
                  '너무 팽팽해요, 손을 떼세요.',
                ),
              }[feel]
            : phase === 'lost'
              ? why[last.why!]
              : full && fresh
                ? t(
                    'Đủ ba loài trong sổ rồi. Câu giỏi quá!',
                    'All three kinds are in the journal. Well done!',
                    '세 종류를 모두 기록했어요. 훌륭해요!',
                  )
                : fresh
                  ? t(
                      'Loài mới, đã ghi vào sổ cá.',
                      'A new kind, now in your journal.',
                      '새로운 종류를 도감에 기록했어요.',
                    )
                  : t(
                      'Thêm một con vào sổ cá.',
                      'One more for the journal.',
                      '도감에 한 마리 더 기록했어요.',
                    )
  const pace = gentle ? GENTLE : NORMAL
  return (
    <div className="ht" ref={root} data-view={view}>
      <div
        className="ht-game"
        ref={scene}
        hidden={view === 'about'}
        data-phase={phase}
        data-night={night}
        onPointerDown={touch}
        onPointerUp={up}
        onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return
          const area = e.currentTarget.getBoundingClientRect()
          look.current = {
            x: (e.clientX - area.x) / area.width - 0.5,
            y: (e.clientY - area.y) / area.height - 0.5,
          }
        }}
      >
        <div className="ht-scene">
          <div className="ht-water" ref={water} />
          <canvas ref={front} aria-hidden="true" />
          <div className="ht-card">
            {phase === 'caught' && (
              <figure>
                <img src={pictures[last.kind]} alt="" />
              </figure>
            )}
            <div>
              <h2 className={phase === 'reel' ? 'heard' : undefined}>
                {phase === 'caught'
                  ? `${names[last.kind]}, ${last.grams}\u00a0g`
                  : t('Thả câu ở hồ Stillmere', 'Fishing on Lake Stillmere', '스틸미어 호수 낚시')}
              </h2>
              <p role="status">{message}</p>
            </div>
            {phase === 'reel' && (
              <div className="ht-pull" aria-hidden="true">
                <span>
                  <i
                    style={{
                      left: pace.zone[0] * 100 + '%',
                      right: 100 - pace.zone[1] * 100 + '%',
                    }}
                  />
                  <b ref={needle} style={{ left: '50%' }} />
                </span>
                <small>
                  {t('Cá vào gần', 'Fish coming in', '물고기까지')}
                  <u>
                    <i ref={near} />
                  </u>
                </small>
              </div>
            )}
            <button
              className="go ht-act"
              {...keys}
              onPointerDown={(e) => {
                if (e.button) return
                e.currentTarget.setPointerCapture(e.pointerId)
                down()
              }}
              onPointerUp={up}
              onPointerCancel={up}
              // Screen readers and voice control send a click with no pointer or key before it.
              onClick={(e) => {
                if (e.detail || holding.current) return
                down()
                setTimeout(up, 250)
              }}
            >
              {label}
            </button>
          </div>
        </div>
        <aside className="ht-book" ref={panel} aria-labelledby="ht-book">
          <h3 id="ht-book">{t('Sổ cá', 'Fish journal', '물고기 도감')}</h3>
          <ul>
            {KINDS.map((kind) => (
              <li key={kind} data-got={log[kind].count > 0}>
                <img src={pictures[kind]} alt="" />
                <b>
                  {log[kind].count
                    ? names[kind]
                    : t('Chưa câu được', 'Not caught yet', '아직 못 잡음')}
                </b>
                {log[kind].count > 0 && (
                  <span>
                    {t(
                      `${log[kind].count} con, nặng nhất ${log[kind].best} g`,
                      `${log[kind].count} caught, best ${log[kind].best} g`,
                      `${log[kind].count}마리, 최고 ${log[kind].best} g`,
                    )}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p>
            {t(
              'Trò nhỏ tôi làm riêng cho trang này, lấy cảm hứng từ game. Số liệu là dữ liệu mẫu.',
              'A small game I made for this site, inspired by the real one. Numbers are sample data.',
              '실제 게임에서 영감을 받아 이 사이트용으로 만든 작은 게임입니다. 숫자는 예시입니다.',
            )}
          </p>
        </aside>
      </div>
      <div className="ht-top">
        <ProjectTabs view={view} show={turn} use={t('Câu cá', 'Go fishing', '낚시하기')} />
        {view === 'use' && (
          <>
            <button className="ht-set" aria-pressed={night} onClick={() => setNight(!night)}>
              {t('Ban đêm', 'Night', '밤')}
            </button>
            <button className="ht-set" aria-pressed={gentle} onClick={() => setGentle(!gentle)}>
              {t('Nhịp chậm', 'Easy pace', '느린 속도')}
            </button>
          </>
        )}
      </div>
      {view === 'about' ? (
        <div className="ht-about">
          <About id="hamlet">
            <figure>
              <img
                src="/projects/hamlet/assets/gallery/plaza.webp"
                width="1360"
                height="570"
                loading="lazy"
                alt=""
              />
              <figcaption>
                {t(
                  'Hai người bạn gặp nhau ở quảng trường Làng Bờ Liễu.',
                  'Two friends meet in the village square.',
                  '마을 광장에서 만난 두 친구.',
                )}
              </figcaption>
            </figure>
          </About>
        </div>
      ) : (
        <Photos shown={shown} />
      )}
    </div>
  )
}
