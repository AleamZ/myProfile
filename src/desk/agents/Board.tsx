import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import claude from '../../v3/logos/claude-color.svg'
import codex from '../../v3/logos/codex-color.svg'
import deepseek from '../../v3/logos/deepseek-color.svg'
import gemini from '../../v3/logos/gemini-color.svg'
import { useText } from '../kit'
import { along, lasts, papers, received, wire, work, type Leg, type Stage } from './flow'

const logos = [codex, gemini, deepseek]
const box = (el: HTMLElement) => ({
  x: el.offsetLeft,
  y: el.offsetTop,
  w: el.offsetWidth,
  h: el.offsetHeight,
})
/** From the edge of one card to the edge of the next, beside it or below it. */
function join(a: HTMLElement, b: HTMLElement, across: boolean): Leg {
  const p = box(a),
    q = box(b)
  return across
    ? { from: [p.x + p.w, p.y + p.h / 2], to: [q.x, q.y + q.h / 2], across }
    : { from: [p.x + p.w / 2, p.y + p.h], to: [q.x + q.w / 2, q.y], across }
}

export default function Board({
  task,
  stage,
  playing,
  done,
  children,
}: {
  task: { tasks: string[]; results: string[]; agents: string[][] }
  stage: Stage
  playing: boolean
  done: () => void
  children: ReactNode
}) {
  const { t } = useText()
  const board = useRef<HTMLDivElement>(null),
    clock = useRef(0),
    finish = useRef(done)
  const [legs, lay] = useState<Leg[]>([]),
    [count, tally] = useState(0)

  useLayoutEffect(() => {
    const el = board.current!
    const measure = () => {
      const [owner, opus, ...agents] = [...el.querySelectorAll<HTMLElement>('[data-node]')]
      // Agents stand in a column on a wide board and in a row on a narrow one.
      const column = agents[0].offsetLeft === agents[1].offsetLeft
      lay([join(owner, opus, false), ...agents.map((agent) => join(opus, agent, column))])
    }
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    // Texts change the size of a card, and so where its line should end.
    el.querySelectorAll('[data-node]').forEach((node) => watch.observe(node))
    return () => watch.disconnect()
  }, [])
  // Moves everything without rendering, sixty times a second.
  const paint = useRef<(p: number) => void>(() => {})
  useLayoutEffect(() => {
    finish.current = done
    paint.current = (p) => {
      const el = board.current
      if (!el) return // the window is closing
      const at = papers(stage, p)
      el.querySelectorAll<HTMLElement>('.ag-paper').forEach((paper, i) => {
        const t = at[i]
        paper.style.visibility = t === null || !legs[i] ? 'hidden' : 'visible'
        if (t === null || !legs[i]) return
        const [x, y] = along(legs[i], t)
        // A paper is wider than a card on a phone, so it is kept inside the board.
        const half = paper.offsetWidth / 2 + 4
        const safe = Math.min(Math.max(x, half), el.clientWidth - half)
        paper.style.transform = `translate(${safe}px, ${y}px) translate(-50%, -50%)`
      })
      const progress = work(stage, p)
      el.querySelectorAll<HTMLElement>('.ag-agent').forEach((agent, i) => {
        agent.style.setProperty('--p', String(progress[i]))
        agent.dataset.busy = String(progress[i] > 0 && progress[i] < 1)
        agent.dataset.ready = String(progress[i] === 1)
      })
      tally(received(stage, p))
    }
    paint.current(clock.current)
  })
  const last = useRef(stage)
  useLayoutEffect(() => {
    if (last.current === stage && playing) return
    // A stage that is not playing is shown half way, where its papers are on their lines.
    if (last.current !== stage) clock.current = playing ? 0 : stage === 1 ? 0.74 : 0.68
    last.current = stage
    paint.current(clock.current)
  }, [stage, playing])
  useEffect(() => {
    if (!playing || !lasts[stage]) return
    let frame = 0,
      before = 0
    const tick = (now: number) => {
      clock.current += before ? Math.min(60, now - before) / lasts[stage] : 0
      before = now
      if (clock.current >= 1) return finish.current()
      paint.current(clock.current)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, stage])

  const back = stage > 2
  const opus = [
    t('Chờ yêu cầu', 'Waiting for the brief', '요청 대기'),
    t('Đang chia việc', 'Splitting the work', '작업 배분 중'),
    t('Đang chờ kết quả', 'Waiting for results', '결과 대기 중'),
    t(`Đã nhận ${count}/3 kết quả`, `${count} of 3 results in`, `결과 ${count}/3 수신`),
    t('Đang tổng hợp', 'Combining the results', '결과 취합 중'),
    t('Đã giao bản tổng hợp', 'Handed over', '전달 완료'),
    t('Đã giao bản tổng hợp', 'Handed over', '전달 완료'),
  ][stage]
  return (
    <div className="ag-board" ref={board} data-stage={stage} data-playing={playing}>
      <svg aria-hidden="true">
        {legs.map((leg, i) => (
          <path
            key={i}
            d={wire(leg)}
            data-live={i ? stage === 1 || stage === 3 : stage === 1 || stage === 4}
            data-back={back}
          />
        ))}
      </svg>
      <div className="ag-you" data-node data-turn={stage === 5}>
        <img src="/portrait.png" width="145" height="193" alt="" />
        <div>
          <b>
            {stage === 5 ? t('Đến lượt bạn', 'Your turn', '검토할 차례') : t('Tôi', 'Me', '나')}
          </b>
          <span>
            {stage === 6
              ? t('Đã duyệt', 'Approved', '승인함')
              : stage === 5
                ? t('Có việc chờ duyệt', 'Ready for review', '검토 대기')
                : t('Ra yêu cầu và duyệt', 'I brief and review', '요청하고 검토')}
          </span>
        </div>
      </div>
      <div className="ag-opus" data-node data-busy={stage === 1 || stage === 4}>
        <img src={claude} width="44" height="44" alt="" />
        <b>Claude Opus</b>
        <span>{opus}</span>
        <i aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <i key={i} data-in={count > i} />
          ))}
        </i>
      </div>
      <ul>
        {task.agents.map(([name, role], i) => (
          <li key={name} className="ag-agent" data-node>
            <img src={logos[i]} width="34" height="34" alt="" />
            <div className="ag-who">
              <b>{name}</b>
              <span className="ag-task">{task.tasks[i]}</span>
              <span className="ag-result">{task.results[i]}</span>
            </div>
            <Work kind={i} />
            <p>{role}</p>
          </li>
        ))}
      </ul>
      {[
        back ? t('Bản tổng hợp', 'Combined result', '취합본') : t('Yêu cầu', 'Brief', '요청'),
        ...(back ? task.results : task.tasks),
      ].map((text, i) => (
        <span key={i} className="ag-paper" data-back={back} aria-hidden="true">
          {text}
        </span>
      ))}
      {children}
    </div>
  )
}

/** What each agent is busy with: writing code, comparing two screens, going through cases. */
function Work({ kind }: { kind: number }) {
  return (
    <svg className="ag-work" data-kind={kind} viewBox="0 0 220 50" aria-hidden="true">
      {kind === 0 &&
        [
          [0, 86],
          [14, 128],
          [14, 74],
          [28, 150],
          [0, 40],
        ].map(([x, width], i) => (
          <rect
            key={i}
            x={x}
            y={i * 10.5}
            width={width}
            height="6"
            rx="3"
            style={{ '--i': i } as React.CSSProperties}
          />
        ))}
      {kind === 1 &&
        [0, 118].map((x) => (
          <g key={x} transform={`translate(${x})`}>
            <rect className="ag-frame" x="1" y="1" width="100" height="48" rx="5" />
            <rect x="10" y="9" width="44" height="6" rx="3" />
            <rect x="10" y="21" width="82" height="7" rx="3" />
            <rect
              className={x ? 'ag-off' : ''}
              x={x ? 24 : 10}
              y="34"
              width="34"
              height="8"
              rx="4"
            />
          </g>
        ))}
      {kind === 1 && <path className="ag-scan" d="M0 0v50" />}
      {kind === 2 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <g
            key={i}
            transform={`translate(${(i % 3) * 74} ${i > 2 ? 27 : 0})`}
            style={{ '--i': i } as React.CSSProperties}
          >
            <rect className="ag-frame" x="1" y="1" width="66" height="21" rx="5" />
            <rect x="25" y="8.5" width={[34, 22, 30, 26, 34, 18][i]} height="6" rx="3" />
            <path d="M8 11.5l4 4 7-8" />
          </g>
        ))}
    </svg>
  )
}
