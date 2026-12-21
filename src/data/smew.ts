import type { Localized } from '../i18n/lang'

type SmewWork = {
  id: string
  name: string
  tags: string[]
  blurb: Localized
  summary: Localized
  shots: string[]
}

export const SMEW: SmewWork[] = [
  {
    id: 'testops',
    name: 'SMEW TestOps',
    tags: ['React', 'Next.js', 'TypeScript', 'Test automation'],
    blurb: {
      en: 'Build and run API, database and browser tests without writing scripts.',
      vi: 'Tạo và chạy kịch bản kiểm thử API, cơ sở dữ liệu và trình duyệt mà không cần viết mã.',
      ko: '코드 없이 API, 데이터베이스, 브라우저 테스트를 만들고 실행합니다.',
    },
    summary: {
      en: 'I worked on the frontend of a no-code testing platform. Testers can build cases locally, check API responses against database records and sync their work with teammates.',
      vi: 'Mình tham gia phát triển giao diện nền tảng kiểm thử no-code. Tester có thể tạo kịch bản trên máy, đối chiếu phản hồi API với dữ liệu trong cơ sở dữ liệu rồi đồng bộ với nhóm.',
      ko: '노코드 테스트 플랫폼의 프론트엔드 개발에 참여했습니다. 로컬에서 테스트를 만들고 API 응답을 데이터베이스 기록과 비교한 뒤 팀과 동기화할 수 있습니다.',
    },
    shots: [],
  },
  {
    id: 'hamlet',
    name: 'Hamlet Together',
    tags: ['Unity', 'C#', '3D', 'Multiplayer'],
    blurb: {
      en: 'A multiplayer village by Lake Stillmere. Fish with friends, build a home and explore the lakeshore.',
      vi: 'Game mô phỏng đời sống nhiều người chơi ở Làng Bờ Liễu. Cùng bạn bè câu cá, dựng nhà và khám phá hồ Stillmere.',
      ko: '스틸미어 호숫가 마을에서 친구와 낚시하고 집을 짓는 멀티플레이 생활 시뮬레이션 게임입니다.',
    },
    summary: {
      en: 'I worked on this multiplayer Unity game and its landing page. The page introduces village life through a trailer, a gallery and an interactive guide to activities around the lake.',
      vi: 'Mình tham gia phát triển game nhiều người chơi bằng Unity và trang giới thiệu Hamlet Together. Người xem có thể xem trailer, khám phá làng qua thư viện ảnh và chọn từng hoạt động bên hồ.',
      ko: 'Unity 멀티플레이 게임과 소개 페이지 개발에 참여했습니다. 트레일러와 갤러리, 인터랙티브 활동 가이드로 호숫가 마을을 소개합니다.',
    },
    shots: ['hamlet-fishing', 'hamlet-night', 'hamlet-village', 'hamlet-journal'],
  },
  {
    id: 'hoka',
    name: 'HOKA: Bloodfin Saga',
    tags: ['Unity', 'C#', 'Strategy', 'Mobile'],
    blurb: {
      en: 'Raise elemental fish, breed new hybrids and bring your team into battle.',
      vi: 'Nuôi cá Ngũ Hành, lai tạo giống mới và xây dựng đội hình chiến đấu.',
      ko: '오행 속성의 물고기를 키우고 교배해 새로운 품종을 얻고 팀을 꾸려 전투에 참여하세요.',
    },
    summary: {
      en: 'I worked on the Unity game and its interactive landing page. Players explore the five elements, preview hybrid fish and learn how to care for their pond before entering battle.',
      vi: 'Mình tham gia phát triển game Unity và trang giới thiệu tương tác. Người chơi khám phá năm hệ cá, xem trước các giống lai và tìm hiểu cách chăm sóc hồ cá trước khi chiến đấu.',
      ko: 'Unity 게임과 인터랙티브 소개 페이지 개발에 참여했습니다. 플레이어는 오행 속성과 교배 결과를 살펴보고 연못을 관리하는 방법을 배울 수 있습니다.',
    },
    shots: ['hoka-care', 'hoka-battle', 'hoka-map'],
  },
]
