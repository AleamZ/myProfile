import { useEffect, useRef, useState } from 'react'
import { useText } from '../kit'

const base = '/projects/hamlet/'
const shots = ['plaza', 'build', 'market', 'catch', 'ride', 'fire-circle', 'night-fishing'] as const

/** The trailer and real pictures of the game. Nothing of the trailer is fetched before it is asked for. */
export default function Photos({ shown }: { shown: boolean }) {
  const { t } = useText()
  const [at, pick] = useState(-1),
    [rolling, roll] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (!shown) video.current?.pause()
  }, [shown])
  useEffect(() => {
    const el = video.current
    if (!rolling || !el) return
    el.focus()
    void el.play().catch(() => {})
    return () => {
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
  }, [rolling])
  const text: Record<(typeof shots)[number], string> = {
    plaza: t(
      'Hai người bạn gặp nhau ở quảng trường.',
      'Two friends meet in the village square.',
      '마을 광장에서 만난 두 친구.',
    ),
    build: t(
      'Căn nhà gỗ mới dựng ven làng.',
      'A new wooden house at the edge of the village.',
      '마을 가장자리에 새로 지은 나무집.',
    ),
    market: t(
      'Trò chuyện trước sạp ở phiên chợ.',
      'A chat by the market stall.',
      '시장 가판대 앞에서 나누는 대화.',
    ),
    catch: t(
      'Cá mắc câu vọt lên khỏi mặt nước.',
      'A hooked fish leaps out of the water.',
      '낚싯바늘에 걸려 물 위로 뛰어오른 물고기.',
    ),
    ride: t(
      'Dạo đường làng trên lưng ngựa.',
      'Riding a horse down the village road.',
      '말을 타고 달리는 마을 길.',
    ),
    'fire-circle': t(
      'Bạn bè quây quần bên lửa trại.',
      'Friends around the campfire.',
      '모닥불 앞에 모인 친구들.',
    ),
    'night-fishing': t(
      'Thả câu từ bến gỗ lúc trời tối.',
      'Fishing from the jetty after dark.',
      '어두워진 뒤 나무 부두에서 하는 낚시.',
    ),
  }
  const choose = (next: number) => {
    roll(false)
    pick(next)
  }
  return (
    <section className="ht-photos" aria-labelledby="ht-photos">
      <h2 id="ht-photos">
        {t('Trailer và ảnh trong game', 'Trailer and game pictures', '게임 트레일러와 사진')}
      </h2>
      <figure>
        {at < 0 && rolling ? (
          <video
            ref={video}
            src={base + 'assets/trailer-v6-2.mp4'}
            poster={base + 'assets/gallery/dock.webp'}
            controls
            playsInline
            preload="none"
            tabIndex={-1}
            aria-label={t(
              'Trailer Hamlet Together',
              'Hamlet Together trailer',
              'Hamlet Together 트레일러',
            )}
          />
        ) : (
          <img
            src={base + 'assets/gallery/' + (at < 0 ? 'dock' : shots[at]) + '.webp'}
            width="1360"
            height="570"
            loading="lazy"
            alt=""
          />
        )}
        {at < 0 && !rolling && (
          <button className="go ht-play" onClick={() => roll(true)}>
            <svg viewBox="0 0 12 14" aria-hidden="true">
              <path d="M1 1l10 6-10 6z" />
            </svg>
            {t('Xem trailer', 'Watch the trailer', '트레일러 보기')}
          </button>
        )}
        <figcaption role="status">
          {at < 0
            ? t(
                'Câu cá, xuống mỏ, lò rèn, phiên chợ, rồi quây quần bên bếp lửa khi trời tối.',
                'Fishing, the mine, the forge and the market, then the campfire after dark.',
                '낚시와 광산, 대장간, 시장을 지나 밤이 되면 모닥불 앞에 모입니다.',
              )
            : text[shots[at]]}
        </figcaption>
      </figure>
      <ul>
        {(['dock', ...shots] as const).map((name, i) => (
          <li key={name}>
            <button aria-pressed={at === i - 1} onClick={() => choose(i - 1)}>
              <img
                src={base + 'art/previews/' + name + '.webp'}
                width="480"
                height="201"
                loading="lazy"
                alt={name === 'dock' ? t('Trailer', 'Trailer', '트레일러') : text[name]}
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
