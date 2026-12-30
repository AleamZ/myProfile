import { useCallback, useEffect, useRef, useState } from 'react'
import { LENGTH } from './room'
import { player, type Player } from './sound'

export type Playback = {
  sound: Player
  volume: number
  setVolume: (value: number) => void
  playing: boolean
  /** Playing, and nobody is holding the record. */
  running: boolean
  /** True when this device gives no sound. The room goes on as light only. */
  mute: boolean
  seconds: number
  at: () => number
  toggle: () => void
  seek: (at: number) => void
  hold: (on: boolean) => void
}
export function usePlayback(
  track: number,
  round: number,
  shown: boolean,
  ended: () => void,
): Playback {
  const [sound] = useState(player)
  const [playing, set] = useState(false),
    [held, hold] = useState(false),
    [mute, setMute] = useState(false),
    [seconds, tell] = useState(0),
    [volume, setVolume] = useState(0.8)
  const [cue, move] = useState({ round, at: 0 })
  const clock = useRef({ from: 0, since: 0 }),
    end = useRef(ended)
  const start = cue.round === round ? cue.at : 0,
    running = playing && !held
  const at = useCallback(() => {
    const { from, since } = clock.current
    return Math.min(LENGTH, from + (since ? (performance.now() - since) / 1000 : 0))
  }, [])
  useEffect(() => {
    end.current = ended
  })
  useEffect(() => {
    clock.current = { from: start, since: running ? performance.now() : 0 }
    tell(start)
    if (!running) return
    sound.play(track, start)
    const tick = setInterval(() => {
      tell(at())
      if (at() >= LENGTH) end.current()
    }, 250)
    const check = setTimeout(() => setMute(!sound.works()), 900)
    return () => {
      clearInterval(tick)
      clearTimeout(check)
      sound.stop()
    }
  }, [running, track, round, start, cue, sound, at])
  const pause = useCallback(() => {
    move({ round, at: at() })
    set(false)
  }, [round, at])
  useEffect(() => {
    if (!shown && playing) pause()
  }, [shown, playing, pause])
  useEffect(() => () => sound.close(), [sound])
  return {
    sound,
    volume,
    setVolume: (value) => {
      setVolume(value)
      sound.volume(value)
    },
    playing,
    running,
    mute,
    seconds,
    at,
    toggle: () => {
      if (playing) return pause()
      sound.wake()
      set(true)
    },
    seek: (to) => move({ round, at: Math.min(LENGTH - 0.5, Math.max(0, to)) }),
    hold,
  }
}
