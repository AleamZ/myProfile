import './media.css'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Play, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { words } from '../v5/catalog'
import { draw, mostFrequent } from './pascal'
import type { Shot } from './stops'

const small = (shot: Shot) => shot.src + '-s.webp'
const large = (shot: Shot) => shot.src + '.webp'

/** A picture of the story. A clip plays silently on top of its first frame while `playing`. */
export function Still({ shot, sizes, playing }: { shot: Shot; sizes: string; playing?: boolean }) {
  const { lang } = useLang()
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (playing) video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [playing])
  return (
    <>
      <img
        src={large(shot)}
        srcSet={`${small(shot)} 640w, ${large(shot)} ${shot.size[0]}w`}
        sizes={sizes}
        width={shot.size[0]}
        height={shot.size[1]}
        alt={shot.text[lang]}
        decoding="async"
        draggable={false}
      />
      {shot.clip && playing && (
        <video ref={video} src={shot.clip} muted loop playsInline autoPlay aria-hidden />
      )}
      {shot.name && <b className="st-name">{shot.name}</b>}
      {shot.sound && (
        <span className="st-play" aria-hidden>
          <Play size={20} fill="currentColor" />
        </span>
      )}
    </>
  )
}

/** All pictures of one stop, large. */
export function Viewer({
  shots,
  index,
  go,
  close,
}: {
  shots: Shot[]
  index: number
  go: (i: number) => void
  close: () => void
}) {
  const { lang } = useLang(),
    tr = words(lang)
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => box.current?.showModal(), [])
  const shot = shots[index],
    many = shots.length > 1
  const turn = (by: number) => go((index + by + shots.length) % shots.length)
  return (
    <dialog
      ref={box}
      className="st-viewer"
      data-lenis-prevent
      aria-label={shot.text[lang]}
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && box.current?.close()}
      onKeyDown={(e) => {
        if (!many || (e.target as Element).tagName === 'VIDEO') return
        if (e.key === 'ArrowLeft') turn(-1)
        if (e.key === 'ArrowRight') turn(1)
      }}
    >
      {shot.sound ? (
        <video
          key={shot.sound}
          src={shot.sound}
          poster={large(shot)}
          controls
          autoPlay
          playsInline
        />
      ) : shot.clip ? (
        <video
          key={shot.clip}
          src={shot.clip}
          poster={large(shot)}
          muted
          loop
          controls
          autoPlay
          playsInline
        />
      ) : (
        <img
          key={shot.src}
          src={large(shot)}
          width={shot.size[0]}
          height={shot.size[1]}
          alt={shot.text[lang]}
        />
      )}
      <div className="st-bar">
        <p aria-live="polite">{shot.text[lang]}</p>
        {many && (
          <>
            <button aria-label={tr('Ảnh trước', 'Previous', '이전 사진')} onClick={() => turn(-1)}>
              <ArrowLeft />
            </button>
            <span>
              {index + 1}/{shots.length}
            </span>
            <button aria-label={tr('Ảnh sau', 'Next', '다음 사진')} onClick={() => turn(1)}>
              <ArrowRight />
            </button>
          </>
        )}
        <button aria-label={tr('Đóng', 'Close', '닫기')} onClick={() => box.current?.close()}>
          <X />
        </button>
      </div>
    </dialog>
  )
}

/** The program from the 2017 screenshot, running again. */
export function Pascal() {
  const { lang } = useLang(),
    tr = words(lang)
  const [numbers, deal] = useState([3, 7, 1, 7, 4, 7, 2, 5])
  return (
    <div className="st-pascal">
      <p>
        <span>input.Txt</span> {numbers.join(' ')}
      </p>
      <output>{mostFrequent(numbers)}</output>
      <button onClick={() => deal(draw(8))}>
        {tr('Chạy với dãy khác', 'Run with other numbers', '다른 수로 실행')}
      </button>
    </div>
  )
}
