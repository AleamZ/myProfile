import { useEffect, useRef, useState } from 'react'
import { useText } from '../kit'
import { videoOf } from './genes'

const SHOTS = ['00_ho', '10_trang_tri', '06_daisen', '12_gen'] as const

/** Real footage and pictures of the game, in the language of the page. */
export default function Film({ shown }: { shown: boolean }) {
  const { lang, t } = useText()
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
  }, [rolling, lang])
  const text = {
    '00_ho': t(
      'Hồ cá và đàn cá Ngũ Hành.',
      'The pond and its five-element fish.',
      '연못과 오행 물고기들.',
    ),
    '10_trang_tri': t(
      'Chọn cây, đá để trang trí hồ.',
      'Choosing plants and rocks for the pond.',
      '연못을 꾸밀 수초와 바위 고르기.',
    ),
    '06_daisen': t(
      'Đặt trứng lên đài sen để ấp.',
      'Placing an egg on the lotus platform.',
      '연꽃 부화대에 알 올리기.',
    ),
    '12_gen': t(
      'Game so sánh cá thuần và cá lai.',
      'The game compares pure and hybrid fish.',
      '게임에서 순종과 잡종을 비교하는 화면.',
    ),
  }
  const shot = (name: string) => '/projects/hoka/assets/screens/' + lang + '/' + name + '.jpg'
  const poster = shot('20_tran_doi_chon_bai')
  return (
    <section className="hk-film" aria-labelledby="hk-film">
      <h2 id="hk-film">{t('Cảnh chơi thật', 'Real gameplay', '실제 플레이 화면')}</h2>
      <figure>
        {at < 0 && rolling ? (
          <video
            key={lang}
            ref={video}
            src={videoOf(lang)}
            poster={poster}
            controls
            playsInline
            preload="none"
            tabIndex={-1}
            aria-label={t('Cảnh chơi HOKA', 'HOKA gameplay', 'HOKA 플레이 영상')}
          />
        ) : (
          <img
            src={at < 0 ? poster : shot(SHOTS[at])}
            width="2340"
            height="1080"
            loading="lazy"
            alt=""
          />
        )}
        {at < 0 && !rolling && (
          <button className="go hk-play" onClick={() => roll(true)}>
            <svg viewBox="0 0 12 14" aria-hidden="true">
              <path d="M1 1l10 6-10 6z" />
            </svg>
            {t('Xem cảnh chơi', 'Watch the gameplay', '플레이 영상 보기')}
          </button>
        )}
      </figure>
      <div>
        <p role="status">
          {at < 0
            ? t(
                'Một trận đấu được quay ngay trong game.',
                'A battle recorded in the game.',
                '게임에서 직접 녹화한 전투입니다.',
              )
            : text[SHOTS[at]]}
        </p>
        <ul>
          <li>
            <button
              aria-pressed={at < 0}
              onClick={() => {
                pick(-1)
                roll(false)
              }}
            >
              <img
                src={poster}
                width="2340"
                height="1080"
                loading="lazy"
                alt={t('Video', 'Video', '영상')}
              />
            </button>
          </li>
          {SHOTS.map((name, i) => (
            <li key={name}>
              <button
                aria-pressed={at === i}
                onClick={() => {
                  pick(i)
                  roll(false)
                }}
              >
                <img src={shot(name)} width="2340" height="1080" loading="lazy" alt={text[name]} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
