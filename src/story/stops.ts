import { all } from '../cases/types'
import { EXPERIENCE } from '../data/experience'
import type { Localized } from '../i18n/lang'

export type Shot = {
  /** Path without the extension. A half-size copy ends in "-s". */
  src: string
  size: [number, number]
  /** Position in a box of 100 by 76, its width in that box, and its depth. */
  at: [x: number, y: number, width: number, depth?: number]
  text: Localized
  /** Plays silently at its stop. The large view plays `sound`. */
  clip?: string
  sound?: string
  /** Leads to a chapter instead of the large view, with `name` written on the picture. */
  href?: string
  name?: string
}
export type Stop = {
  id: string
  year: number
  date: Localized
  place: Localized
  /** The name on the line of stops. */
  short: Localized
  title: Localized
  text: Localized
  /** The colour of the sky, of the river and of the accents here. */
  glow: string
  shots: Shot[]
  /** Work told in words where there is no picture of it, three at most. */
  cards?: { href: string; name: Localized; text: Localized }[]
  links?: { href: string; text: Localized }[]
  /** What the robot does on arriving here. */
  act?: 'hello' | 'cheer' | 'dance' | 'spin' | 'flip'
  /** The robot wears its graduation cap. */
  cap?: boolean
}
const same = (text: string) => all(text, text, text)
const pic = (
  name: string,
  size: Shot['size'],
  at: Shot['at'],
  text: Localized,
  more?: Partial<Shot>,
): Shot => ({ src: '/story/' + name, size, at, text, ...more })

export const title = all('Hành trình của tôi', 'My journey', '나의 여정')

export const stops: Stop[] = [
  {
    id: 'pascal',
    act: 'hello',
    year: 2017,
    date: same('2017'),
    place: all('An Giang', 'An Giang', '안장'),
    short: all('An Giang', 'An Giang', '안장'),
    title: all('Những dòng lệnh đầu tiên', 'My first lines of code', '첫 코드'),
    text: all(
      'Quê tôi ở An Giang. Năm lớp 10, tôi bắt đầu học lập trình với Pascal. Bài tập này tôi chụp lại ngày 30/12/2017: tìm số xuất hiện nhiều nhất trong một dãy. Niềm yêu thích nghề lập trình của tôi hình thành từ đó.',
      'I come from An Giang, in the Mekong Delta. In grade 10 I started programming in Pascal. I took this screenshot of an exercise on 30 December 2017: find the number that appears most often. That is where my love for this work took shape.',
      '제 고향은 메콩 델타의 안장입니다. 고등학교 1학년 때 파스칼로 프로그래밍을 시작했습니다. 이 화면은 2017년 12월 30일에 찍은 연습 문제로, 가장 많이 나온 수를 찾는 프로그램입니다. 이 일을 좋아하게 된 것도 그때부터입니다.',
    ),
    glow: '#ffb45e',
    shots: [
      pic(
        'pascal-2017',
        [1280, 719],
        [2, -9, 92],
        all(
          'Bài tập Pascal của tôi, chụp ngày 30/12/2017.',
          'My Pascal exercise, captured on 30 December 2017.',
          '2017년 12월 30일에 찍은 제 파스칼 연습 문제.',
        ),
      ),
    ],
  },
  {
    id: 'hand-washing',
    act: 'cheer',
    year: 2020,
    date: same('2020'),
    place: all('Phú Tân, An Giang', 'Phú Tân, An Giang', '안장성 푸떤'),
    short: all('Máy rửa tay', 'Hand washing', '손 세정기'),
    title: all('Máy rửa tay tự động', 'An automatic hand washer', '자동 손 세정기'),
    text: all(
      'Dịch Covid-19 đến khi tôi học lớp 12. Cùng các bạn và thầy ở Trường THPT Chu Văn An, tôi nghiên cứu và phát triển máy rửa tay tự động. Máy đầu tiên làm bằng giấy các-tông nên gặp nước là hỏng, từ máy thứ hai chúng tôi chuyển sang tấm alu. Khi Đài An Giang đến làm phóng sự, chúng tôi đã làm được hơn 10 máy.',
      'Covid-19 arrived when I was in grade 12. With classmates and a teacher at Chu Văn An High School, I researched and developed an automatic hand-washing machine. The first one was cardboard and could not survive water, so from the second we moved to aluminium panels. By the time An Giang Television came to film us, we had built more than 10.',
      '고등학교 3학년 때 코로나19가 시작됐습니다. 쭈반안 고등학교 친구들, 선생님과 함께 자동 손 세정기를 연구하고 개발했습니다. 첫 제품은 골판지라 물에 약했고, 두 번째부터 알루미늄 패널로 바꿨습니다. 안장 방송국이 취재하러 왔을 때는 이미 10대 넘게 만든 뒤였습니다.',
    ),
    glow: '#5fe0d0',
    shots: [
      pic(
        'hand-washing-build',
        [852, 480],
        [-3, -11, 80],
        all(
          'Dựng thử hộp máy. Phim: Đài An Giang (ATV), “Nét đẹp giữa đời thường”.',
          'Building a trial case. Film: An Giang Television (ATV).',
          '외형을 시험 제작하는 모습. 영상: 안장 방송국(ATV).',
        ),
        { clip: '/story/hand-washing.mp4' },
      ),
      pic(
        'hand-washing-interview',
        [852, 480],
        [27, 22, 44, 170],
        all(
          'Tôi kể với Đài An Giang (ATV) vì sao đổi vỏ máy từ giấy các-tông sang tấm alu.',
          'I tell An Giang Television (ATV) why the case went from cardboard to aluminium panels.',
          '골판지에서 알루미늄 패널로 바꾼 이유를 안장 방송국(ATV)에 설명하는 모습.',
        ),
        { sound: '/story/hand-washing-interview.mp4' },
      ),
      pic(
        'hand-washing-public',
        [852, 480],
        [-23, 23, 44, 100],
        all(
          'Điểm rửa tay ở nơi phát gạo miễn phí. Phim: Đài An Giang (ATV).',
          'A washing point beside a free rice station. Film: An Giang Television (ATV).',
          '무료 쌀 나눔터 옆에 놓인 손 세정기. 영상: 안장 방송국(ATV).',
        ),
      ),
    ],
  },
  {
    id: 'greenwich',
    act: 'cheer',
    cap: true,
    year: 2020,
    date: same('2020 – 2024'),
    place: all('TP. Hồ Chí Minh', 'Ho Chi Minh City', '호찌민시'),
    short: same('Greenwich'),
    title: all(
      'Công nghệ thông tin ở Greenwich',
      'Information Technology at Greenwich',
      '그리니치에서 정보기술 전공',
    ),
    text: all(
      'Tôi lên TP. Hồ Chí Minh học Công nghệ Thông tin tại Đại học Greenwich. Bốn năm sau, tôi tốt nghiệp cùng những người bạn trong ảnh này.',
      'I moved to Ho Chi Minh City to study Information Technology at Greenwich University. Four years later I graduated with the friends in this photo.',
      '호찌민시로 올라와 그리니치 대학교에서 정보기술을 공부했습니다. 4년 뒤 사진 속 친구들과 함께 졸업했습니다.',
    ),
    glow: '#6f9dff',
    shots: [
      pic(
        'greenwich-graduation',
        [812, 960],
        [21, -2, 52],
        all(
          'Ngày tốt nghiệp Đại học Greenwich.',
          'Graduation day at Greenwich.',
          '그리니치 졸업식 날.',
        ),
      ),
      pic(
        'greenwich-class',
        [1280, 646],
        [-20, 14, 58, 130],
        all(
          'Lớp học ở Greenwich TP. Hồ Chí Minh.',
          'My class at Greenwich, Ho Chi Minh City.',
          '호찌민 그리니치 수업 시간.',
        ),
      ),
    ],
  },
  {
    id: 'bluetooth-mobile',
    act: 'spin',
    year: 2021,
    date: all(
      'Năm hai đến năm cuối đại học',
      'Second to final year of university',
      '대학교 2학년부터 졸업반까지',
    ),
    place: all('Bluetooth Mobile', 'Bluetooth Mobile', 'Bluetooth Mobile'),
    short: same('Bluetooth Mobile'),
    title: all('Vừa học, vừa sửa máy', 'Studying and fixing devices', '공부와 수리를 함께'),
    text: all(
      'Suốt thời gian đó tôi vừa học vừa làm ở Bluetooth Mobile: lo phần IT, quản lý, và tự tay sửa điện thoại, laptop cùng nhiều thiết bị khác. Tôi được nhìn thiết bị từ bên trong, không chỉ qua màn hình.',
      'Through those years I studied and worked at Bluetooth Mobile. I looked after IT, managed, and repaired phones, laptops and other devices by hand. I got to know devices from the inside, not only through a screen.',
      '그 기간 동안 학업과 함께 Bluetooth Mobile에서 일했습니다. IT와 관리를 맡고 휴대폰, 노트북 등 여러 기기를 직접 수리했습니다. 화면 너머 기기의 속을 알게 된 시간이었습니다.',
    ),
    glow: '#4c8dff',
    shots: [
      pic(
        'repair-laptop',
        [1000, 1333],
        [-25, -3, 42],
        all(
          'Bên trong một chiếc laptop đang sửa.',
          'Inside a laptop on the bench.',
          '수리 중인 노트북 내부.',
        ),
      ),
      pic(
        'repair-phone',
        [1000, 1333],
        [25, -5, 42, 40],
        all('Kiểm tra màn hình điện thoại.', 'Testing a phone screen.', '휴대폰 화면 점검.'),
      ),
      pic(
        'bluetooth-mobile',
        [1000, 1000],
        [1, 18, 36, 190],
        all(
          'Bluetooth Mobile, nơi tôi làm việc.',
          'Bluetooth Mobile, where I worked.',
          '제가 일한 Bluetooth Mobile.',
        ),
      ),
    ],
  },
  {
    id: 'malaysia',
    act: 'hello',
    year: 2024,
    date: same('2024'),
    place: all('Kuala Lumpur, Malaysia', 'Kuala Lumpur, Malaysia', '말레이시아 쿠알라룸푸르'),
    short: same('Malaysia'),
    title: all(
      'Sang Malaysia xem người ta làm công nghệ',
      'To Malaysia, to see how tech companies work',
      '말레이시아에서 본 기술 회사',
    ),
    text: all(
      'Sau khi tốt nghiệp, tôi sang Malaysia tham quan và tìm hiểu cách các công ty công nghệ ở đó vận hành, đặc biệt là FPT tại Malaysia.',
      'After graduating I visited Malaysia to learn how technology companies there run, FPT in Malaysia above all.',
      '졸업 후 말레이시아를 방문해 현지 기술 회사, 특히 FPT 말레이시아가 어떻게 일하는지 살펴봤습니다.',
    ),
    glow: '#a98bff',
    shots: [
      pic(
        'petronas',
        [1000, 1777],
        [3, -1, 41],
        all(
          'Cùng bạn bè trước tháp đôi Petronas.',
          'With friends at the Petronas Towers.',
          '페트로나스 트윈 타워 앞에서 친구들과.',
        ),
      ),
      pic(
        'selangor-dragon',
        [900, 1200],
        [-31, 10, 32, 110],
        all(
          'Rồng thiếc ở Royal Selangor.',
          'A pewter dragon at Royal Selangor.',
          '로열 셀랑고르의 주석 용.',
        ),
      ),
      pic(
        'selangor-bag',
        [900, 1200],
        [35, 13, 29, 160],
        all('Ghé Royal Selangor.', 'A stop at Royal Selangor.', '로열 셀랑고르 방문.'),
      ),
    ],
  },
  {
    id: 'amazing',
    act: 'cheer',
    year: 2024,
    date: same('06/2024 – 08/2025'),
    place: all('Amazing Tech', 'Amazing Tech', 'Amazing Tech'),
    short: same('Amazing Tech'),
    title: all('Lập trình viên Frontend', 'Frontend developer', '프론트엔드 개발자'),
    text: all(
      'Ở Amazing Tech, tôi làm Frontend trong đội 10–20 người. Tôi góp tay xây dựng ba sản phẩm này.',
      'At Amazing Tech I was a frontend developer in a team of 10 to 20. I helped to build these three products.',
      'Amazing Tech에서 10~20명 규모의 팀에서 프론트엔드를 맡았습니다. 이 세 제품을 함께 만들었습니다.',
    ),
    glow: '#ff8a6b',
    shots: [],
    cards: EXPERIENCE.find((job) => job.id === 'amazing-tech')!.projects.map((project) => ({
      href: '#amazing-tech',
      name: same(project.name),
      text: same(project.tags.join(', ')),
    })),
    links: [
      {
        href: '#amazing-tech',
        text: all(
          'Xem công việc ở Amazing Tech',
          'See the work at Amazing Tech',
          'Amazing Tech에서 한 일',
        ),
      },
    ],
  },
  {
    id: 'korea',
    act: 'hello',
    year: 2025,
    date: same('08/2025'),
    place: all('Hàn Quốc', 'South Korea', '대한민국'),
    short: all('Hàn Quốc', 'South Korea', '한국'),
    title: all('Chuyến đi Hàn Quốc cùng KTC', 'To South Korea with KTC', 'KTC와 함께한 한국 탐방'),
    text: all(
      'Tôi tham gia K-Tech College (KTC) rồi sang Hàn Quốc tham quan các đơn vị ở đó. Chuyến đi mở ra cơ hội làm việc tại Hàn Quốc hoặc làm từ xa ngay ở Việt Nam.',
      'I joined K-Tech College (KTC) and went to South Korea to visit organisations there. The trip opened up a chance to work in Korea, or remotely from Vietnam.',
      'K-Tech College(KTC)에 참여해 한국의 여러 기관을 방문했습니다. 한국에서, 또는 베트남에서 원격으로 일할 기회가 열린 여행이었습니다.',
    ),
    glow: '#ff6f9c',
    shots: [
      pic(
        'korea-kosme',
        [1280, 721],
        [-7, -13, 80],
        all(
          'K-Tech College Insight Trip, 24–28/08/2025.',
          'K-Tech College Insight Trip, 24–28 August 2025.',
          'K-Tech College 인사이트 트립, 2025년 8월 24일~28일.',
        ),
      ),
      pic(
        'korea-hall',
        [960, 1280],
        [37, -5, 26, 60],
        all('Trong sảnh triển lãm.', 'In the exhibition hall.', '전시장 로비에서.'),
      ),
      pic(
        'korea-office',
        [1280, 721],
        [-24, 23, 46, 130],
        all('Buổi gặp ở văn phòng.', 'A meeting at the office.', '사무실 방문.'),
      ),
      pic(
        'korea-lobby',
        [1280, 721],
        [25, 24, 46, 190],
        all('Đoàn K-Tech College.', 'The K-Tech College group.', 'K-Tech College 일행.'),
      ),
    ],
    links: [
      { href: '#journey', text: all('Xem trên bản đồ', 'See it on the map', '지도에서 보기') },
    ],
  },
  {
    id: 'smew',
    act: 'dance',
    year: 2025,
    date: all('08/2025 đến nay', '08/2025 to now', '2025년 8월부터 현재까지'),
    place: all('SMEW Tech, làm từ xa', 'SMEW Tech, remote', 'SMEW Tech, 원격 근무'),
    short: same('SMEW Tech'),
    title: all(
      'Nghiên cứu và làm sản phẩm',
      'Researching and building products',
      '제품 연구와 개발',
    ),
    text: all(
      'Tôi gia nhập SMEW Tech, nghiên cứu và làm sản phẩm từ xa cho đến hôm nay. TestOps cùng hai game Hamlet Together và HOKA đều là sản phẩm tôi làm cho SMEW.',
      'I joined SMEW Tech, where I research and build products remotely to this day. TestOps and the games Hamlet Together and HOKA are all work for SMEW.',
      'SMEW Tech에 합류해 지금까지 원격으로 제품을 연구하고 만들고 있습니다. TestOps와 게임 Hamlet Together, HOKA 모두 SMEW에서 만든 제품입니다.',
    ),
    glow: '#7af8cf',
    shots: [
      pic(
        'testops',
        [1280, 800],
        [-6, -11, 74],
        all(
          'Một kịch bản kiểm thử trong TestOps.',
          'A test flow in TestOps.',
          'TestOps의 테스트 흐름.',
        ),
        { href: '#testops', name: 'SMEW TestOps' },
      ),
      pic(
        'hamlet',
        [1280, 720],
        [-22, 24, 46, 120],
        all(
          'Ngôi làng trong Hamlet Together.',
          'The village in Hamlet Together.',
          'Hamlet Together의 마을.',
        ),
        { href: '#hamlet', name: 'Hamlet Together' },
      ),
      pic(
        'hoka',
        [1280, 616],
        [27, 17, 46, 190],
        all('Một trận đấu trong HOKA.', 'A battle in HOKA.', 'HOKA의 전투 장면.'),
        { href: '#hoka', name: 'HOKA' },
      ),
    ],
  },
  {
    id: 'vppos',
    act: 'flip',
    year: 2026,
    date: all('05/2026 đến nay', '05/2026 to now', '2026년 5월부터 현재까지'),
    place: same('VPPOS'),
    short: same('VPPOS'),
    title: all('Phần mềm bán hàng và ERP', 'Point of sale and ERP', 'POS와 ERP'),
    text: all(
      'Đầu tháng 5/2026, tôi chuyển từ T-VAN HILO sang VPPOS và tiếp tục với cùng nền tảng bán hàng. Ở đây tôi làm Frontend cho nền tảng đó và cho hệ thống ERP, song song với công việc ở SMEW Tech.',
      'In early May 2026 I moved from T-VAN HILO to VPPOS and carried on with the same point-of-sale platform. I build the frontend for it and for the ERP system, alongside my work at SMEW Tech.',
      '2026년 5월 초 T-VAN HILO에서 VPPOS로 옮겨 같은 POS 플랫폼 개발을 이어 가고 있습니다. SMEW Tech 일과 병행하며 이 플랫폼과 ERP 시스템의 프론트엔드를 만듭니다.',
    ),
    glow: '#ffd34d',
    shots: [],
    cards: [
      {
        href: '#experience',
        name: all('Ca làm và thu ngân', 'Shifts and cashiers', '근무조와 계산원'),
        text: all(
          'VPPOS: nhân viên, lịch ca, chấm công',
          'VPPOS: staff, schedules, attendance',
          'VPPOS: 직원, 근무 일정, 출퇴근',
        ),
      },
      {
        href: '#experience',
        name: all('Thuế và hóa đơn', 'Tax and invoices', '세금과 계산서'),
        text: all(
          'VPPOS: kê khai thuế, hóa đơn điện tử',
          'VPPOS: tax declarations, e-invoices',
          'VPPOS: 세금 신고, 전자 세금계산서',
        ),
      },
      {
        href: '#experience',
        name: all('Nhân sự và hợp đồng', 'HR and contracts', '인사와 계약'),
        text: all(
          'ERP: tổ chức, nghỉ phép, hợp đồng điện tử',
          'ERP: organisation, leave, e-contracts',
          'ERP: 조직, 휴가, 전자계약',
        ),
      },
    ],
    links: [
      {
        href: '#experience',
        text: all('Xem công việc ở VPPOS', 'See the work at VPPOS', 'VPPOS에서 하는 일'),
      },
    ],
  },
]
