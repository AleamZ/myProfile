export const LENGTH = 64
export const tracks = [
  { id: 'neon-rain', name: 'Neon Rain' },
  { id: 'paper-moon', name: 'Paper Moon' },
  { id: 'low-orbit', name: 'Low Orbit' },
  { id: 'night-market', name: 'Night Market' },
  { id: 'slow-tide', name: 'Slow Tide' },
  { id: 'glass-garden', name: 'Glass Garden' },
] as const
export type TrackId = (typeof tracks)[number]['id']
export const nameOf = (id: TrackId) => tracks.find((x) => x.id === id)!.name

export const listeners = ['linh', 'duy', 'jisoo'] as const
export type Listener = (typeof listeners)[number]
export type Who = 'you' | Listener
export const people: Who[] = ['linh', 'you', 'duy', 'jisoo']

/** What a sample listener says, written out by the window in the visitor's language. */
export type Line = 'hello' | 'tip' | 'added' | 'voted' | 'playing' | 'skip' | 'yours' | 'thanks'
export type Reply = 'r0' | 'r1' | 'r2' | 'r3'
export type Entry = { id: number; who: Who; text?: string; line?: Line | Reply; track?: TrackId }
export type Queued = { track: TrackId; by: Who; votes: Who[]; at: number }
type Answer = { who: Listener } & (
  { do: 'answer'; text: string } | { do: 'skip' } | { do: 'hand over' } | { do: 'thank' }
)
export type Room = {
  dj: Who
  now: TrackId
  by: Who
  /** Counts every start, so the same song can begin again. */
  round: number
  queue: Queued[]
  chat: Entry[]
  /** What the sample listeners still have to do. They take a moment, like people. */
  todo: Answer[]
  seq: number
}
export type Act =
  | { do: 'add' | 'vote'; track: TrackId; by: Who }
  | { do: 'next'; by: Who | 'the end' }
  | { do: 'say'; text: string }
  | { do: 'ask'; for: 'skip' | 'dj' }
  | { do: 'pass'; to: Listener }
  | { do: 'answer' }

export const first: Room = {
  dj: 'you',
  now: 'neon-rain',
  by: 'linh',
  round: 0,
  queue: [
    { track: 'paper-moon', by: 'duy', votes: ['duy', 'jisoo'], at: 1 },
    { track: 'low-orbit', by: 'jisoo', votes: ['jisoo'], at: 2 },
    { track: 'night-market', by: 'linh', votes: [], at: 3 },
  ],
  chat: [
    { id: 4, who: 'linh', line: 'hello' },
    { id: 5, who: 'duy', line: 'tip' },
  ],
  todo: [],
  seq: 5,
}
/** Most votes first. Songs with as many votes keep the order they were added in. */
export const inOrder = (queue: Queued[]) =>
  [...queue].sort((a, b) => b.votes.length - a.votes.length || a.at - b.at)
export const library = (s: Room) =>
  tracks.filter((x) => x.id !== s.now && !s.queue.some((q) => q.track === x.id))

const say = (s: Room, entry: Omit<Entry, 'id'>): Room => ({
  ...s,
  seq: s.seq + 1,
  chat: [...s.chat, { ...entry, id: s.seq + 1 }].slice(-40),
})
const add = (s: Room, track: TrackId, by: Who): Room =>
  library(s).some((x) => x.id === track)
    ? { ...s, seq: s.seq + 1, queue: [...s.queue, { track, by, votes: [by], at: s.seq + 1 }] }
    : s
const vote = (s: Room, track: TrackId, by: Who): Room => ({
  ...s,
  queue: s.queue.map((q) =>
    q.track !== track
      ? q
      : {
          ...q,
          votes: q.votes.includes(by) ? q.votes.filter((v) => v !== by) : [...q.votes, by],
        },
  ),
})
function next(s: Room): Room {
  const [top, ...rest] = inOrder(s.queue)
  const played: Room = { ...s, now: top.track, by: top.by, round: s.round + 1, queue: rest }
  if (rest.length) return played
  // The room never goes quiet: someone adds a song when the last one starts.
  const who = listeners[s.round % listeners.length],
    track = library(played)[s.round % library(played).length].id
  return say(add(played, track, who), { who, line: 'added', track })
}
const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')
/** A song named in the message gets added or voted for. Anything else gets a short reply. */
function reply(s: Room, who: Listener, text: string): Room {
  const named = tracks.find((x) => plain(text).includes(x.name.toLowerCase()))
  if (!named) return say(s, { who, line: `r${s.seq % 4}` as Reply })
  const track = named.id
  if (track === s.now) return say(s, { who, line: 'playing', track })
  const queued = s.queue.find((q) => q.track === track)
  if (!queued) return say(add(s, track, who), { who, line: 'added', track })
  return say(queued.votes.includes(who) ? s : vote(s, track, who), { who, line: 'voted', track })
}
export function room(s: Room, a: Act): Room {
  switch (a.do) {
    case 'add':
      return add(s, a.track, a.by)
    case 'vote':
      return vote(s, a.track, a.by)
    case 'next':
      return a.by === 'the end' || a.by === s.dj ? next(s) : s
    case 'say': {
      const text = a.text.trim().slice(0, 200)
      if (!text) return s
      const who = listeners[s.seq % listeners.length]
      return {
        ...say(s, { who: 'you', text }),
        todo: [...s.todo, { who, do: 'answer', text }],
      }
    }
    case 'ask': {
      const wish = a.for === 'dj' ? 'hand over' : 'skip'
      // Asking for the same thing twice does not make anyone faster.
      if (s.dj === 'you' || s.todo.some((x) => x.do === wish)) return s
      return { ...s, todo: [...s.todo, { who: s.dj, do: wish }] }
    }
    case 'pass':
      if (s.dj !== 'you') return s
      return { ...s, dj: a.to, todo: [...s.todo, { who: a.to, do: 'thank' }] }
    case 'answer': {
      const [now, ...todo] = s.todo
      if (!now) return s
      const left = { ...s, todo }
      if (now.do === 'answer') return reply(left, now.who, now.text)
      if (now.do === 'skip') return next(say(left, { who: now.who, line: 'skip' }))
      if (now.do === 'thank') return say(left, { who: now.who, line: 'thanks' })
      return say({ ...left, dj: 'you' }, { who: now.who, line: 'yours' })
    }
  }
}
