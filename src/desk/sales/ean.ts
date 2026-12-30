/** EAN-13, the barcode on shop goods: 12 digits and one check digit, drawn as 95 thin columns. */
const L = '0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(
  ' ',
)
const R = L.map((s) => s.replace(/./g, (c) => (c === '1' ? '0' : '1')))
const G = R.map((s) => s.split('').reverse().join(''))
/** The first digit is not drawn. It hides in the choice of L or G for the left half. */
const PARITY = 'LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split(' ')

export const checkDigit = (twelve: string) => {
  const sum = twelve.split('').reduce((n, d, i) => n + Number(d) * (i % 2 ? 3 : 1), 0)
  return String((10 - (sum % 10)) % 10)
}
export type Read =
  { code: string } | { wrong: 'letters' } | { wrong: 'length' } | { wrong: 'check'; want: string }
/** What a visitor typed. Twelve digits are enough: the last one can be worked out. */
export function readCode(text: string): Read {
  const digits = text.replace(/[\s-]/g, '')
  if (/\D/.test(digits)) return { wrong: 'letters' }
  if (digits.length !== 12 && digits.length !== 13) return { wrong: 'length' }
  const twelve = digits.slice(0, 12),
    want = checkDigit(twelve)
  return digits.length === 13 && digits[12] !== want
    ? { wrong: 'check', want }
    : { code: twelve + want }
}
/** The 95 columns, '1' for a dark one. */
export function columns(code: string) {
  const digits = code.split('').map(Number),
    sides = PARITY[digits[0]]
  const left = digits.slice(1, 7).map((d, i) => (sides[i] === 'L' ? L : G)[d])
  const right = digits.slice(7).map((d) => R[d])
  return '101' + left.join('') + '01010' + right.join('') + '101'
}
