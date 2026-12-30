import { words } from './catalog'
import type { Lang } from '../i18n/lang'
/** Steps and scope notes for the small simulations. The full stories are in src/cases. */
export function studies(lang: Lang) {
  const t = words(lang)
  return [
    {
      flow: ['Test builder', 'API / Browser', 'DB assertion', 'Team sync'],
    },
    {
      flow: ['Unity', 'Trailer', 'Village gallery', 'Activities'],
    },
    {
      flow: ['Unity', 'Elements', 'Breeding', 'Battle'],
    },
    {
      flow: ['Next.js', 'Room', 'Supabase', 'Queue / Chat'],
    },
    {
      flow: ['JS / TS', 'ts-morph AST', 'Dependency graph', 'React'],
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
          title: t('Trang khách hàng', 'Customer site', '고객 사이트'),
          tech: 'Next.js · TypeScript · React Context',
          body: t(
            'Tôi là người làm chính: đặt mua và đấu giá từ một liên kết, tính tiền cọc, ví, hành trình đơn và form địa chỉ cũ, mới.',
            'I am the main developer: ordering and bidding from a link, deposits, the wallet, the order timeline and the form for old and new addresses.',
            '주 개발자로서 링크 주문과 입찰, 보증금 계산, 지갑, 주문 타임라인, 신구 주소 양식을 개발했습니다.',
          ),
          example: t(
            'Giá của các phiên đấu tự làm mới khi khách mở danh sách, tối đa 3 yêu cầu cùng lúc để không dồn dập lên máy chủ.',
            'Auction prices refresh when the list is opened, at most 3 requests at a time, so the server is never flooded.',
            '목록을 열면 경매 가격이 새로 고쳐지며, 서버에 몰리지 않도록 동시에 최대 3건만 요청합니다.',
          ),
        },
        {
          title: t('Các màn hình CRM tôi tham gia', 'My contributions to the CRM', 'CRM 기여 범위'),
          tech: 'Ant Design · TanStack Query',
          body: t(
            'Tôi làm phần kiểm kiện, xuất lô và thanh quét mã dùng chung cho kho, và tham gia các màn hình đơn hàng, CMS, bản desktop Electron.',
            'I built the parcel audit, lot export and shared scan bar for the warehouse, and contributed to order screens, the CMS and the Electron desktop build.',
            '창고용 소포 검수, 로트 출고, 공용 스캔 바를 만들고 주문 화면, CMS, Electron 데스크톱 앱 개발에 참여했습니다.',
          ),
          example: t(
            'Các lần quét được xử lý lần lượt. Khi nhân viên đổi lô, câu trả lời muộn của lô cũ không đụng vào màn hình mới.',
            'Scans are handled one by one. When staff switch lots, a late answer for the old lot leaves the new screen alone.',
            '스캔은 하나씩 처리합니다. 로트를 바꾸면 이전 로트의 늦은 응답이 새 화면을 건드리지 않습니다.',
          ),
        },
        {
          title: t('Tự động mua và đấu giá', 'Automated buying and bidding', '자동 구매와 입찰'),
          tech: 'TypeScript · Playwright · Socket.IO',
          body: t(
            'Tôi tiếp nhận công cụ này từ 04/2026, viết phần xử lý lệnh mua và đấu giá, trình sửa quy trình dạng đồ thị, và làm lại trình ghi thao tác.',
            'I took this tool over in April 2026, wrote the purchase and bid logic and the visual workflow editor, and rebuilt the action recorder.',
            '2026년 4월에 이어받아 구매·입찰 처리 로직과 그래프형 편집기를 작성하고 동작 기록기를 다시 만들었습니다.',
          ),
          example: t(
            'Trạng thái mua được tách khỏi trạng thái gửi kết quả. Mất kết nối sau khi mua thì nhân viên gửi lại kết quả, không mua lại.',
            'The purchase is tracked separately from sending its result. If the connection drops after buying, staff resend the result and never rebuy.',
            '구매 상태와 결과 전송 상태를 분리했습니다. 구매 후 연결이 끊기면 결과만 다시 보내고 재구매하지 않습니다.',
          ),
        },
      ],
    },
    {
      flow: [
        t('Tìm hàng', 'Find a product', '상품 찾기'),
        t('Chọn kỳ', 'Pick a period', '기간 선택'),
        'React Query',
        t('Doanh thu', 'Revenue', '매출'),
      ],
    },
  ]
}
