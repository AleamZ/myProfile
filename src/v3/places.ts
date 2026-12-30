import type { Localized } from '../i18n/lang'

const local = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko })
export const labels = {
  title: local('Những nơi trên hành trình', 'Places on my journey', '여정 속 장소들'),
  prev: local('Điểm trước', 'Previous stop', '이전 장소'),
  next: local('Điểm tiếp theo', 'Next stop', '다음 장소'),
  album: local('Ảnh và video', 'Photos and videos', '사진 및 영상'),
  close: local('Đóng', 'Close', '닫기'),
  zoom: local('Phóng to Việt Nam', 'Zoom to Vietnam', '베트남 확대'),
  world: local('Toàn cảnh', 'Globe view', '지구 전체 보기'),
}
export const places = [
  {
    id: 'an-giang',
    point: [105.43, 10.38],
    label: [156, 365],
    name: local('An Giang', 'An Giang', '안장'),
    tag: local('Quê hương', 'Hometown', '고향'),
    story: local(
      'Tôi đến từ An Giang. Với tôi, hành trình này bắt đầu ở miền Tây Nam Bộ.',
      'I come from An Giang. My story starts in the Mekong Delta of southern Vietnam.',
      '제 고향은 안장입니다. 제 여정은 베트남 남부 메콩 델타에서 시작됩니다.',
    ),
  },
  {
    id: 'hcm',
    point: [106.7, 10.78],
    label: [360, 504],
    name: local('TP. Hồ Chí Minh', 'Ho Chi Minh City', '호찌민시'),
    tag: local('Hiện tại', 'Current base', '현재 거주지'),
    story: local(
      'Tôi đang sống và làm việc tại TP. Hồ Chí Minh. Đây là nơi tôi phát triển các sản phẩm web và game cùng đồng đội.',
      'I live and work in Ho Chi Minh City, where I build web products and games with my team.',
      '현재 호찌민시에 살면서 동료들과 웹 서비스와 게임을 만들고 있습니다.',
    ),
  },
  {
    id: 'ha-noi',
    point: [105.85, 21.03],
    label: [185, 212],
    name: local('Hà Nội', 'Hanoi', '하노이'),
    tag: local('Thủ đô', 'Capital', '수도'),
    story: local(
      'Hà Nội là thủ đô của Việt Nam, nằm bên sông Hồng ở miền Bắc.',
      'Hanoi is the capital of Vietnam, on the Red River in the north.',
      '베트남의 수도 하노이는 북부 홍강 유역에 자리합니다.',
    ),
  },
  {
    id: 'kuala-lumpur',
    point: [101.69, 3.14],
    label: [218, 542],
    name: local('Kuala Lumpur', 'Kuala Lumpur', '쿠알라룸푸르'),
    tag: local(
      'Malaysia · Chuyến đi cùng trường',
      'Malaysia · School visit',
      '말레이시아 · 학교 탐방',
    ),
    story: local(
      'Tôi cùng trường đến Kuala Lumpur để tìm hiểu văn hóa địa phương, tham quan cơ sở vật chất và quan sát cách mọi người làm việc.',
      'I travelled to Kuala Lumpur with my school to explore local culture, tour facilities and see how people worked.',
      '학교와 함께 쿠알라룸푸르를 방문해 현지 문화를 체험하고 시설과 업무 방식을 살펴봤습니다.',
    ),
  },
  {
    id: 'seoul',
    point: [126.98, 37.57],
    label: [475, 133],
    name: local('Seoul', 'Seoul', '서울'),
    tag: local('Hàn Quốc · KTC', 'South Korea · KTC', '대한민국 · KTC'),
    story: local(
      'Qua chương trình KTC, tôi được chọn tham gia chuyến đi Hàn Quốc. Tại Seoul, tôi có một buổi phỏng vấn và đến thăm các doanh nghiệp địa phương.',
      'Through KTC, I was selected for a trip to South Korea. In Seoul, I took part in an interview and visited local companies.',
      'KTC를 통해 한국 방문 기회를 얻었습니다. 서울에서 인터뷰에 참여하고 현지 기업을 방문했습니다.',
    ),
  },
]
export const islands = [
  { name: 'Hoàng Sa', point: [112, 16.5], label: [410, 262] },
  { name: 'Trường Sa', point: [114, 9.5], label: [425, 368] },
]
export const landmarks = [...places, ...islands]
export const media = import.meta.glob<string>(
  './memories/*/*.{jpg,jpeg,webp,png,avif,mp4,webm,JPG,JPEG,PNG,MP4}',
  { eager: true, query: '?url', import: 'default' },
)
export function album(id: string, files = media) {
  return Object.entries(files)
    .filter(([path]) => path.startsWith('./memories/' + id + '/'))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, url]) => ({ url, video: /\.(mp4|webm)$/i.test(path) }))
}
