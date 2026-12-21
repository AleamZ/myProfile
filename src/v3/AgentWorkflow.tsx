import { useLang } from '../i18n/LanguageProvider'
import { Plus, GitPullRequest, SlidersHorizontal } from 'lucide-react'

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
      [
        'DeepSeek',
        'Gợi ý dữ liệu biên để kiểm thử. Mình loại các giả định không khớp với API.',
      ],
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
    review: '병합 전 제가 변경 사항을 검토하고 테스트를 실행한 뒤 브라우저에서 가입 과정을 확인합니다.',
    setup:
      'Hermes로 프로젝트 규칙과 검토 절차를 재사용하고 OpenChamber에서 프로젝트별 세션을 관리하며 변경 사항을 비교합니다.',
  },
}

export default function AgentWorkflow() {
  const { lang } = useLang()
  const t = copy[lang]
  return (
    <details id="ai-workflow" open={location.hash === '#ai-workflow'}>
      <summary>
        {t.title}
        <Plus size={19} aria-hidden />
      </summary>
      <div className="agent-flow">
        <div>{t.lead}</div>
        <strong>{t.example}</strong>
        <dl>
          {t.agents.map(([name, reason]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{reason}</dd>
            </div>
          ))}
        </dl>
        <div className="agent-note">
          <GitPullRequest size={17} aria-hidden />
          {t.review}
        </div>
        <div className="agent-note">
          <SlidersHorizontal size={17} aria-hidden />
          {t.setup}
        </div>
      </div>
    </details>
  )
}
