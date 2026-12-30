import { useRef, type CSSProperties, type PointerEvent } from 'react'
import type { Playback } from './playback'
import { picture } from './pictures'
import type { TrackId } from './room'

const TILT = 50
/** The turntable. The DJ can grab the record and turn it, which moves the song. */
export default function Deck({ id, play, free }: { id: TrackId; play: Playback; free: boolean }) {
  const disc = useRef<HTMLDivElement>(null)
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (!free || e.button) return
    const el = e.currentTarget,
      box = disc.current!.getBoundingClientRect(),
      x = box.left + box.width / 2,
      y = box.top + box.height / 2,
      flat = Math.cos((TILT * Math.PI) / 180)
    const angle = (m: { clientX: number; clientY: number }) =>
      (Math.atan2((m.clientY - y) / flat, m.clientX - x) * 180) / Math.PI
    let last = angle(e),
      time = play.at()
    el.setPointerCapture(e.pointerId)
    play.hold(true)
    play.seek(time)
    const move = (m: globalThis.PointerEvent) => {
      const now = angle(m),
        by = ((now - last + 540) % 360) - 180
      last = now
      time = Math.min(63, Math.max(0, time + by / 90))
      play.seek(time)
    }
    const end = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', end)
      el.removeEventListener('pointercancel', end)
      play.hold(false)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
  }
  return (
    <div
      className="mt-deck"
      data-on={play.playing}
      style={{ '--tilt': TILT + 'deg' } as CSSProperties}
    >
      <div className="mt-plinth">
        <i className="mt-edge" />
        <i className="mt-ring" />
        <div className="mt-disc" ref={disc} data-free={free} onPointerDown={grab}>
          <div className="mt-record">
            <img src={picture(id)} alt="" draggable={false} />
          </div>
          <i className="mt-shine" />
        </div>
        <div className="mt-arm">
          <i />
        </div>
        <i className="mt-knob" />
        <i className="mt-knob two" />
      </div>
    </div>
  )
}
