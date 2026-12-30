/** The breeding rule and the element cycles of the game's own landing page (pond.js). */
export const ELEMENTS = ['Kim', 'Moc', 'Thuy', 'Hoa', 'Tho'] as const
/** Elements of the head, body, fins and tail, as positions in ELEMENTS. */
export type Parts = [number, number, number, number]
const FEEDS = [2, 3, 1, 4, 0],
  BEATS = [1, 4, 3, 0, 2]

export function relation(a: number, b: number) {
  if (a === b) return { kind: 'same', from: a, to: b } as const
  const [map, kind] =
    FEEDS[a] === b || FEEDS[b] === a ? ([FEEDS, 'feeds'] as const) : ([BEATS, 'beats'] as const)
  return map[a] === b ? { kind, from: a, to: b } : { kind, from: b, to: a }
}
/** Two pure parents: every part takes after either one, with even odds. */
export function breed(father: number, mother: number, random: () => number): Parts {
  const part = () => (random() < 0.5 ? father : mother)
  return [part(), part(), part(), part()]
}
export const keyOf = (parts: Parts) => parts.map((i) => ELEMENTS[i]).join('')
/** The picture of a grown fish. Some looks have a larger one of their own. */
export function art(parts: Parts) {
  const [head, body, fins, tail] = parts.map((i) => ELEMENTS[i])
  const name =
    head === body && fins === tail
      ? 'Divine' + body + (body === tail ? '' : tail)
      : 'genes/' + head + body + fins + tail
  return '/projects/hoka/assets/' + name + '.webp'
}
/** How many of a pair's possible looks are among these fish. */
export const found = (all: Parts[], father: number, mother: number) =>
  all.filter((parts) => parts.every((i) => i === father || i === mother)).length
export const videoOf = (lang: string) => '/projects/hoka/assets/gameplay/' + lang + '/gameplay.mp4'
