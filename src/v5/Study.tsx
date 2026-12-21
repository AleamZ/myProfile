import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { isWebsite, works, words } from './catalog'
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
    {
      flow: [
        t('Tạo đơn', 'Place order', '주문 생성'),
        t('Xếp hàng', 'Queue', '대기열'),
        t('Chạy tác vụ', 'Run workflow', '작업 실행'),
        t('Kiểm tra kết quả', 'Review result', '결과 확인'),
      ],
      details: [
        {
          title: t(
            'Toàn bộ frontend khách hàng',
            'Customer frontend · Full ownership',
            '고객용 프런트엔드 전체',
          ),
          tech: 'Next.js · TypeScript · React Context',
          body: t(
            'Tôi xây dựng luồng tìm kiếm sản phẩm, chọn phiên bản, thêm vào giỏ và yêu cầu báo giá. Với đấu giá, khách có thể điều chỉnh mức giá và theo dõi phiên. Sau khi đặt hàng, họ có thể kiểm tra tiền cọc, thanh toán, số dư ví và hành trình kiện hàng.',
            'I built search, product selection, the cart and quote requests. Customers can adjust bids and follow auctions, then track deposits, payments, wallet balances and shipments.',
            '상품 검색과 옵션 선택, 장바구니, 견적 요청을 구현했습니다. 고객은 입찰가를 조정하고 경매를 지켜보며 주문 후에는 보증금, 결제 내역, 지갑 잔액과 배송 현황을 확인할 수 있습니다.',
          ),
          example: t(
            'Trong giỏ hàng, tôi chỉ cộng số lượng khi cả mã sản phẩm và lựa chọn mua đều trùng. Hai phiên bản khác nhau được giữ thành hai dòng riêng kể cả khi tải lại trang.',
            'The cart combines quantities only when both the product and offer match. Different offers stay on separate lines even after a reload.',
            '상품과 구매 옵션이 모두 같을 때만 수량을 합칩니다. 옵션이 다르면 새로고침 후에도 별도 항목으로 유지됩니다.',
          ),
        },
        {
          title: t('Các màn hình CRM tôi tham gia', 'My contributions to the CRM', 'CRM 기여 범위'),
          tech: 'Ant Design · TanStack Query',
          body: t(
            'Tôi tham gia phát triển các màn hình kiểm tra và duyệt đơn, cập nhật mã vận chuyển, xem lịch sử chỉnh sửa và xử lý xuất kho. Tôi cũng đóng góp vào phần quản lý nội dung và màn hình chi tiết tác vụ tự động.',
            'I contributed to order review and approval, tracking updates, edit history and stock dispatch. I also worked on content management and the automation task detail view.',
            '주문 검토 및 승인, 운송장 번호 수정, 변경 이력 조회와 출고 화면 개발에 참여했습니다. 콘텐츠 관리와 자동화 작업 상세 화면에도 기여했습니다.',
          ),
          example: t(
            'Khi cần kiểm tra một đơn, nhân viên có thể xem lại các thay đổi trên đơn và mở chi tiết tác vụ để đối chiếu kết quả tự động.',
            'Staff can review changes to an order and compare them with the result in the automation task details.',
            '담당자는 주문 변경 이력을 검토하고 작업 상세 화면에서 자동화 결과를 대조할 수 있습니다.',
          ),
        },
        {
          title: t(
            'Toàn bộ logic automation',
            'Automation · Full ownership of the logic',
            '자동화 로직 전체',
          ),
          tech: 'TypeScript · Playwright · Socket.IO',
          body: t(
            'Tôi xây dựng logic ghi lại thao tác trên trình duyệt và chuyển chúng thành các bước có thể chỉnh sửa, chạy thử. Mỗi hồ sơ trình duyệt có hàng đợi riêng. Quy trình rẽ nhánh theo kết quả từng bước và gửi tiến độ trực tiếp về màn hình theo dõi.',
            'I built the logic to record browser actions, turn them into editable steps and test workflows. Each browser profile has its own queue. Workflows branch on step results and stream progress to the task view.',
            '브라우저 조작을 기록해 편집 가능한 단계로 바꾸고 시험 실행하는 로직을 구현했습니다. 브라우저 프로필별로 대기열을 분리하고 단계별 결과에 따라 분기하며 진행 상황을 실시간으로 표시합니다.',
          ),
          example: t(
            'Tôi tách trạng thái mua hàng khỏi trạng thái gửi kết quả về hệ thống. Nếu kết nối bị gián đoạn sau khi mua thành công, nhân viên có thể nhận ra đơn đã được mua trước khi quyết định có chạy lại hay không.',
            'I tracked the purchase separately from delivery of its result. If the connection drops after checkout, staff can check whether the purchase succeeded before deciding to retry.',
            '구매 결과와 결과 전송 상태를 분리했습니다. 결제 후 연결이 끊겨도 담당자가 재시도 전에 구매 성공 여부를 확인할 수 있습니다.',
          ),
        },
      ],
      problem: t(
        'Hai yêu cầu mua cùng một đường dẫn sản phẩm có thể đến gần như đồng thời. Nếu cả hai cùng chạy, khách có thể bị mua trùng.',
        'Two requests for the same product link can arrive almost simultaneously, creating a risk of buying twice.',
        '같은 상품 링크에 대한 요청이 거의 동시에 도착하면 중복 구매가 발생할 수 있습니다.',
      ),
      solution: t(
        'Trước khi chạy một đơn mua hộ mới, tôi kiểm tra các tác vụ đang chờ và đang chạy. Nếu phát hiện yêu cầu trùng, hệ thống giữ tác vụ đầu tiên và ghi lý do từ chối vào lịch sử của cả hai.',
        'Before starting a purchase, I check queued and running tasks. When a duplicate is detected, the original task continues and both histories record the reason for rejecting the new request.',
        '구매 전 대기 중이거나 실행 중인 작업을 확인합니다. 중복 요청이면 기존 작업을 유지하고 양쪽 이력에 거절 사유를 기록합니다.',
      ),
      impact: t(
        'Tác vụ trùng được dừng trước bước mua. Nhân viên có thể xác định đơn nào đang tiếp tục và giải thích vì sao yêu cầu còn lại bị từ chối.',
        'The duplicate stops before purchase. Staff can identify which order is proceeding and explain why the other request was rejected.',
        '중복 작업은 구매 전에 중단됩니다. 담당자는 진행 중인 주문과 다른 요청이 거절된 이유를 확인할 수 있습니다.',
      ),
    },
    {
      flow: ['Barcode', 'Filter', 'React Query', 'Dashboard'],
      problem: t(
        'Khi xem báo cáo bán hàng, người quản lý cũng cần tra nhanh lượng hàng còn lại của từng sản phẩm.',
        'Managers need to check individual stock levels while reviewing sales trends.',
        '판매 추이를 살펴보면서 상품별 재고를 빠르게 확인해야 합니다.',
      ),
      solution: t(
        'Tôi kết hợp biểu đồ tổng quan với bộ lọc và tra cứu mã vạch. TypeScript định nghĩa kiểu dữ liệu cho các truy vấn bán hàng và tồn kho.',
        'I paired overview charts with filters and barcode lookup. TypeScript defines the data types for sales and inventory queries.',
        '요약 차트에 필터와 바코드 검색을 연결하고 TypeScript로 판매 및 재고 쿼리 타입을 정의했습니다.',
      ),
      impact: t(
        'Người dùng có thể xem xu hướng bán hàng rồi tra cứu một mặt hàng cụ thể ngay trong cùng ứng dụng.',
        'Users can move from sales trends to an individual product in the same app.',
        '한 앱에서 판매 추이를 확인하고 개별 상품을 조회할 수 있습니다.',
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
        {p.id !== 'guilink' && <p>{p.blurb[lang]}</p>}
        <div className="actions">
          <a
            className="cta"
            href={p.href}
            target={isWebsite(p.id) ? '_blank' : undefined}
            rel={isWebsite(p.id) ? 'noopener noreferrer' : undefined}
          >
            {isWebsite(p.id)
              ? t('Truy cập website', 'Visit website', '웹사이트 방문')
              : index < 3
                ? t('Mở sản phẩm', 'Explore product', '제품 보기')
                : 'Live demo'}{' '}
            <ArrowUpRight />
          </a>
          {p.repoUrl && <a href={p.repoUrl}>GitHub ↗</a>}
        </div>
        {s.image && <img src={s.image} alt={p.name} />}
        <h3>{t('Vai trò của tôi', 'My role', '담당 역할')}</h3>
        <p>{role}</p>
        {s.details?.map((detail, n) => (
          <div className="study-scope" key={detail.title}>
            <h4>
              <span>0{n + 1}</span>
              {detail.title}
            </h4>
            <small>{detail.tech}</small>
            <p>{detail.body}</p>
            <p className="study-example">{detail.example}</p>
          </div>
        ))}
        <h3>
          {s.details
            ? t(
                'Một đơn mua hộ đi qua hệ thống thế nào?',
                'How a purchase moves through the system',
                '구매 대행 처리 과정',
              )
            : t('Luồng hoạt động', 'How it works', '작동 방식')}
        </h3>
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
