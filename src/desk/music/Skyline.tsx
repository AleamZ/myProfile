import { useEffect, useRef, type RefObject } from 'react'
import { still } from '../kit'
import type { Playback } from './playback'
import { LENGTH, tracks, type TrackId } from './room'
import { city as cityOn } from './city'
import { BANDS, silent } from './sound'

/** Draws the city, and hands the beat and the turn of the record to the styles of its stage. */
export default function Skyline({
  id,
  play,
  shown,
  stage,
}: {
  id: TrackId
  play: Playback
  shown: boolean
  stage: RefObject<HTMLElement | null>
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    levels = useRef(new Float32Array(BANDS))
  const { running, sound, at, seconds } = play
  useEffect(() => {
    if (!shown || !canvas.current || !stage.current) return
    const city = cityOn(canvas.current),
      now = levels.current,
      heard = new Float32Array(BANDS),
      style = stage.current.style,
      track = tracks.findIndex((x) => x.id === id),
      calm = still()
    let frame = 0
    const paint = () => {
      const time = at()
      let loud = 0
      if (running && !calm && !sound.read(heard)) silent(track, time, heard)
      for (let i = 0; i < BANDS; i++) {
        if (calm) now[i] = running ? 0.3 + 0.5 * Math.abs(Math.sin(i * 1.9 + track)) : 0
        else if (running) now[i] += (heard[i] - now[i]) * (heard[i] > now[i] ? 0.55 : 0.16)
        else now[i] *= 0.92
        loud = Math.max(loud, now[i])
      }
      const beat = (now[1] + now[2] + now[3] + now[4]) / 4
      style.setProperty('--beat', beat.toFixed(3))
      style.setProperty('--turn', (calm ? 0 : (time * 90) % 360).toFixed(1) + 'deg')
      style.setProperty('--at', (time / LENGTH).toFixed(4))
      city.draw(id, now, calm ? 0 : time, running ? 1 : 0)
      frame = !calm && (running || loud > 0.01) ? requestAnimationFrame(paint) : 0
    }
    const fit = new ResizeObserver(() => {
      city.size()
      if (!frame) paint()
    })
    city.size()
    paint()
    fit.observe(canvas.current)
    return () => {
      fit.disconnect()
      cancelAnimationFrame(frame)
    }
    // While it plays the loop reads the clock itself; when it is paused a new position is drawn once.
  }, [id, running, shown, sound, at, stage, running ? 0 : seconds]) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={canvas} aria-hidden="true" />
}
