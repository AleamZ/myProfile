import { useLang } from '../i18n/LanguageProvider'
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { frameAt, cycle } from '../v3/dispatch'
import '../v3/workflow.css'
import { words as translate } from './catalog'

const copy = {
  vi: {
    title: 'Cách mình điều phối AI',
    lead: 'Mình đặt tiêu chí nghiệm thu. Claude Opus lập kế hoạch, phân việc cho các subagent và tổng hợp kết quả. Việc nhỏ mình giao trực tiếp để tiết kiệm thời gian.',
    example: 'Ví dụ khi làm form đăng ký',
    agents: [
      [
        'Codex',
        'Viết component và test theo mẫu có sẵn. Mình giới hạn các file được sửa để tránh thay đổi ngoài yêu cầu.',
      ],
      [
        'Gemini',
        'So ảnh với thiết kế để tìm lỗi bố cục. Ảnh tĩnh không cho thấy thứ tự Tab nên mình thử bằng bàn phím.',
      ],
      ['DeepSeek', 'Gợi ý dữ liệu biên để kiểm thử. Mình loại các giả định không khớp với API.'],
    ],
    review: 'Mình duyệt thay đổi, chạy test và thử luồng đăng ký trên trình duyệt trước khi merge.',
    setup:
      'Mình dùng Hermes để lưu quy ước và tái sử dụng checklist, OpenChamber để quản lý phiên và so sánh các bản sửa theo dự án.',
  },
  en: {
    title: 'How I coordinate AI agents',
    lead: 'I set the acceptance criteria. For multi-part features, Claude Opus plans the work, delegates to subagents and brings the results together. I assign small tasks directly to keep coordination time down.',
    example: 'Example from a sign-up form',
    agents: [
      [
        'Codex',
        'Builds components and tests using existing code patterns. I scope the edits to avoid unrelated changes.',
      ],
      [
        'Gemini',
        'Compares screenshots with the design to catch layout differences. I check tab order with a keyboard because a still image cannot show it.',
      ],
      [
        'DeepSeek',
        'Proposes edge cases for input validation. I check its assumptions against the API contract.',
      ],
    ],
    review: 'I review the diff, run tests and try the sign-up flow in a browser before merging.',
    setup:
      'I use Hermes to keep project conventions and reuse review steps. OpenChamber lets me organize sessions and compare changes by project.',
  },
  ko: {
    title: 'AI 에이전트 협업 방식',
    lead: '제가 완료 기준을 정하면 Claude Opus가 작업을 계획하고 하위 에이전트에 배분한 뒤 결과를 취합합니다. 작은 작업은 조율 시간을 줄이기 위해 직접 맡깁니다.',
    example: '회원가입 폼을 만드는 예시',
    agents: [
      [
        'Codex',
        '기존 코드 패턴에 맞춰 컴포넌트와 테스트를 작성합니다. 불필요한 변경을 막기 위해 수정 범위를 지정합니다.',
      ],
      [
        'Gemini',
        '화면과 디자인을 비교해 레이아웃 차이를 찾습니다. 이미지로 확인할 수 없는 탭 순서는 제가 키보드로 점검합니다.',
      ],
      [
        'DeepSeek',
        '입력값 검증의 경계 사례를 찾습니다. 제안에 담긴 가정이 API 명세와 맞는지 확인합니다.',
      ],
    ],
    review:
      '병합 전 제가 변경 사항을 검토하고 테스트를 실행한 뒤 브라우저에서 가입 과정을 확인합니다.',
    setup:
      'Hermes로 프로젝트 규칙과 검토 절차를 재사용하고 OpenChamber에서 프로젝트별 세션을 관리하며 변경 사항을 비교합니다.',
  },
}

const words = {
  vi: {
    parallel:
      'Codex viết form và test. Cùng lúc, Gemini so giao diện với thiết kế, còn DeepSeek tìm trường hợp biên như email có khoảng trắng.',
    returning:
      'Codex gửi bản sửa và test. Gemini báo các điểm lệch giao diện. DeepSeek trả danh sách ca kiểm thử. Opus đối chiếu từng kết quả với tiêu chí ban đầu.',
    steps: ['Giao việc', 'Chạy song song', 'Trả kết quả', 'Tổng hợp'],
    tasks: ['Code & test', 'So khớp UI', 'Dữ liệu biên'],
    results: ['Component + test', 'Lỗi bố cục', 'Ca kiểm thử'],
    status: ['Opus chia việc', '3 agent đang xử lý', 'Opus đã nhận', 'Chờ mình duyệt'],
    review: 'Claude Opus tổng hợp cả ba kết quả. ',
    pause: 'Tạm dừng',
    play: 'Tiếp tục',
    replay: 'Phát lại',
    hint: 'Chọn agent để xem vai trò',
    more: 'Cá nhân hóa với Hermes và OpenChamber',
  },
  en: {
    parallel:
      'Codex builds the form and tests. Meanwhile, Gemini compares the UI with the design and DeepSeek checks edge cases such as spaces in email addresses.',
    returning:
      'Codex returns a patch and tests, Gemini reports layout issues and DeepSeek sends test cases. Opus checks each result against the acceptance criteria.',
    steps: ['Delegate', 'Run in parallel', 'Return', 'Combine'],
    tasks: ['Code & tests', 'UI review', 'Edge cases'],
    results: ['Component + tests', 'Layout issues', 'Test cases'],
    status: ['Opus delegates', '3 agents working', 'Opus received', 'Ready for review'],
    review: 'Claude Opus combines the three outputs. ',
    pause: 'Pause',
    play: 'Resume',
    replay: 'Replay',
    hint: 'Select an agent to see its role',
    more: 'Personalize with Hermes and OpenChamber',
  },
  ko: {
    parallel:
      'Codex는 폼과 테스트를 작성하고, Gemini는 화면과 디자인을 비교하며, DeepSeek는 이메일 주소의 공백 같은 경계 사례를 찾습니다.',
    returning:
      'Codex는 코드와 테스트를, Gemini는 화면 차이를, DeepSeek는 테스트 사례를 전달합니다. Opus는 완료 기준에 맞춰 각 결과를 확인합니다.',
    steps: ['작업 배분', '병렬 처리', '결과 전달', '취합'],
    tasks: ['코드 및 테스트', 'UI 검토', '경계값'],
    results: ['컴포넌트와 테스트', '레이아웃 오류', '테스트 사례'],
    status: ['Opus 작업 배분', '에이전트 3개 작업 중', 'Opus 수신 완료', '검토 대기'],
    review: 'Claude Opus가 세 결과를 취합합니다. ',
    pause: '일시 정지',
    play: '계속',
    replay: '다시 보기',
    hint: '에이전트를 선택해 역할을 확인하세요',
    more: 'Hermes와 OpenChamber로 맞춤 설정',
  },
}
export default function AgentWorkflow({ paused, active }: { paused: boolean; active: boolean }) {
  const { lang } = useLang(),
    t = copy[lang],
    w = words[lang]
  const tr = translate(lang)
  const [job, change] = useState(0)
  const [approved, approve] = useState(false)
  const scenarios = [
    {
      title: tr('Form đăng ký', 'Sign-up form', '회원가입'),
      tasks: w.tasks,
      results: w.results,
      parallel: w.parallel,
      returning: w.returning,
      review: t.review,
      agents: t.agents,
    },
    {
      title: tr('Chống mua trùng', 'Duplicate orders', '중복 주문'),
      tasks: [
        tr('Khóa nút', 'Lock submit', '버튼 잠금'),
        tr('Trạng thái', 'UI states', '화면 상태'),
        tr('Gửi lại', 'Retries', '재시도'),
      ],
      results: [
        tr('Bản sửa', 'Patch', '패치'),
        tr('Phản hồi', 'Feedback', '피드백'),
        tr('Ca trùng', 'Duplicates', '중복 사례'),
      ],
      parallel: tr(
        'Codex khóa nút khi đang gửi. Gemini rà soát phản hồi trên mobile. DeepSeek mô phỏng hai lần nhấn liên tiếp.',
        'Codex guards submission. Gemini checks mobile feedback. DeepSeek models a double tap.',
        'Codex는 제출을 제어하고 Gemini는 모바일 표시를 확인하며 DeepSeek는 이중 탭을 검토합니다.',
      ),
      returning: tr(
        'Claude Opus đối chiếu bản sửa với ca mất kết nối và gửi lại.',
        'Claude Opus checks the patch against disconnect and retry cases.',
        'Claude Opus가 연결 중단 및 재시도를 검토합니다.',
      ),
      review: tr(
        'Tôi kiểm tra khi nào nút được mở lại và cách hệ thống xử lý đơn đã mua.',
        'I check when the button unlocks and how completed purchases are handled.',
        '버튼 해제 시점과 구매 완료 처리를 확인합니다.',
      ),
      agents: [
        [
          'Codex',
          tr(
            'Chặn nhấn lặp trong lúc chờ phản hồi.',
            'Prevent repeat clicks while pending.',
            '응답 대기 중 재클릭 방지',
          ),
        ],
        [
          'Gemini',
          tr(
            'Kiểm tra thông báo trên màn hình hẹp.',
            'Inspect feedback on narrow screens.',
            '좁은 화면에서 메시지 확인',
          ),
        ],
        [
          'DeepSeek',
          tr(
            'Liệt kê ca mất mạng khi mua.',
            'Enumerate interrupted purchase scenarios.',
            '구매 중 네트워크 오류 검토',
          ),
        ],
      ],
    },
  ]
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
