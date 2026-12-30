/* The loops of ../../v6/sound.ts and three more, played through one bus so that volume, stop and the
   light show all work at once. Everything is made on the device, no file is downloaded. */
type Song = { chords: number[][]; wave: OscillatorType; drums: 0 | 1 | 2; air: number }
const songs: Song[] = [
  {
    chords: [
      [50, 57, 60, 65],
      [46, 53, 57, 62],
      [48, 55, 60, 64],
      [45, 52, 57, 60],
    ],
    wave: 'sine',
    drums: 2,
    air: 0.02,
  },
  {
    chords: [
      [53, 60, 64, 69],
      [52, 59, 62, 67],
      [50, 57, 60, 65],
      [48, 55, 59, 64],
    ],
    wave: 'sine',
    drums: 0,
    air: 0.03,
  },
  {
    chords: [
      [45, 52, 55, 60],
      [41, 48, 52, 57],
      [43, 50, 53, 59],
      [40, 47, 50, 55],
    ],
    wave: 'triangle',
    drums: 1,
    air: 0.035,
  },
  {
    chords: [
      [52, 59, 64, 67],
      [48, 55, 60, 67],
      [50, 57, 62, 66],
      [47, 54, 59, 62],
    ],
    wave: 'triangle',
    drums: 2,
    air: 0.02,
  },
  {
    chords: [
      [50, 57, 62, 66],
      [47, 54, 59, 62],
      [43, 50, 59, 62],
      [45, 52, 57, 61],
    ],
    wave: 'sine',
    drums: 1,
    air: 0.04,
  },
  {
    chords: [
      [53, 57, 60, 67],
      [55, 59, 62, 67],
      [52, 55, 59, 66],
      [57, 60, 64, 71],
    ],
    wave: 'sine',
    drums: 0,
    air: 0.03,
  },
]
const STEP = 0.25,
  AHEAD = 1.3 // seconds; a background tab only gets one timer a second
const hz = (note: number) => 440 * Math.pow(2, (note - 69) / 12)
export const BANDS = 24

export type Player = ReturnType<typeof player>
export function player() {
  let ctx: AudioContext | null = null,
    out: GainNode,
    ear: AnalyserNode,
    hiss: AudioBuffer,
    bus: GainNode | null = null,
    timer = 0,
    level = 0.64 // the slider at 80%, see volume()
  let bins = new Uint8Array(0)

  /** Call from the click itself: browsers only allow sound that a person asked for. */
  const wake = () => {
    try {
      if (!ctx) {
        ctx = new AudioContext()
        ear = ctx.createAnalyser()
        ear.fftSize = 4096
        ear.smoothingTimeConstant = 0.7
        ear.maxDecibels = -22
        ear.minDecibels = -78
        bins = new Uint8Array(ear.frequencyBinCount)
        out = ctx.createGain()
        out.gain.value = level
        ear.connect(out).connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
        hiss = ctx.createBuffer(1, ctx.sampleRate / 5, ctx.sampleRate)
        const data = hiss.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
      void ctx.resume().catch(() => {})
    } catch {
      ctx = null
    }
  }
  const tone = (
    to: AudioNode,
    wave: OscillatorType,
    note: number,
    at: number,
    loud: number,
    rise: number,
    end: number,
  ) => {
    const o = ctx!.createOscillator(),
      g = ctx!.createGain()
    o.type = wave
    o.frequency.value = hz(note)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(loud, at + rise)
    g.gain.exponentialRampToValueAtTime(0.0001, at + end)
    o.connect(g).connect(to)
    o.start(at)
    o.stop(at + end + 0.02)
    return o
  }
  const step = (to: AudioNode, song: Song, n: number, at: number) => {
    const second = Math.floor(n * STEP),
      beat = n % 4,
      chord = song.chords[Math.floor(second / 2) % 4]
    const line = second % 2 ? [2, 1, 3, 1] : [0, 2, 1, 3]
    tone(to, song.wave, chord[line[beat]], at, 0.13, 0.018, 0.47)
    if (n % 2 === 0) tone(to, 'sine', chord[line[beat]] + 12, at + 0.02, 0.035, 0.01, 0.7)
    if (n % 8 === 0) for (const note of chord) tone(to, 'triangle', note, at, song.air, 0.5, 2.3)
    if (n % 8 === 0 || n % 8 === 5) tone(to, 'triangle', chord[0] - 12, at, 0.16, 0.03, 0.8)
    if (song.drums && beat === 0) {
      const drum = tone(to, 'sine', 42, at, song.drums === 2 ? 0.34 : 0.2, 0.004, 0.24)
      drum.frequency.setValueAtTime(130, at)
      drum.frequency.exponentialRampToValueAtTime(46, at + 0.1)
    }
    if (song.drums === 2 && beat === 2) {
      const s = ctx!.createBufferSource(),
        cut = ctx!.createBiquadFilter(),
        g = ctx!.createGain()
      s.buffer = hiss
      cut.type = 'highpass'
      cut.frequency.value = 5200
      g.gain.setValueAtTime(0.05, at)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09)
      s.connect(cut).connect(g).connect(to)
      s.start(at)
      s.stop(at + 0.1)
    }
  }
  const stop = () => {
    clearInterval(timer)
    if (!bus || !ctx) return
    const old = bus
    bus = null
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
    setTimeout(() => {
      old.disconnect()
      // Nothing is playing any more, so the device can let its audio rest.
      if (!bus) void ctx?.suspend().catch(() => {})
    }, 160)
  }
  const play = (track: number, from: number) => {
    stop()
    if (!ctx) return
    void ctx.resume().catch(() => {})
    const to = (bus = ctx.createGain())
    to.connect(ear)
    const zero = ctx.currentTime + 0.06 - from
    let n = Math.ceil(from / STEP)
    const fill = () => {
      while (zero + n * STEP < ctx!.currentTime + AHEAD) {
        const at = zero + n * STEP
        // Steps missed while the device was asleep are dropped, not played all at once.
        if (at >= ctx!.currentTime) step(to, songs[track], n, at)
        n++
      }
    }
    fill()
    timer = window.setInterval(fill, 300)
  }
  return {
    wake,
    play,
    stop,
    /** False when this browser has no audio or keeps it blocked. */
    works: () => ctx?.state === 'running',
    volume(value: number) {
      level = value * value
      if (ctx) out.gain.setTargetAtTime(level, ctx.currentTime, 0.02)
    },
    /** How loud each band is right now, from low to high, 0 to 1. */
    read(into: Float32Array) {
      if (!ctx || ctx.state !== 'running') return false
      ear.getByteFrequencyData(bins)
      const width = ctx.sampleRate / ear.fftSize
      for (let i = 0; i < BANDS; i++) {
        const a = 45 * Math.pow(26, i / BANDS),
          b = 45 * Math.pow(26, (i + 1) / BANDS)
        let top = 0
        for (let k = Math.floor(a / width); k <= Math.ceil(b / width); k++)
          top = Math.max(top, bins[k] ?? 0)
        into[i] = top / 255
      }
      return true
    },
    close() {
      stop()
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}
/** The same loop as light only, for a device that cannot play it. */
export function silent(track: number, at: number, into: Float32Array) {
  const song = songs[track],
    n = Math.floor(at / STEP),
    second = Math.floor(at)
  const chord = song.chords[Math.floor(second / 2) % 4],
    line = second % 2 ? [2, 1, 3, 1] : [0, 2, 1, 3]
  const fade = 1 - (at / STEP - n) * 0.7
  for (let i = 0; i < BANDS; i++) {
    const near = (note: number) => {
      const band = (BANDS * Math.log(hz(note) / 45)) / Math.log(26)
      return Math.max(0, 1 - Math.abs(band - i - 0.5) / 1.6)
    }
    const drum = song.drums && i < 4 ? 1 - (at % 1) : 0
    into[i] = Math.max(
      near(chord[line[n % 4]]) * fade,
      near(chord[line[n % 4]] + 12) * fade * 0.7,
      near(chord[0] - 12) * 0.6,
      drum * 0.8,
      0.12,
    )
  }
}
