import type { Lang } from '../i18n/lang'
import { words } from './catalog'
export function resume(lang: Lang) {
  const t = words(lang)
  const tasks: Record<string, string[]> = {
    'VPPOS System': [
      t(
        'Phụ trách các phân hệ bán hàng, tồn kho và cấu hình hệ thống.',
        'Owned the sales, inventory and system settings modules.',
        '판매, 재고 및 시스템 설정 모듈을 담당했습니다.',
      ),
      t(
        'Xây dựng giao diện xử lý đơn hàng và thanh toán cho hệ thống POS.',
        'Built point-of-sale interfaces for order processing and payments.',
        'POS 주문 처리와 결제 화면을 구현했습니다.',
      ),
    ],
    'ERP System': [
      t(
        'Phát triển các mô-đun React và TypeScript dùng chung cho màn hình quản trị và cấu hình ERP theo kiến trúc micro frontend.',
        'Built reusable React and TypeScript modules for ERP administration and configuration using a micro frontend architecture.',
        '마이크로 프런트엔드 구조로 ERP 관리 및 설정용 공통 React와 TypeScript 모듈을 개발했습니다.',
      ),
    ],
    StreamCargo: [
      t(
        'Xây dựng toàn bộ frontend cho khách hàng, từ tìm kiếm, mua hộ và đấu giá đến ví, thanh toán và theo dõi đơn.',
        'Built the entire customer frontend for product search, assisted purchases, auctions, wallet payments and order tracking.',
        '상품 검색, 구매 대행, 경매, 지갑 결제 및 주문 추적 등 고객용 프런트엔드 전체를 개발했습니다.',
      ),
      t(
        'Tham gia phát triển CRM, quản lý kho tại Nhật Bản và Việt Nam, CMS và ứng dụng desktop dùng Electron.',
        'Contributed to the CRM, warehouse tools for Japan and Vietnam, the CMS and an Electron desktop app.',
        'CRM, 일본 및 베트남 창고 관리, CMS와 Electron 데스크톱 앱을 함께 개발했습니다.',
      ),
      t(
        'Phụ trách toàn bộ logic tự động hóa, từ ghi thao tác trình duyệt đến xếp hàng, kiểm tra trùng đơn và theo dõi kết quả.',
        'Owned all automation logic, including browser action recording, task queues, duplicate order checks and result tracking.',
        '브라우저 동작 기록, 작업 대기열, 중복 주문 검사와 결과 추적 등 자동화 로직 전체를 담당했습니다.',
      ),
    ],
    BluetoothMobile: [
      t(
        'Xây dựng trang chủ, banner, danh mục điện thoại và phụ kiện, giỏ hàng và thanh toán bằng React.',
        'Built a responsive React storefront with promotional banners, a product catalog, a cart and checkout.',
        'React로 프로모션 배너, 상품 목록, 장바구니와 결제 화면을 구현했습니다.',
      ),
      t(
        'Phát triển CMS để quản lý sản phẩm, chương trình khuyến mãi và nội dung bán hàng.',
        'Developed a CMS for products, promotions and sales content.',
        '상품, 프로모션 및 판매 콘텐츠 관리용 CMS를 개발했습니다.',
      ),
    ],
    'Web Manage Staff': [
      t(
        'Chuyển thiết kế Figma thành các thành phần React dùng lại cho quản lý nhân sự, tính lương và phân công công việc.',
        'Translated Figma designs into reusable React components for employee records, payroll and task assignment.',
        'Figma 디자인을 직원 관리, 급여 및 업무 배정용 React 컴포넌트로 구현했습니다.',
      ),
      t(
        'Tích hợp REST API, xây dựng màn hình đăng nhập, kiểm tra biểu mẫu và xử lý lỗi trên nhiều kích thước màn hình.',
        'Integrated REST APIs and implemented sign-in, form validation, state management and error handling across screen sizes.',
        'REST API 연동, 로그인, 입력 검증, 상태와 오류 처리를 구현했습니다.',
      ),
    ],
    'Local Company Storage': [
      t(
        'Xây dựng CMS bằng Next.js để từng dự án tự cấu hình cấu trúc dữ liệu và quản lý nội dung, hình ảnh tập trung.',
        'Built a Next.js CMS with configurable data schemas for each project and centralized content and media storage.',
        'Next.js 기반 CMS에 프로젝트별 동적 스키마와 콘텐츠 및 미디어 통합 저장소를 구현했습니다.',
      ),
      t(
        'Bổ sung giao diện đa ngôn ngữ và tùy chỉnh chủ đề.',
        'Added multilingual support and configurable themes.',
        '다국어 및 테마 설정을 지원했습니다.',
      ),
    ],
    Trippick: [
      t(
        'Phát triển backend NestJS trên Linux VPS cho dịch vụ đặt đặc sản địa phương và giao tới khách sạn.',
        'Built a NestJS backend on a Linux VPS for tourists ordering local products for hotel delivery.',
        '지역 상품을 호텔로 배송하는 서비스의 NestJS 백엔드를 Linux VPS에서 개발했습니다.',
      ),
      t(
        'Thiết kế REST API cho xác thực, phân quyền, quản lý đối tác và tính lợi nhuận. Tối ưu truy vấn SQL và triển khai thông báo đẩy.',
        'Designed REST APIs for authentication, permissions, partner management and profit calculations. Optimized SQL queries and implemented push notifications.',
        '인증, 권한, 파트너 관리 및 수익 계산용 REST API를 설계하고 SQL 쿼리 최적화와 푸시 알림을 구현했습니다.',
      ),
      t(
        'Hỗ trợ giao diện Next.js và tích hợp ứng dụng qua WebView trên Android và iOS.',
        'Contributed to the Next.js catalog and CMS and integrated the app through WebView on Android and iOS.',
        'Next.js 상품 목록과 CMS 개발에 참여하고 Android 및 iOS WebView를 연동했습니다.',
      ),
    ],
  }
  const skills = [
    [
      'TypeScript',
      t(
        'Mô hình hóa dữ liệu API và props bằng interface, kiểu hợp và generic.',
        'Model API responses and component props with interfaces, unions and generics.',
        '인터페이스, 유니언 및 제네릭으로 API 응답과 속성을 정의합니다.',
      ),
    ],
    [
      'React / Next.js',
      t(
        'Xây dựng component dùng chung, quản lý trạng thái, tích hợp API và tối ưu hiển thị phía máy chủ.',
        'Build reusable components, manage state, integrate APIs and use server-side rendering.',
        '공통 컴포넌트, 상태 관리, API 연동 및 서버 렌더링을 구현합니다.',
      ),
    ],
    [
      'Scrum / Agile',
      t(
        'Lập kế hoạch sprint, báo cáo tiến độ, review và cải tiến quy trình cùng nhóm.',
        'Plan sprints, share progress in stand-ups and contribute to reviews and retrospectives.',
        '스프린트 계획, 일일 진행 공유, 검토와 회고에 참여합니다.',
      ),
    ],
    [
      'Backend',
      t(
        'Xây dựng REST API với NestJS và SQL, triển khai trên Linux VPS cho Trippick.',
        'Built REST APIs with NestJS and SQL and deployed them on a Linux VPS for Trippick.',
        'Trippick에서 NestJS와 SQL로 REST API를 개발하고 Linux VPS에 배포했습니다.',
      ),
    ],
  ]
  return { tasks, skills }
}
