import { useLang } from '../i18n/LanguageProvider'
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { frameAt, cycle } from '../v3/dispatch'
import '../v3/workflow.css'
import { words as translate } from './catalog'
import { copy, words, examples } from './workflowText'

export default function AgentWorkflow({ paused, active }: { paused: boolean; active: boolean }) {
  const { lang } = useLang(),
    t = copy[lang],
    w = words[lang]
  const tr = translate(lang)
  const [job, change] = useState(0)
  const [approved, approve] = useState(false)
  const scenarios = examples(lang)
  const scenario = scenarios[job]
  const [selected, select] = useState(-1)
  const [hold, stop] = useState(false)
  const [state, set] = useState(() => frameAt(0))
  const board = useRef<HTMLDivElement>(null)
  const clock = useRef(0)
  const paint = useRef<((seconds: number, selected: number) => void) | null>(null)
  const index = useRef(-1)
  const running = active && !paused && !hold && !approved
  useEffect(() => {
    const el = board.current!
    let gone = false,
      free: (() => void) | undefined
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        import('../v3/dispatchScene')
          .then(async ({ drawBoard }) => {
            if (gone) return
            const diagram = await drawBoard(el)
            if (gone) {
              diagram.dispose()
              return
            }
            paint.current = diagram.draw
            free = diagram.dispose
            diagram.draw(clock.current, index.current)
          })
          .catch(() => el.classList.add('simple'))
      },
      { rootMargin: '450px' },
    )
    watch.observe(el)
    return () => {
      gone = true
      watch.disconnect()
      free?.()
      paint.current = null
    }
  }, [])
  useEffect(() => {
    index.current = selected
    paint.current?.(clock.current, selected)
  }, [selected])
  useEffect(() => {
    if (!running) return
    let id = 0,
      last = performance.now()
    const tick = (now: number) => {
      id = requestAnimationFrame(tick)
      if (document.hidden || now - last < 30) return
      const before = frameAt(clock.current)
      clock.current = (clock.current + Math.min(0.16, (now - last) / 1000)) % cycle
      last = now
      if (clock.current >= 12 || clock.current < before.time) {
        seek(12, true)
        return
      }
      const current = frameAt(clock.current)
      if (current.phase !== before.phase || current.count !== before.count) set(current)
      paint.current?.(clock.current, index.current)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running])
  function seek(seconds: number, freeze: boolean) {
    approve(false)
    clock.current = seconds
    set(frameAt(seconds))
    select(-1)
    stop(freeze)
    paint.current?.(seconds, -1)
  }
  const { phase, count } = state
  const descriptions = [t.lead, scenario.parallel, scenario.returning, w.review + scenario.review]
  return (
    <section id="ai-workflow">
      <div className="copy">
        <div className="flow-intro">
          <div className="kicker">
            {tr('Mô phỏng quy trình', 'Workflow simulation', '워크플로 시뮬레이션')}
          </div>
          <h2>
            {t.title}
            <em>.</em>
          </h2>
        </div>
        <div className="flow-board" ref={board}>
          <canvas aria-hidden="true" />
          <svg
            className="wires"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {[16, 50, 84].map((x) => (
              <path
                key={x}
                d={'M50 29 C50 49 ' + x + ' 40 ' + x + ' 73'}
                stroke="currentColor"
                strokeWidth=".5"
                fill="none"
              />
            ))}
          </svg>
          <button className="lead-node" aria-pressed={selected < 0} onClick={() => select(-1)}>
            Claude Opus
            <small>
              {approved ? tr('Đã duyệt', 'Approved', '승인됨') : w.status[phase]}
              {phase >= 2 ? ' · ' + count + '/3' : ''}
            </small>
          </button>
          {t.agents.map(([name], i) => (
            <button
              key={name}
              className="worker-node"
              style={{ left: 16 + 34 * i + '%' }}
              aria-pressed={selected === i}
              onClick={() => select(selected === i ? -1 : i)}
            >
              {name}
              <small>{phase >= 2 ? scenario.results[i] : scenario.tasks[i]}</small>
            </button>
          ))}
          <div className="flow-hint">{w.hint}</div>
        </div>
        <div className="flow-info">
          <div className="scenario-choices">
            {scenarios.map((item, n) => (
              <button
                key={item.title}
                aria-pressed={n === job}
                onClick={() => {
                  change(n)
                  seek(0, false)
                }}
              >
                {item.title}
              </button>
            ))}
          </div>
          <div className="flow-steps">
            {w.steps.map((label, i) => (
              <button
                key={label}
                aria-current={i === phase ? 'step' : undefined}
                onClick={() => seek([1.8, 5, 9.45, 12][i], true)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flow-desc">
            {selected < 0 ? (
              descriptions[phase]
            ) : (
              <>
                <strong>{scenario.agents[selected][0]} </strong>
                {scenario.agents[selected][1]}
              </>
            )}
          </div>
          <div className="flow-tools">
            {phase === 3 ? (
              <button className="approve" disabled={approved} onClick={() => approve(true)}>
                {approved
                  ? tr('Đã duyệt mô phỏng ✓', 'Simulation approved ✓', '승인 완료 ✓')
                  : tr('Duyệt kết quả', 'Approve result', '결과 승인')}
              </button>
            ) : (
              !paused && (
                <button onClick={() => stop(!hold)}>
                  {hold ? <Play size={16} /> : <Pause size={16} />}
                  {hold ? w.play : w.pause}
                </button>
              )
            )}
            <button onClick={() => seek(0, false)}>
              <RotateCcw size={16} />
              {w.replay}
            </button>
          </div>
          <details>
            <summary>
              <SlidersHorizontal size={16} />
              {w.more}
            </summary>
            {t.setup}
          </details>
        </div>
      </div>
    </section>
  )
}
