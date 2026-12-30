/**
 * The exercise in the 2017 screenshot, line for line: D counts each value, then the loop looks
 * for the largest count among the values 1 to N.
 */
export function mostFrequent(numbers: number[]) {
  const D = new Array<number>(101).fill(0),
    N = numbers.length
  for (const X of numbers) D[X]++
  let max = D[1],
    gt = 1
  for (let i = 2; i <= N; i++)
    if (D[i] > max) {
      max = D[i]
      gt = i
    }
  return `so${gt} xuat hien nhieu nhat ${max} lan`
}
/** A line of input.Txt the program can handle: values from 1 to N. */
export const draw = (count: number, random = Math.random) =>
  Array.from({ length: count }, () => 1 + Math.floor(random() * count))
