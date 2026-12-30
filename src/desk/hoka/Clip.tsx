import { useEffect, useRef, useState } from 'react'
import { still, useText } from '../kit'

const saving = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

/** The widget on the desktop: real gameplay that plays by itself, or its picture and a button. */
export default function Clip({ shown }: { shown: boolean }) {
  const { lang, t } = useText()
  const [on, set] = useState(() => !still() && !saving()),
    [rolling, roll] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  // Eight silent seconds of the battle. The whole recording is ten times as big.
  const src = `/projects/hoka/assets/gameplay/${lang}/clip.mp4`
  useEffect(() => {
    const el = video.current!
    if (!on || !shown) return el.pause()
    if (el.getAttribute('src') !== src) el.src = src
    el.play().catch(() => {})
  }, [on, shown, src])
  useEffect(() => {
    const el = video.current!
    return () => {
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
  }, [])
  return (
    <div className="hk hk-clip">
      <video
        ref={video}
        poster="/work/hoka.webp"
        muted
        loop
        playsInline
        preload="none"
        aria-label={t('Cảnh chơi HOKA', 'HOKA gameplay', 'HOKA 플레이 영상')}
        data-rolling={rolling}
        onPlaying={() => roll(true)}
      />
      <button
        data-big={!on && !rolling}
        aria-label={
          on
            ? t('Dừng video', 'Pause the video', '영상 멈추기')
            : t('Phát video', 'Play the video', '영상 재생')
        }
        onClick={() => set(!on)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={on ? 'M3 2h3.6v12H3zM9.4 2H13v12H9.4z' : 'M3.5 1.5l10 6.5-10 6.5z'} />
        </svg>
      </button>
    </div>
  )
}
