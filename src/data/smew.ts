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
    tags: ['React', 'TypeScript', 'Go', 'Test automation'],
    blurb: {
      en: 'Build and run API, database, browser and mobile tests without writing scripts.',
      vi: 'Tạo và chạy kịch bản kiểm thử API, cơ sở dữ liệu, trình duyệt và điện thoại mà không cần viết mã.',
      ko: '코드 없이 API, 데이터베이스, 브라우저, 모바일 테스트를 만들고 실행합니다.',
    },
    summary: {
      en: 'I work on a no-code testing app. I wrote most of the browser recorder and nearly all of the mobile recorder, in React and Go.',
      vi: 'Mình phát triển ứng dụng kiểm thử no-code: viết phần lớn trình ghi thao tác trên trình duyệt và gần như toàn bộ trình ghi trên điện thoại, bằng React và Go.',
      ko: '노코드 테스트 앱을 개발합니다. React와 Go로 브라우저 기록기의 대부분과 모바일 기록기의 거의 전부를 작성했습니다.',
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
      en: 'I developed the Unity client, the server-side game rules and the landing page of this multiplayer village game.',
      vi: 'Mình phát triển phần client Unity, luật chơi phía máy chủ và trang giới thiệu của game làng quê nhiều người chơi này.',
      ko: '이 멀티플레이 마을 게임의 Unity 클라이언트와 서버 쪽 게임 규칙, 소개 페이지를 개발했습니다.',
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
      en: 'I developed the Unity client, the game rules and an interactive landing page where visitors can try breeding fish.',
      vi: 'Mình phát triển phần client Unity, luật chơi và trang giới thiệu tương tác, nơi người xem thử lai cá.',
      ko: 'Unity 클라이언트와 게임 규칙, 방문자가 교배를 체험할 수 있는 인터랙티브 소개 페이지를 개발했습니다.',
    },
    shots: ['hoka-care', 'hoka-battle', 'hoka-map'],
  },
]
