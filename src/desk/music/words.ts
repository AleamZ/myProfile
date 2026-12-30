import type { Tr } from '../kit'
import { nameOf, type Entry, type Who } from './room'

export const whoIs = (t: Tr, who: Who) =>
  who === 'you' ? t('Bạn', 'You', '나') : { linh: 'Linh', duy: 'Duy', jisoo: 'Jisoo' }[who]
export function spoken(t: Tr, { text, line, track }: Entry) {
  if (text !== undefined || !line) return text ?? ''
  const song = track ? nameOf(track) : ''
  return {
    hello: t(
      'Chào bạn, cả phòng đang chờ bạn bấm phát đấy.',
      'Hi! We were waiting for you to press play.',
      '안녕하세요! 재생을 눌러 주시길 기다리고 있었어요.',
    ),
    tip: t(
      'Bạn cứ nhắn tên bài, ví dụ Slow Tide, tụi mình sẽ thêm vào hàng đợi.',
      'Write the name of a song, like Slow Tide, and one of us will queue it.',
      'Slow Tide처럼 곡 이름을 적어 주시면 대기열에 넣을게요.',
    ),
    added: t(
      `Mình vừa thêm ${song} vào hàng đợi.`,
      `I just added ${song} to the queue.`,
      `방금 ${song} 곡을 대기열에 넣었어요.`,
    ),
    voted: t(
      `Mình bình chọn cho ${song} rồi nhé.`,
      `${song} has my vote.`,
      `${song} 곡에 투표했어요.`,
    ),
    playing: t(
      `${song} đang phát đây.`,
      `${song} is the one playing now.`,
      `지금 ${song} 곡이 나오고 있어요.`,
    ),
    skip: t('Được, mình chuyển bài nhé.', 'Sure, skipping it.', '네, 다음 곡으로 넘길게요.'),
    yours: t('Bạn làm DJ nhé.', 'The deck is yours.', '이제 DJ를 맡아 주세요.'),
    thanks: t(
      'Cảm ơn, để mình chọn nhạc.',
      'Thanks, I will take it from here.',
      '고마워요, 이제 제가 틀게요.',
    ),
    r0: t(
      'Nghe chung thế này vui thật.',
      'Listening together is more fun.',
      '같이 들으니까 더 좋네요.',
    ),
    r1: t(
      'Thích bài nào thì bạn bình chọn để bài đó lên trước.',
      'Vote for the song you like and it moves up.',
      '마음에 드는 곡에 투표하면 순서가 올라가요.',
    ),
    r2: t(
      'Bài này hợp để nghe buổi tối.',
      'This one is good for the evening.',
      '저녁에 듣기 좋은 곡이에요.',
    ),
    r3: t('Mình cũng nghĩ vậy.', 'I think so too.', '저도 그렇게 생각해요.'),
  }[line]
}
