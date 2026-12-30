import type { Localized } from '../../i18n/lang'
import {
  products,
  type Case,
  type Entry,
  type Line,
  type OfferId,
  type ProductId,
  type Status,
} from './shop'

const all = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko })

export type Tab = 'shop' | 'crm' | 'auto' | 'about'
const whole = all('Tôi làm chính', 'I was the main developer', '주 담당')
const part = all('Tôi làm một phần', 'I contributed to it', '일부 참여')
export const tabs: { id: Tab; name: Localized; mine?: Localized; icon: string }[] = [
  {
    id: 'shop',
    name: all('Mua hàng', 'Shop', '쇼핑'),
    mine: whole,
    icon: 'M5 8h14l-1 12H6zM9 10V7a3 3 0 0 1 6 0v3',
  },
  {
    id: 'crm',
    name: all('Duyệt đơn', 'Approvals', '주문 승인'),
    mine: part,
    icon: 'M6 4h12v16H6zM9 9h6M9 13h6M9 17h3',
  },
  {
    id: 'auto',
    name: all('Tự động mua', 'Auto-buy', '자동 구매'),
    mine: whole,
    icon: 'M4 5h16v14H4zM4 9h16M10 12l5 2-2 1-1 2z',
  },
  {
    id: 'about',
    name: all('Về dự án', 'About the project', '프로젝트 소개'),
    icon: 'M12 20a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM12 11v5M12 8h.01',
  },
]
export const productName: Record<ProductId, Localized> = {
  camera: all('Máy ảnh phim', 'Film camera', '필름 카메라'),
  teapot: all('Bộ ấm trà gang', 'Cast iron teapot set', '주철 찻주전자 세트'),
  keyboard: all('Bàn phím cơ', 'Mechanical keyboard', '기계식 키보드'),
  vase: all('Bình gốm men ngọc', 'Celadon vase', '청자 꽃병'),
  headphones: all('Tai nghe chụp tai', 'Over-ear headphones', '오버이어 헤드폰'),
  clock: all('Đồng hồ báo thức', 'Alarm clock', '알람 시계'),
}
export const offerName: Record<OfferId, Localized> = {
  new: all('Mới', 'New', '새 상품'),
  used: all('Đã dùng', 'Used', '중고'),
}
export const statusName: Record<Status, Localized> = {
  review: all('Chờ duyệt', 'Needs approval', '승인 대기'),
  queued: all('Đang chờ chạy', 'In the queue', '실행 대기'),
  running: all('Đang mua', 'Buying', '구매 중'),
  check: all('Cần kiểm tra', 'Needs a check', '확인 필요'),
  done: all('Đã mua', 'Bought', '구매 완료'),
  rejected: all('Từ chối vì trùng', 'Rejected duplicate', '중복으로 거절'),
  stopped: all('Hết hàng', 'Sold out', '품절'),
}
export const profileName = [
  all('Trình duyệt A', 'Browser A', '브라우저 A'),
  all('Trình duyệt B', 'Browser B', '브라우저 B'),
]
export const steps = [
  all('Mở trang sản phẩm', 'Open the product page', '상품 페이지 열기'),
  all('Chọn đúng phiên bản', 'Pick the right version', '옵션 선택'),
  all('Kiểm tra còn hàng', 'Check that it is in stock', '재고 확인'),
  all('Thanh toán', 'Pay', '결제'),
  all('Báo kết quả cho nhân viên', 'Report the result to staff', '직원에게 결과 전송'),
]
export const cases: [Case, Localized][] = [
  ['normal', all('Suôn sẻ', 'All goes well', '정상 진행')],
  ['soldout', all('Hết hàng', 'Sold out', '품절')],
  ['offline', all('Mất mạng sau khi mua', 'Connection drops after buying', '구매 후 연결 끊김')],
]
export const summary = (line: Line): Localized => {
  const name = productName[line.product],
    offer = offerName[line.offer]
  return all(
    `${name.vi}, ${offer.vi.toLowerCase()}, ${line.qty}\u00a0cái`,
    `${name.en}, ${offer.en.toLowerCase()}, ${line.qty}\u00a0${line.qty === 1 ? 'item' : 'items'}`,
    `${name.ko}, ${offer.ko}, ${line.qty}개`,
  )
}
/** The history keeps only what happened. The sentence is made here, in the language on screen. */
export function sentence(e: Entry): Localized {
  switch (e.what) {
    case 'sent':
      return all(
        'Khách gửi yêu cầu mua hộ.',
        'The customer sent the request.',
        '고객이 구매를 요청했습니다.',
      )
    case 'queued': {
      const { vi, en, ko } = profileName[e.profile]
      return all(
        `Đã duyệt, xếp vào hàng đợi của ${vi}.`,
        `Approved and added to the queue of ${en}.`,
        `승인되어 ${ko} 대기열에 추가되었습니다.`,
      )
    }
    case 'rejected':
      return all(
        `Từ chối trước bước mua: trùng đường dẫn với ${e.other}.`,
        `Rejected before buying: same product link as ${e.other}.`,
        `구매 전에 거절됨: ${e.other} 주문과 상품 링크가 같습니다.`,
      )
    case 'kept':
      return all(
        `Đã từ chối ${e.other} vì trùng. Đơn này vẫn tiếp tục.`,
        `${e.other} was rejected as a duplicate. This order continues.`,
        `중복된 ${e.other} 주문을 거절했습니다. 이 주문은 계속 진행됩니다.`,
      )
    case 'started':
      return all('Bắt đầu chạy.', 'Started.', '실행을 시작했습니다.')
    case 'soldout':
      return all(
        'Hết hàng. Rẽ sang nhánh dừng, không thanh toán.',
        'Sold out. The run stopped and nothing was paid.',
        '품절되어 결제하지 않고 중단했습니다.',
      )
    case 'paid':
      return all('Thanh toán xong.', 'Paid.', '결제를 완료했습니다.')
    case 'dropped':
      return all(
        'Đã mua, nhưng mất kết nối khi báo kết quả.',
        'Bought, but the connection dropped while reporting the result.',
        '구매했지만 결과를 전송하는 중에 연결이 끊겼습니다.',
      )
    case 'reported':
      return all(
        'Nhân viên đã nhận kết quả.',
        'Staff received the result.',
        '직원이 결과를 받았습니다.',
      )
    case 'resent':
      return all(
        'Gửi lại kết quả, không mua lại. Nhân viên đã nhận.',
        'Result sent again without buying again. Staff received it.',
        '다시 구매하지 않고 결과만 다시 보냈습니다. 직원이 결과를 받았습니다.',
      )
  }
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s]/g, '')
    .replace(/đ/g, 'd')
/** Any of the three names will do, whatever language the page is in. */
export const found = (query: string) =>
  products.filter((p) =>
    Object.values(productName[p.id]).some((name) => plain(name).includes(plain(query))),
  )

export const parts: {
  tab: Tab
  name: Localized
  mine: Localized
  does: Localized
  tech: string
}[] = [
  {
    tab: 'shop',
    name: all('Frontend khách hàng', 'Customer frontend', '고객용 프론트엔드'),
    mine: whole,
    does: all(
      'Đặt mua và đấu giá từ một liên kết, tính tiền cọc, ví, hành trình đơn và form địa chỉ cũ, mới.',
      'Ordering and bidding from a link, deposits, the wallet, the order timeline and the form for old and new addresses.',
      '링크 주문과 입찰, 보증금 계산, 지갑, 주문 타임라인, 신구 주소 양식.',
    ),
    tech: 'Next.js, TypeScript, React Context',
  },
  {
    tab: 'crm',
    name: all('CRM cho nhân viên', 'CRM for staff', '직원용 CRM'),
    mine: part,
    does: all(
      'Kiểm kiện, xuất lô và quét mã vạch cho kho. Tôi cũng tham gia các màn hình đơn hàng và CMS.',
      'Parcel audit, lot export and barcode scanning for the warehouse. I also contributed to order screens and the CMS.',
      '창고용 소포 검수, 로트 출고, 바코드 스캔. 주문 화면과 CMS 개발에도 참여했습니다.',
    ),
    tech: 'Ant Design, TanStack Query',
  },
  {
    tab: 'auto',
    name: all('Tự động hóa', 'Automation', '자동화'),
    mine: whole,
    does: all(
      'Ghi thao tác trên trình duyệt thành các bước sửa được và chạy thử được. Trạng thái mua được tách khỏi trạng thái gửi kết quả, nên mất kết nối sau khi mua vẫn nhận ra đơn đã mua.',
      'Browser actions are recorded as steps that can be edited and tested. The purchase is tracked separately from delivery of its result, so staff can still see that an order was bought if the connection drops.',
      '브라우저 조작을 편집하고 시험 실행할 수 있는 단계로 기록합니다. 구매 결과와 결과 전송 상태를 분리해 결제 후 연결이 끊겨도 구매 성공 여부를 확인할 수 있습니다.',
    ),
    tech: 'TypeScript, Playwright, Socket.IO',
  },
]
