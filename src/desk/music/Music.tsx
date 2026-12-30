import './music.css'
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { About, ProjectTabs, useSection, useText, type AppProps } from '../kit'
import { Icon } from './icons'
import { usePlayback } from './playback'
import { picture } from './pictures'
import { first, nameOf, room, tracks } from './room'
import RoomView from './RoomView'
import Skyline from './Skyline'

export default function Music({ mini, shown, go, open }: AppProps) {
  const { t } = useText()
  const [s, act] = useReducer(room, first)
  const [view, show] = useState<'use' | 'about'>('use')
  const track = tracks.findIndex((x) => x.id === s.now)
  const play = usePlayback(
    track,
    s.round,
    shown,
    useCallback(() => act({ do: 'next', by: 'the end' }), []),
  )
  const stage = useRef<HTMLDivElement>(null)
  useSection(go, (section) => show(section === 'about' ? 'about' : 'use'))
  // Sample listeners answer after a moment, and wait while the window is away.
  const waiting = s.todo[0]
  useEffect(() => {
    if (!shown || !waiting) return
    const timer = setTimeout(() => act({ do: 'answer' }), 1500)
    return () => clearTimeout(timer)
  }, [shown, waiting])
  const skip = () => act(s.dj === 'you' ? { do: 'next', by: 'you' } : { do: 'ask', for: 'skip' })
  const playName = play.playing ? t('Tạm dừng', 'Pause', '일시정지') : t('Phát', 'Play', '재생')

  if (mini)
    return (
      <div className="mt mt-mini" ref={stage}>
        <Skyline id={s.now} play={play} shown={shown} stage={stage} />
        <button
          className="mt-record"
          aria-label={t('Vào phòng nghe nhạc', 'Enter the listening room', '청취방 들어가기')}
          onClick={() => open('music-together')}
        >
          <img src={picture(s.now)} alt="" />
        </button>
        <div>
          <p>
            <b>{nameOf(s.now)}</b>
            <span>{t('Nhạc mẫu', 'Sample music', '샘플 음악')}</span>
          </p>
          <button className="mt-play" aria-label={playName} onClick={play.toggle}>
            <Icon of={play.playing ? 'pause' : 'play'} />
          </button>
          <button
            className="mt-next"
            aria-label={
              s.dj === 'you'
                ? t('Chuyển bài', 'Next song', '다음 곡')
                : t('Xin chuyển bài', 'Ask to skip', '다음 곡 요청')
            }
            onClick={skip}
          >
            <Icon of="next" />
          </button>
        </div>
      </div>
    )
  return (
    <div className="mt" data-view={view}>
      <header>
        <ProjectTabs view={view} show={show} use={t('Phòng nghe', 'Listening room', '청취방')} />
        {view === 'use' && (
          <p>
            {t(
              'Phòng mô phỏng: Linh, Duy và Jisoo là nhân vật hư cấu, nhạc được tạo ngay trên máy bạn.',
              'A simulation: Linh, Duy and Jisoo are made up, and the music is generated on your device.',
              '시뮬레이션입니다. 참가자는 가상 인물이며 음악은 기기에서 만들어집니다.',
            )}
          </p>
        )}
      </header>
      {view === 'about' ? (
        <div className="mt-about">
          <About id="music-together">
            <p className="mt-note">
              {t(
                'Phòng dùng thử là bản mô phỏng tôi làm riêng cho trang này. Bình chọn, xin chuyển bài và xin làm DJ chỉ có ở đây. Ứng dụng thật phát nhạc từ YouTube.',
                'The room here is a simulation I made for this page. Voting, asking to skip and asking to be the DJ exist only here. The real app plays YouTube.',
                '여기의 청취방은 이 페이지를 위해 만든 시뮬레이션입니다. 투표, 다음 곡 요청, DJ 요청은 여기에만 있습니다. 실제 앱은 YouTube 음악을 재생합니다.',
              )}
            </p>
          </About>
        </div>
      ) : (
        <RoomView s={s} act={act} play={play} shown={shown} skip={skip} playName={playName} />
      )}
    </div>
  )
}
