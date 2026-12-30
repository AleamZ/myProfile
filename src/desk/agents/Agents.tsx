import './agents.css'
import { useLayoutEffect, useRef, useState } from 'react'
import { copy, examples, words } from '../../v6/workflowText'
import { Sample, still, useText, type AppProps } from '../kit'
import Board from './Board'
import type { Stage } from './flow'

export default function Agents({ shown }: AppProps) {
  const { lang, t } = useText()
  // The shared texts were written for a page where I speak more casually.
  const own = (text: string) =>
    lang === 'vi' ? text.replace(/Mình/g, 'Tôi').replace(/mình/g, 'tôi') : text
  const w = words[lang],
    all = examples(lang)
  const [at, choose] = useState(0),
    [stage, setStage] = useState<Stage>(0),
    [playing, play] = useState(false),
    [ticked, tick] = useState<number[]>([])
  const root = useRef<HTMLDivElement>(null),
    refocus = useRef(false)
  const task = all[at]
  const move = (to: Stage, run: boolean) => {
    // The button just used may be gone at the next stage. Focus then goes to that stage's title.
    refocus.current = !!document.activeElement?.closest('.ag-act')
    setStage(to)
    play(run && !still() && to < 5)
    if (to < 6) tick([])
  }
  useLayoutEffect(() => {
    if (!stage) return
    const el = root.current!,
      step = el.querySelector<HTMLElement>('.ag-steps [aria-current]')!
    if (stage > 4 && refocus.current) step.querySelector('h3')!.focus({ preventScroll: true })
    // On a phone everything is one column. The board moves to the top so its story fits below it.
    const column = getComputedStyle(el.firstElementChild!).display === 'contents'
    if (column && stage < 5) el.scrollTop = el.querySelector<HTMLElement>('.ag-board')!.offsetTop
    else {
      const to = column ? step.querySelector('.ag-now')! : step
      to.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' })
    }
  }, [stage])
  const steps = [
    [w.steps[0], own(copy[lang].lead)],
    [w.steps[1], task.parallel],
    [w.steps[2], task.returning],
    [w.steps[3], w.review],
    [t('Bạn duyệt', 'You review', '직접 검토'), own(task.review)],
  ]
  const checks = at
    ? [
        t('Nút mở lại đúng lúc', 'The button unlocks at the right time', '버튼이 제때 다시 열림'),
        t(
          'Đơn đã mua không bị gửi lại',
          'A completed order is not sent again',
          '완료된 주문은 다시 전송되지 않음',
        ),
      ]
    : [
        t('Đã đọc phần code thay đổi', 'I read the changes', '변경 사항 검토'),
        t('Đã chạy test', 'I ran the tests', '테스트 실행'),
        t(
          'Đã thử đăng ký trên trình duyệt',
          'I tried signing up in a browser',
          '브라우저에서 가입 확인',
        ),
      ]
  const now = Math.min(stage, 5) - 1
  const main = () => {
    if (stage === 0) move(1, true)
    else if (stage === 5) move(6, false)
    else if (stage === 6) {
      choose(1 - at)
      move(1, true)
    } else if (still()) move((stage + 1) as Stage, false)
    else play(!playing)
  }
  return (
    <div className="ag" ref={root}>
      <div className="ag-side">
        <h2>{t('Tôi làm việc với AI thế nào', 'How I work with AI', 'AI와 일하는 방식')}</h2>
        <p className="ag-lead">
          {t(
            'Chọn một việc rồi bấm Bắt đầu. Cuối cùng bạn vào vai tôi để duyệt.',
            'Pick a task and press Start. At the end you take my place and review it.',
            '작업을 고르고 시작을 누르세요. 마지막에는 저를 대신해 검토합니다.',
          )}
        </p>
        <div className="views" role="group" aria-label={t('Việc mẫu', 'Example task', '예시 작업')}>
          {all.map((one, i) => (
            <button
              key={i}
              aria-pressed={at === i}
              onClick={() => {
                choose(i)
                move(0, false)
              }}
            >
              {one.title}
            </button>
          ))}
        </div>
        <ol className="ag-steps">
          {steps.map(([name, text], i) => (
            <li key={i} data-past={stage > i + 1} aria-current={now === i ? 'step' : undefined}>
              <button className="ag-jump" onClick={() => move((i + 1) as Stage, false)}>
                <h3 tabIndex={-1}>{name}</h3>
              </button>
              {now === i && (
                <div className="ag-now">
                  <p>{text}</p>
                  {i === 1 && (
                    <dl>
                      {task.agents.map(([agent, role]) => (
                        <div key={agent}>
                          <dt>{agent}</dt>
                          <dd>{own(role)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {i === 4 && stage === 5 && (
                    <div className="ag-owner">
                      {checks.map((check, k) => (
                        <label key={check}>
                          <input
                            type="checkbox"
                            checked={ticked.includes(k)}
                            onChange={() =>
                              tick(
                                ticked.includes(k) ? ticked.filter((n) => n !== k) : [...ticked, k],
                              )
                            }
                          />
                          {check}
                        </label>
                      ))}
                      {ticked.length < checks.length && (
                        <p>
                          {t(
                            'Đánh dấu đủ các mục để duyệt.',
                            'Tick every item to approve.',
                            '모든 항목을 확인하면 승인할 수 있습니다.',
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
        <p className="heard" role="status">
          {now >= 0 && stage < 6 && steps[now][0]}
        </p>
        {stage === 6 && (
          <p className="ag-done" role="status">
            {t(
              'Bạn đã duyệt. Khi làm thật, đến lúc này tôi mới gộp code.',
              'Approved. In real work, I merge the code only at this point.',
              '승인했습니다. 실제 작업에서는 이때 코드를 병합합니다.',
            )}
          </p>
        )}
        {/* Always the same two buttons, so keyboard focus stays where it was from stage to stage. */}
        <div className="ag-act">
          <button
            className="go"
            disabled={stage === 5 && ticked.length < checks.length}
            onClick={main}
          >
            {stage === 0
              ? t('Bắt đầu', 'Start', '시작')
              : stage === 5
                ? t('Duyệt', 'Approve', '승인')
                : stage === 6
                  ? t('Thử việc khác', 'Try the other task', '다른 작업 보기')
                  : still()
                    ? t('Bước tiếp', 'Next step', '다음 단계')
                    : playing
                      ? w.pause
                      : w.play}
          </button>
          {stage > 0 && (stage > 4 || !still()) && (
            <button
              className="go light"
              onClick={() => (stage > 4 ? move(1, true) : move((stage + 1) as Stage, false))}
            >
              {stage > 4
                ? t('Xem lại', 'Watch again', '다시 보기')
                : t('Bước tiếp', 'Next step', '다음 단계')}
            </button>
          )}
        </div>
        <details>
          <summary>{t('Công cụ tôi dùng thêm', 'Other tools I use', '함께 쓰는 도구')}</summary>
          <p>{own(copy[lang].setup)}</p>
        </details>
      </div>
      <Board
        task={{ ...task, agents: task.agents.map(([name, role]) => [name, own(role)]) }}
        stage={stage}
        playing={playing && shown}
        done={() => move((stage + 1) as Stage, true)}
      >
        <Sample />
      </Board>
    </div>
  )
}
