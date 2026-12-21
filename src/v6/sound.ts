// Original four-beat loops. Schedule with the audio clock, independent of WebGL FPS.
const chords = [
  [
    [50, 57, 60, 65],
    [46, 53, 57, 62],
    [48, 55, 60, 64],
    [45, 52, 57, 60],
  ],
  [
    [53, 60, 64, 69],
    [52, 59, 62, 67],
    [50, 57, 60, 65],
    [48, 55, 59, 64],
  ],
  [
    [45, 52, 55, 60],
    [41, 48, 52, 57],
    [43, 50, 53, 59],
    [40, 47, 50, 55],
  ],
]
export function bar(ctx: AudioContext, track: number, second: number) {
  const now = ctx.currentTime
  const chord = chords[track][Math.floor(second / 2) % 4]
  const notes = second % 2 ? [2, 1, 3, 1] : [0, 2, 1, 3]
  notes.forEach((n, i) => {
    const oscillator = ctx.createOscillator()
    const envelope = ctx.createGain()
    const start = now + i * 0.25
    oscillator.type = track === 2 ? 'triangle' : 'sine'
    oscillator.frequency.value = 440 * Math.pow(2, (chord[n] - 69) / 12)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(0.07, start + 0.018)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.47)
    oscillator.connect(envelope).connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.48)
  })
}
