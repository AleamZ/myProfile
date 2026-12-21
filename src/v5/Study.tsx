import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { works, words } from './catalog'
import type { Lang } from '../i18n/lang'

function studies(lang: Lang) {
  const t = words(lang)
  return [
    {
      flow: ['Test builder', 'API / Browser', 'DB assertion', 'Team sync'],
      problem: t(
        'Làm sao để người kiểm thử đối chiếu phản hồi API với dữ liệu lưu trong hệ thống mà không viết script?',
        'How can a tester compare an API response with a stored record without scripting?',
        '스크립트 없이 API 응답과 저장된 데이터를 어떻게 비교할까요?',
      ),
      solution: t(
        'Giao diện tách phần tạo bước kiểm thử, chạy và đối chiếu kết quả. Người dùng chuẩn bị kịch bản trên máy rồi đồng bộ với nhóm.',
        'The UI separates authoring, execution and assertions. Testers prepare scenarios locally and sync them to the team.',
        '테스트 작성과 실행, 검증을 분리하고 로컬 시나리오를 팀과 동기화합니다.',
      ),
      impact: t(
        'Tester có thể kiểm tra cùng một luồng qua trình duyệt, API và cơ sở dữ liệu.',
        'Testers can follow one workflow across the browser, API and database.',
        '브라우저와 API, 데이터베이스를 하나의 흐름에서 확인합니다.',
      ),
    },
    {
      image: '/work/hamlet-village.webp',
      flow: ['Unity', 'Trailer', 'Village gallery', 'Activities'],
      problem: t(
        'Làm sao để người chơi hình dung cuộc sống trong làng trước khi vào game?',
        'How can players get a feel for village life before entering the game?',
        '게임에 들어가기 전에 마을 생활을 어떻게 전달할까요?',
      ),
      solution: t(
        'Kết hợp trailer với thư viện ảnh và cho người xem chọn từng hoạt động ở hồ Stillmere.',
        'Pair a trailer with a gallery and let visitors select individual lakeside activities.',
        '트레일러와 갤러리에서 호숫가 활동을 직접 선택하도록 구성했습니다.',
      ),
      impact: t(
        'Người xem có thể khám phá hoạt động câu cá và xây nhà ngay trên web.',
        'Visitors can preview fishing and building directly on the web.',
        '웹에서 낚시와 집 짓기를 미리 살펴볼 수 있습니다.',
      ),
    },
    {
      image: '/work/hoka-battle.webp',
      flow: ['Unity', 'Elements', 'Breeding', 'Battle'],
      problem: t(
        'Năm hệ cá, lai tạo và chiến đấu có thể khiến người mới khó hình dung cách chơi.',
        'Five elements, breeding and combat can be hard to understand at once.',
        '다섯 속성과 교배, 전투를 한 번에 이해하기 어렵습니다.',
      ),
      solution: t(
        'Tách từng hệ cá thành lựa chọn tương tác. Cho xem giống lai và cách chăm sóc trước khi giới thiệu chiến đấu.',
        'Separate the elements into interactive choices. Show hybrids and pond care before introducing combat.',
        '속성을 직접 고르게 하고 교배와 연못 관리를 전투 전에 보여 줍니다.',
      ),
      impact: t(
        'Người chơi có thể xem trước các giống cá và tìm hiểu cách chuẩn bị đội hình.',
        'Players can preview hybrids and explore team preparation.',
        '교배 결과와 팀 구성을 미리 확인할 수 있습니다.',
      ),
    },
    {
      flow: ['Next.js', 'Room', 'Supabase', 'Queue / Chat'],
      problem: t(
        'Một phòng có nhiều người nghe nhưng chỉ có một hàng đợi chung.',
        'A room has many listeners but one shared queue.',
        '여러 청취자가 대기열 하나를 공유합니다.',
      ),
      solution: t(
        'Giao diện phòng kết hợp hàng đợi YouTube, quyền DJ và trò chuyện trực tiếp với Supabase.',
        'The room combines a shared YouTube queue, DJ controls and live chat using Supabase.',
        'Supabase를 사용해 YouTube 대기열과 DJ 제어, 채팅을 연결했습니다.',
      ),
      impact: t(
        'Cả phòng nghe nhạc, trò chuyện và thả cảm xúc trên cùng giao diện.',
        'Listeners can share tracks, chat and react without leaving the room.',
        '같은 방에서 음악을 공유하고 대화할 수 있습니다.',
      ),
    },
    {
      flow: ['JS / TS', 'ts-morph AST', 'Dependency graph', 'React'],
      problem: t(
        'Đọc từng file khiến việc lần theo chuỗi import trong dự án lớn mất thời gian.',
        'Tracing imports file by file makes long dependency chains hard to follow.',
        '파일마다 import를 추적하면 긴 의존 관계를 파악하기 어렵습니다.',
      ),
      solution: t(
        'Dùng ts-morph phân tích cây cú pháp, chuyển quan hệ phụ thuộc thành các nút và cạnh của đồ thị tương tác.',
        'Parse syntax trees with ts-morph and map dependencies to nodes and edges in an interactive graph.',
        'ts-morph로 구문 트리를 분석하고 의존성을 그래프로 변환합니다.',
      ),
      impact: t(
        'Lập trình viên có thể khám phá các module liên quan trực tiếp trên đồ thị.',
        'Developers can explore related modules directly on the graph.',
        '그래프에서 관련 모듈을 확인할 수 있습니다.',
      ),
    },
  ]
}
export default function Study({ index, close }: { index: number; close: () => void }) {
  const { lang } = useLang(),
    t = words(lang),
    p = works[index],
    s = studies(lang)[index]
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    ref.current?.scrollTo(0, 0)
  }, [index])
  const role =
    'summary' in p
      ? p.summary[lang]
      : index === 3
        ? t(
            'Tôi xây dựng giao diện phòng nghe nhạc và các tính năng tương tác thời gian thực.',
            'I built the listening room UI and its real-time interactions.',
            '실시간 청취방 인터페이스를 개발했습니다.',
          )
        : t(
            'Tôi phát triển phần phân tích mã và giao diện đồ thị.',
            'I built the code analyzer and graph interface.',
            '코드 분석기와 그래프 UI를 개발했습니다.',
          )
  return (
    <dialog ref={ref} className="v5-study" aria-label={p.name} data-lenis-prevent onCancel={close}>
      <button className="dismiss" onClick={close} aria-label={t('Đóng', 'Close', '닫기')}>
        <X />
      </button>
      <article>
        <div className="kicker">{p.tags.join(' / ')}</div>
        <h2>{p.name}</h2>
        <p>{p.blurb[lang]}</p>
        <div className="actions">
          <a className="cta" href={p.href}>
            {index < 3 ? t('Mở sản phẩm', 'Explore product', '제품 보기') : 'Live demo'}{' '}
            <ArrowUpRight />
          </a>
          {p.repoUrl && <a href={p.repoUrl}>GitHub ↗</a>}
        </div>
        {s.image && <img src={s.image} alt={p.name} />}
        <h3>{t('Vai trò của tôi', 'My role', '담당 역할')}</h3>
        <p>{role}</p>
        <h3>{t('Luồng hoạt động', 'How it works', '작동 방식')}</h3>
        <ol>
          {s.flow.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        {[
          [t('Bài toán', 'Challenge', '과제'), s.problem],
          [t('Cách giải quyết', 'Solution', '해결 방법'), s.solution],
          [t('Kết quả', 'Outcome', '결과'), s.impact],
        ].map(([title, body]) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
        <a className="next-study" href={'#case/' + works[(index + 1) % works.length].id}>
          {t('Tiếp theo', 'Next project', '다음 프로젝트')} ·{' '}
          {works[(index + 1) % works.length].name} →
        </a>
      </article>
    </dialog>
  )
}
