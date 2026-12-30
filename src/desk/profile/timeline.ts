import type { Localized } from '../../i18n/lang'

/** Whole months since year 0, from "06/2024". */
export const monthOf = (text: string) => {
  const [month, year] = text.split('/').map(Number)
  return year * 12 + month - 1
}
/** The months a job covers. One that is still going on ends today. */
export function span(period: Localized, today: Date) {
  const [from, to] = period.en.split(' — ')
  const start = monthOf(from)
  const now = today.getFullYear() * 12 + today.getMonth() + (today.getDate() - 1) / 31
  const current = !/\d/.test(to)
  // A visitor's clock can be wrong. The bar then stays one month wide.
  return { start, end: current ? Math.max(now, start + 1) : monthOf(to), current }
}
/** Bars and new-year lines as percentages of one shared axis, so the overlaps are real. */
export function scale(periods: Localized[], today: Date) {
  const spans = periods.map((period) => span(period, today))
  const first = Math.min(...spans.map((s) => s.start)),
    last = Math.max(...spans.map((s) => s.end))
  const at = (month: number) => ((month - first) / (last - first)) * 100
  const years: { year: number; at: number }[] = []
  for (let year = Math.ceil(first / 12); year * 12 < last; year++)
    years.push({ year, at: at(year * 12) })
  return { bars: spans.map((s) => ({ left: at(s.start), width: at(s.end) - at(s.start) })), years }
}
