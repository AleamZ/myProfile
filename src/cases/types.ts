import type { Localized } from '../i18n/lang'

export const all = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko })

export interface Picture {
  /** One file, or one per language where the picture shows an interface. */
  src: string | Localized
  width: number
  height: number
  caption: Localized
}
export interface Table {
  head: Localized[]
  rows: Localized[][]
}
/** Repeated measurements of the same thing, before and after. */
export interface Runs {
  caption: Localized
  /** The lowest and highest value of the scale. */
  scale: [number, number]
  rows: { name: Localized; values: number[] }[]
}
/** Whose work a part is: mainly mine, shared, or my colleagues'. */
export type Share = 'mine' | 'shared' | 'team'
export interface System {
  text: Localized
  /** From the screen down to the devices. `link` is written on the line below a row. */
  rows: { boxes: { name: Localized; text: Localized; share: Share }[]; link?: Localized }[]
  areas: Record<Share, Localized>
}
export interface Decision {
  /** Opens a new group of decisions, listed at the top of a long case study. */
  part?: Localized
  title: Localized
  hard: Localized
  did: Localized
  cost: Localized
  picture?: Picture
  table?: Table
  runs?: Runs
}
/** One project, told once for every edition. Every statement comes from the project's source. */
export interface Case {
  context: Localized
  period: Localized
  mine: Localized[]
  others: Localized
  system?: System
  tour?: Picture[]
  steps: { name: Localized; text: Localized }[]
  decisions: Decision[]
  results: Localized[]
  next: Localized
}
