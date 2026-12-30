import { expect, test } from 'vitest'
import { checkDigit, columns, readCode } from './ean'
import { products } from './store'

test('the check digit matches published examples', () => {
  expect(checkDigit('400638133393')).toBe('1')
  expect(checkDigit('590123412345')).toBe('7')
  expect(checkDigit('000000000000')).toBe('0')
})
test('a code is drawn as 95 columns with its guards', () => {
  const drawn = columns('5901234123457')
  expect(drawn).toBe(
    '10100010110100111011001100100110111101001110101010110011011011001000010101110010011101000100101',
  )
  expect(drawn).toHaveLength(95)
})
test('typed codes are cleaned, completed or explained', () => {
  expect(readCode(' 590-1234 123457 ')).toEqual({ code: '5901234123457' })
  expect(readCode('590123412345')).toEqual({ code: '5901234123457' })
  expect(readCode('5901234123450')).toEqual({ wrong: 'check', want: '7' })
  expect(readCode('5901')).toEqual({ wrong: 'length' })
  expect(readCode('59012341234a')).toEqual({ wrong: 'letters' })
})
test('every sample product has its own valid in-store code', () => {
  expect(new Set(products.map((p) => p.code)).size).toBe(products.length)
  products.forEach((p) => {
    expect(readCode(p.code)).toEqual({ code: p.code })
    expect(p.code.startsWith('20')).toBe(true)
  })
})
