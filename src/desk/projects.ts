import type { Localized } from '../i18n/lang'
import type { ProjectId } from './route'

const all = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko })
/** From the same facts as the Universe catalog, but short enough for a window. */
export const projectText: Record<ProjectId, { what: Localized; mine: Localized }> = {
  guilink: {
    what: all(
      'Kết nối người mua tại Việt Nam với các cửa hàng ở Nhật Bản.',
      'Connects shoppers in Vietnam with Japanese stores.',
      '베트남 고객과 일본 매장을 연결합니다.',
    ),
    mine: all(
      'Tôi là người làm chính phần frontend cho khách hàng và công cụ tự động mua, đấu giá, đồng thời làm các màn hình kho trong CRM. Backend không thuộc phần tôi.',
      'I am the main developer of the customer frontend and of the automated buying and bidding tool, and built the warehouse screens in the CRM. The backend was outside my scope.',
      '고객용 프론트엔드와 자동 구매·입찰 도구의 주 개발자이며 CRM의 창고 화면을 만들었습니다. 백엔드는 담당하지 않았습니다.',
    ),
  },
  'sales-management': {
    what: all(
      'Bán hàng tại quầy, giữ đúng tồn kho và xem doanh thu của cửa hàng.',
      'Sell at the counter, keep stock right and read the shop’s revenue.',
      '계산대에서 판매하고 재고를 맞추며 매장 매출을 확인합니다.',
    ),
    mine: all(
      'Tôi xây dựng giao diện bằng React và Ant Design, dùng React Query để hiển thị và cập nhật dữ liệu.',
      'I built the interface with React and Ant Design, using React Query to load and update the data.',
      'React와 Ant Design으로 화면을 만들고 React Query로 데이터를 관리했습니다.',
    ),
  },
  testops: {
    what: all(
      'Kiểm thử API, cơ sở dữ liệu và trình duyệt mà không cần viết mã.',
      'API, database and browser tests without writing scripts.',
      '코드 없이 API, 데이터베이스, 브라우저를 테스트합니다.',
    ),
    mine: all(
      'Tôi viết phần lớn trình ghi thao tác trên trình duyệt và gần như toàn bộ trình ghi trên điện thoại, bằng React và Go.',
      'I wrote most of the browser recorder and nearly all of the mobile recorder, in React and Go.',
      'React와 Go로 브라우저 기록기의 대부분과 모바일 기록기의 거의 전부를 작성했습니다.',
    ),
  },
  'music-together': {
    what: all(
      'Cả phòng nghe chung một hàng đợi YouTube, trò chuyện và thả cảm xúc.',
      'One room, one shared YouTube queue, with live chat and reactions.',
      'YouTube 대기열을 공유하며 함께 듣고 채팅하는 방입니다.',
    ),
    mine: all(
      'Tôi khởi xướng dự án, làm phần phát nhạc đồng bộ giữa các máy, lớp thời gian thực và thế giới 2D, 3D.',
      'I started the project and built the playback that keeps every device together, the realtime layer and the 2D and 3D world.',
      '프로젝트를 시작해 기기 간 동기화 재생, 실시간 계층, 2D·3D 월드를 만들었습니다.',
    ),
  },
  genflow: {
    what: all(
      'Đọc mã JavaScript, TypeScript rồi vẽ ra file nào đang dùng file nào.',
      'Reads JavaScript and TypeScript, then draws which file depends on which.',
      'JavaScript와 TypeScript를 읽어 파일 간 의존 관계를 그립니다.',
    ),
    mine: all(
      'Tôi phát triển phần phân tích mã và giao diện đồ thị.',
      'I built the code analyzer and graph interface.',
      '코드 분석기와 그래프 UI를 개발했습니다.',
    ),
  },
  hamlet: {
    what: all(
      'Cùng bạn bè câu cá, dựng nhà và khám phá hồ Stillmere.',
      'Fish with friends, build a home and explore Lake Stillmere.',
      '친구와 낚시하고 집을 지으며 스틸미어 호수를 탐험합니다.',
    ),
    mine: all(
      'Tôi phát triển phần client Unity, luật chơi phía máy chủ và trang giới thiệu.',
      'I developed the Unity client, the server-side game rules and the landing page.',
      'Unity 클라이언트와 서버 쪽 게임 규칙, 소개 페이지를 개발했습니다.',
    ),
  },
  hoka: {
    what: all(
      'Nuôi cá Ngũ Hành, lai tạo giống mới và đưa đội hình vào trận.',
      'Raise elemental fish, breed new hybrids and bring your team into battle.',
      '오행 물고기를 키우고 교배해 팀을 꾸려 전투합니다.',
    ),
    mine: all(
      'Tôi phát triển phần client Unity, luật chơi và trang giới thiệu tương tác.',
      'I developed the Unity client, the game rules and the interactive landing page.',
      'Unity 클라이언트와 게임 규칙, 인터랙티브 소개 페이지를 개발했습니다.',
    ),
  },
}
