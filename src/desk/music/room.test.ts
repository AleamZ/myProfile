import { describe, expect, it } from 'vitest'
import { first, inOrder, library, room, type Act, type Room } from './room'

const after = (acts: Act[], from: Room = first) => acts.reduce(room, from)
const order = (s: Room) => inOrder(s.queue).map((q) => q.track)

describe('the listening room', () => {
  it('moves a song up when it gets more votes, and back when the vote is taken away', () => {
    const vote: Act = { do: 'vote', track: 'low-orbit', by: 'you' }
    const lifted = after([vote, { do: 'vote', track: 'low-orbit', by: 'linh' }])
    expect(order(lifted)[0]).toBe('low-orbit')
    expect(order(room(lifted, vote))[0]).toBe('paper-moon')
  })
  it('adds a song once, with the vote of whoever added it', () => {
    const add: Act = { do: 'add', track: 'slow-tide', by: 'you' }
    const s = after([add, add, { do: 'add', track: 'neon-rain', by: 'you' }])
    expect(s.queue.filter((q) => q.track === 'slow-tide')).toHaveLength(1)
    expect(s.queue).toHaveLength(4)
    expect(order(s)[2]).toBe('slow-tide')
  })
  it('lets only the DJ skip, and others get the skip by asking', () => {
    const passed = after([{ do: 'pass', to: 'duy' }, { do: 'answer' }])
    expect(room(passed, { do: 'next', by: 'you' })).toBe(passed)
    const asked = after([{ do: 'ask', for: 'skip' }], passed)
    expect(asked.now).toBe('neon-rain')
    expect(room(asked, { do: 'answer' }).now).toBe('paper-moon')
  })
  it('answers a skip and a DJ request that are made together', () => {
    const passed = after([{ do: 'pass', to: 'duy' }, { do: 'answer' }])
    const both = after(
      [
        { do: 'ask', for: 'skip' },
        { do: 'ask', for: 'dj' },
      ],
      passed,
    )
    const done = after([{ do: 'answer' }, { do: 'answer' }], both)
    expect([done.now, done.dj, done.todo.length]).toEqual(['paper-moon', 'you', 0])
  })
  it('hands the DJ role back when the visitor asks, but only once', () => {
    const ask: Act = { do: 'ask', for: 'dj' }
    const asked = after([{ do: 'pass', to: 'linh' }, { do: 'answer' }, ask, ask])
    expect(asked.todo).toHaveLength(1)
    expect(room(asked, { do: 'answer' }).dj).toBe('you')
  })
  it('never runs out of songs', () => {
    let s = first
    for (let i = 0; i < 40; i++) {
      s = room(s, { do: 'next', by: 'the end' })
      expect(s.queue.length).toBeGreaterThan(0)
      expect(s.queue.some((q) => q.track === s.now)).toBe(false)
      expect(library(s).length + s.queue.length).toBe(5)
    }
  })
  it('acts on a song named in the chat', () => {
    const s = after([{ do: 'say', text: 'mở slow tide đi' }, { do: 'answer' }])
    expect(s.queue.some((q) => q.track === 'slow-tide' && q.by !== 'you')).toBe(true)
    expect(s.chat[s.chat.length - 1].line).toBe('added')
  })
  it('ignores an empty message and answers any other', () => {
    expect(room(first, { do: 'say', text: '   ' })).toBe(first)
    const s = after([{ do: 'say', text: 'Xin chào' }, { do: 'answer' }])
    expect(s.chat[s.chat.length - 1].who).not.toBe('you')
    expect(s.todo).toHaveLength(0)
  })
})
