import './hoka.css'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { About, ProjectTabs, still, useSection, useText, type AppProps } from '../kit'
import Clip from './Clip'
import Film from './Film'
import { art, breed, ELEMENTS, found, keyOf, relation, type Parts } from './genes'
import { COLORS, DONE, OPEN, pond, type Slot, type State } from './pond'

const seal = (i: number) => '/projects/hoka/assets/Seal' + ELEMENTS[i] + '.webp'

export default function Hoka(props: AppProps) {
  return props.mini ? <Clip shown={props.shown} /> : <Pond {...props} />
}

// Around the ring each element feeds the next one. The star inside shows which counters which.
const RING = [0, 2, 1, 3, 4]
const place = (element: number) => {
  const angle = (RING.indexOf(element) * Math.PI * 2) / 5 - Math.PI / 2
  return [130 + 92 * Math.cos(angle), 126 + 92 * Math.sin(angle)]
}
function Wheel({ parents }: { parents: [number, number] }) {
  const { kind, from, to } = relation(...parents)
  const [ax, ay] = place(from),
    [bx, by] = place(to)
  const long = Math.hypot(bx - ax, by - ay) || 1,
    ux = (bx - ax) / long,
    uy = (by - ay) / long
  const x = bx - ux * 30,
    y = by - uy * 30
  return (
    <svg className="hk-wheel" viewBox="0 0 260 260" aria-hidden="true">
      <circle cx="130" cy="126" r="92" />
      <path d={'M' + [0, 1, 4, 2, 3].map((i) => place(i).join(' ')).join('L') + 'z'} />
      {kind !== 'same' && (
        <>
          <path className="on" d={`M${ax + ux * 28} ${ay + uy * 28}L${x} ${y}`} />
          <path
            className="on tip"
            d={`M${x - ux * 10 - uy * 8} ${y - uy * 10 + ux * 8}L${x} ${y}L${x - ux * 10 + uy * 8} ${y - uy * 10 - ux * 8}`}
          />
        </>
      )}
      {RING.map((i) => {
        const [cx, cy] = place(i)
        return (
          <g key={i} className={parents.includes(i) ? 'picked' : undefined}>
            <circle cx={cx} cy={cy} r="23" />
            <image href={seal(i)} x={cx - 14} y={cy - 14} width="28" height="28" />
          </g>
        )
      })}
    </svg>
  )
}

function Pond({ shown, go }: AppProps) {
  const { t } = useText()
  const [view, show] = useState<'use' | 'about'>('use'),
    [parents, setParents] = useState<[number, number]>([0, 3]),
    [child, setChild] = useState<Parts | null>(null),
    [busy, setBusy] = useState(false),
    [again, setAgain] = useState(false),
    [shelf, setShelf] = useState<Parts[]>([])
  const root = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null),
    water = useRef<HTMLDivElement>(null),
    front = useRef<HTMLCanvasElement>(null),
    father = useRef<HTMLDivElement>(null),
    mother = useRef<HTMLDivElement>(null),
    nest = useRef<HTMLDivElement>(null),
    list = useRef<HTMLUListElement>(null)
  const world = useRef<ReturnType<typeof pond> | null>(null),
    look = useRef({ x: 0, y: 0 }),
    egg = useRef<{ t: number; parts: Parts } | null>(null)
  const turn = (to: 'use' | 'about') => {
    show(to)
    root.current?.scrollTo(0, 0)
  }
  useSection(go, (section) => {
    turn(section === 'about' ? 'about' : 'use')
  })

  const hatched = (parts: Parts) => {
    const known = shelf.some((one) => keyOf(one) === keyOf(parts))
    setAgain(known)
    setChild(parts)
    if (!known) setShelf([...shelf, parts])
  }
  const paintOne = useRef<(dt: number) => void>(() => {})
  useEffect(() => {
    paintOne.current = (dt) => {
      if (!stage.current) return // the window is closing
      const now = egg.current
      if (now) {
        const before = now.t
        now.t += dt
        if (before < OPEN && now.t >= OPEN) hatched(now.parts)
        if (now.t >= DONE) {
          egg.current = null
          setBusy(false)
        }
      }
      // Slots are ordinary boxes in the layout, so the fish follow it at every window size.
      const area = stage.current!
      const slot = (el: HTMLElement): Slot => ({
        x: el.offsetLeft + el.offsetWidth / 2,
        y: el.offsetTop + el.offsetHeight / 2,
        w: Math.min(el.offsetWidth, el.offsetHeight * 1.7),
      })
      const state: State = {
        parents,
        child: now && now.t < OPEN ? now.parts : child,
        egg: now ? now.t : null,
        school: child ? shelf.filter((one) => keyOf(one) !== keyOf(child)) : shelf,
        slots: {
          father: slot(father.current!),
          mother: slot(mother.current!),
          nest: slot(nest.current!),
        },
        look: look.current,
        calm: still(),
      }
      if (area.offsetWidth) world.current?.frame(dt, state)
    }
  })
  const redraw = useCallback(() => {
    if (still()) requestAnimationFrame(() => paintOne.current(0))
  }, [])
  useEffect(() => {
    world.current = pond(water.current!, front.current!, redraw)
    return () => {
      world.current?.free()
      world.current = null
    }
  }, [redraw])
  // Without motion the pond is a picture, drawn again only when something in it changes.
  useEffect(redraw, [redraw, parents, child, shelf, view])
  const running = shown && view === 'use'
  useEffect(() => {
    if (!running || still()) return
    let frame = 0,
      seen = true,
      before = performance.now()
    const run = (time: number) => {
      frame = requestAnimationFrame(run)
      const dt = Math.min(0.05, (time - before) / 1000)
      before = time
      if (seen) paintOne.current(dt)
    }
    frame = requestAnimationFrame(run)
    const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting))
    watch.observe(stage.current!)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
    }
  }, [running])
  useEffect(() => {
    const row = list.current
    row?.scrollTo({ left: row.scrollWidth })
  }, [shelf.length])

  const name = [
    t('Kim', 'Metal', '금'),
    t('Mộc', 'Wood', '목'),
    t('Thủy', 'Water', '수'),
    t('Hỏa', 'Fire', '화'),
    t('Thổ', 'Earth', '토'),
  ]
  const part = [
    t('Đầu', 'Head', '머리'),
    t('Thân', 'Body', '몸통'),
    t('Vây', 'Fins', '지느러미'),
    t('Đuôi', 'Tail', '꼬리'),
  ]
  // Korean particles depend on how the word ends.
  const who = ['금이', '목이', '수가', '화가', '토가'],
    whom = ['금을', '목을', '수를', '화를', '토를']
  const { kind, from, to } = relation(...parents)
  const bond = {
    same: t(
      `Bố mẹ cùng hệ ${name[from]} nên cá con thuần chủng.`,
      `Both parents are ${name[from]}, so the young fish is pure.`,
      `부모가 모두 ${name[from]} 속성이라 순종이 태어납니다.`,
    ),
    feeds: t(
      `${name[from]} sinh ${name[to]}. Trong trận, đánh chiêu ${name[from]} rồi chiêu ${name[to]} thì chiêu sau thêm 10% Công.`,
      `${name[from]} feeds ${name[to]}. In battle, ${name[to]} skills used right after ${name[from]} skills gain 10% attack.`,
      `${who[from]} ${whom[to]} 돕습니다. 전투에서 ${name[from]} 기술 뒤에 ${name[to]} 기술을 쓰면 공격력이 10% 오릅니다.`,
    ),
    beats: t(
      `${name[from]} khắc ${name[to]}. Trong trận, chiêu ${name[from]} đánh vào thân ${name[to]} mạnh gấp 1,15 lần.`,
      `${name[from]} counters ${name[to]}. In battle, ${name[from]} skills hit ${name[to]} bodies 1.15 times as hard.`,
      `${who[from]} ${whom[to]} 이깁니다. 전투에서 ${name[from]} 기술은 ${name[to]} 몸통에 1.15배 피해를 줍니다.`,
    ),
  }[kind]
  const kinds = child ? child.filter((one, i) => child.indexOf(one) === i) : []
  const title =
    kinds.length > 1
      ? t(
          `Cá lai ${name[kinds[0]]} và ${name[kinds[1]]}`,
          `${name[kinds[0]]} and ${name[kinds[1]]} hybrid`,
          `${name[kinds[0]]}, ${name[kinds[1]]} 잡종`,
        )
      : child
        ? t(`Cá ${name[child[0]]}`, `${name[child[0]]} fish`, `${name[child[0]]} 물고기`)
        : t('Lai cá Ngũ Hành', 'Breed five-element fish', '오행 물고기 교배')
  const hatch = () => {
    if (busy) return
    const parts = breed(...parents, Math.random)
    if (still()) return hatched(parts)
    world.current?.prepare(parts)
    egg.current = { t: 0, parts }
    setBusy(true)
  }
  const choose = (side: 0 | 1, element: number) => {
    if (busy) return
    setParents(side ? [parents[0], element] : [element, parents[1]])
    setChild(null)
    setAgain(false)
  }
  const picker = (side: 0 | 1) => (
    <fieldset className="hk-pick" data-side={side}>
      <legend>{side ? t('Cá mẹ', 'Mother', '엄마') : t('Cá bố', 'Father', '아빠')}</legend>
      {ELEMENTS.map((id, i) => (
        <button
          key={id}
          aria-pressed={parents[side] === i}
          aria-disabled={busy}
          style={{ '--glow': COLORS[i] } as CSSProperties}
          onClick={() => choose(side, i)}
        >
          <img src={seal(i)} width="256" height="256" alt="" />
          {name[i]}
        </button>
      ))}
    </fieldset>
  )
  const pure = parents[0] === parents[1]
  const got = found(shelf, ...parents)
  return (
    <div className="hk hk-app" ref={root}>
      <div
        className="hk-pond"
        ref={stage}
        hidden={view === 'about'}
        data-busy={busy}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return
          const area = e.currentTarget.getBoundingClientRect()
          look.current = {
            x: (e.clientX - area.x) / area.width - 0.5,
            y: (e.clientY - area.y) / area.height - 0.5,
          }
        }}
        onPointerDown={(e: PointerEvent<HTMLElement>) => {
          if ((e.target as Element).closest('button')) return
          const area = e.currentTarget.getBoundingClientRect()
          world.current?.touch(e.clientX - area.x, e.clientY - area.y)
        }}
      >
        <div className="hk-water" ref={water} />
        <canvas ref={front} aria-hidden="true" />
        <div className="hk-slot father" ref={father} />
        <div className="hk-slot mother" ref={mother} />
        <div className="hk-slot nest" ref={nest}>
          {!child && !busy && <Wheel parents={parents} />}
        </div>
        {picker(0)}
        {picker(1)}
        <div className="hk-talk">
          <div role="status">
            <h2>
              {busy
                ? t('Trứng sắp nở', 'The egg is hatching', '알이 부화하고 있어요')
                : title + (again ? ' ' + t('(đã có)', '(seen before)', '(이미 있음)') : '')}
            </h2>
            <div>
              {child && !busy ? (
                <ul className="hk-parts">
                  {child.map((element, i) => (
                    <li key={i}>
                      <img src={seal(element)} width="256" height="256" alt="" />
                      <span>
                        {part[i]} <b>{name[element]}</b>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  {busy
                    ? t(
                        'Mỗi bộ phận sẽ giống bố hoặc mẹ, cơ hội ngang nhau.',
                        'Each part takes after the father or the mother, with even odds.',
                        '각 부위는 같은 확률로 아빠나 엄마를 닮습니다.',
                      )
                    : bond}
                </p>
              )}
            </div>
          </div>
          <button className="go hk-hatch" aria-disabled={busy} onClick={hatch}>
            {child && !busy
              ? t('Ấp trứng nữa', 'Hatch another egg', '알 하나 더 부화하기')
              : t('Ấp trứng', 'Hatch an egg', '알 부화하기')}
          </button>
        </div>
        <div className="hk-shelf">
          <h3>{t('Cá đã nở', 'Hatched fish', '부화한 물고기')}</h3>
          <p>
            {shelf.length === 0
              ? t(
                  'Chưa có con nào. Mỗi cặp khác hệ có 16 kiểu.',
                  'None yet. A mixed pair has 16 looks.',
                  '아직 없어요. 속성이 다른 한 쌍에는 16가지 모습이 있어요.',
                )
              : pure
                ? t(
                    `Cặp này có 1 kiểu, bạn có ${got}.`,
                    `This pair has 1 look, you have ${got}.`,
                    `이 쌍의 모습 1가지 중 ${got}가지`,
                  )
                : t(
                    `Cặp này có 16 kiểu, bạn có ${got}.`,
                    `This pair has 16 looks, you have ${got}.`,
                    `이 쌍의 모습 16가지 중 ${got}가지`,
                  )}
          </p>
          <ul ref={list}>
            {shelf.map((parts) => (
              <li key={keyOf(parts)}>
                <button
                  aria-pressed={!!child && keyOf(child) === keyOf(parts)}
                  aria-disabled={busy}
                  aria-label={part.map((one, i) => `${one} ${name[parts[i]]}`).join(', ')}
                  onClick={() => {
                    if (busy) return
                    setAgain(false)
                    // A fish is only shown between parents that could have it.
                    if (parts.some((p) => !parents.includes(p))) {
                      const kinds = [...new Set(parts)]
                      setParents([kinds[0], kinds[1] ?? kinds[0]])
                    }
                    setChild(parts)
                  }}
                >
                  <img src={art(parts)} alt="" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="hk-top">
        <ProjectTabs view={view} show={turn} use={t('Lai cá', 'Breed fish', '물고기 교배')} />
        {view === 'use' && (
          <p>
            {t(
              'Bản thử trên web, dùng hình và luật của game.',
              'A small web demo with the game’s art and rules.',
              '게임의 그림과 교배 규칙으로 만든 작은 웹 버전입니다.',
            )}
          </p>
        )}
      </div>
      {view === 'about' ? (
        <div className="hk-about">
          <About id="hoka">
            <figure>
              <img src="/work/hoka-care.webp" width="1440" height="665" loading="lazy" alt="" />
              <figcaption>
                {t(
                  'Màn chăm hồ trong game.',
                  'Caring for the pond in the game.',
                  '게임 속 연못 관리 화면.',
                )}
              </figcaption>
            </figure>
          </About>
        </div>
      ) : (
        <Film shown={shown} />
      )}
    </div>
  )
}
