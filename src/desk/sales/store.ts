import type { Localized } from '../../i18n/lang'
import { checkDigit } from './ean'

const all = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko })
/** Codes that start with 20 are kept for use inside one shop, so none of these is a real product. */
const code = (twelve: string) => twelve + checkDigit(twelve)
export const products = [
  {
    id: 'coffee',
    name: all('Cà phê rang xay', 'Ground coffee', '분쇄 원두커피'),
    code: code('200145000101'),
    price: 145000,
    stock: 14,
    sold: [3, 2, 3, 2, 4, 5, 6, 2, 4, 3, 5, 3, 6, 4],
  },
  {
    id: 'milk',
    name: all('Sữa tươi 1 lít', 'Fresh milk, 1 litre', '우유 1리터'),
    code: code('200038000202'),
    price: 38000,
    stock: 5,
    sold: [9, 10, 8, 11, 10, 15, 14, 8, 12, 9, 12, 11, 16, 13],
  },
  {
    id: 'tea',
    name: all('Trà sen', 'Lotus tea', '연꽃차'),
    code: code('200085000303'),
    price: 85000,
    stock: 22,
    sold: [1, 2, 1, 2, 2, 3, 4, 1, 2, 1, 1, 3, 4, 3],
  },
  {
    id: 'noodles',
    name: all('Mì ly cay', 'Spicy cup noodles', '매운 컵라면'),
    code: code('200015000404'),
    price: 15000,
    stock: 48,
    sold: [14, 12, 15, 11, 16, 20, 18, 13, 15, 12, 17, 14, 22, 15],
  },
  {
    id: 'honey',
    name: all('Mật ong hoa nhãn', 'Longan honey', '용안꽃 꿀'),
    code: code('200120000505'),
    price: 120000,
    stock: 3,
    sold: [1, 1, 0, 2, 1, 3, 2, 0, 1, 2, 1, 2, 3, 2],
  },
  {
    id: 'juice',
    name: all('Nước cam ép', 'Orange juice', '오렌지 주스'),
    code: code('200032000606'),
    price: 32000,
    stock: 19,
    sold: [5, 6, 7, 5, 8, 11, 12, 5, 9, 6, 8, 7, 13, 9],
  },
  {
    id: 'choco',
    name: all('Sô-cô-la đen', 'Dark chocolate', '다크 초콜릿'),
    code: code('200055000707'),
    price: 55000,
    stock: 11,
    sold: [2, 3, 2, 3, 4, 5, 6, 2, 3, 3, 4, 4, 7, 4],
  },
  {
    id: 'oil',
    name: all('Dầu ô liu', 'Olive oil', '올리브유'),
    code: code('200165000808'),
    price: 165000,
    stock: 6,
    sold: [1, 0, 1, 1, 1, 2, 2, 0, 1, 1, 2, 1, 2, 1],
  },
]
export type Product = (typeof products)[number]
/** At this many or fewer, a product counts as running low. */
export const LOW = 5
/** The seven sample days end today. */
export const TODAY = 6
export type Week = 0 | 1

/** Sales are kept as pieces per day. Every sum on screen is worked out from them. */
export type Shop = {
  stock: Record<string, number>
  /** Fourteen days for each product, last week first. */
  sold: Record<string, number[]>
  orders: number[]
  /** Money from sales the visitor made. It is part of today. */
  mine: number
}
export const first: Shop = {
  stock: Object.fromEntries(products.map((p) => [p.id, p.stock])),
  sold: Object.fromEntries(products.map((p) => [p.id, p.sold])),
  orders: [19, 20, 18, 21, 24, 33, 31, 17, 25, 19, 26, 23, 37, 27],
  mine: 0,
}
export type Act = { do: 'sell' | 'restock'; id: string }
export function shop(s: Shop, act: Act): Shop {
  const left = s.stock[act.id]
  if (act.do === 'restock') return { ...s, stock: { ...s.stock, [act.id]: left + 10 } }
  if (left < 1) return s
  const today = 7 + TODAY
  const plus = (n: number, i: number) => (i === today ? n + 1 : n)
  return {
    stock: { ...s.stock, [act.id]: left - 1 },
    sold: { ...s.sold, [act.id]: s.sold[act.id].map(plus) },
    orders: s.orders.map(plus),
    mine: s.mine + products.find((p) => p.id === act.id)!.price,
  }
}
export const revenue = (s: Shop, week: Week, day: number) =>
  products.reduce((sum, p) => sum + p.price * s.sold[p.id][week * 7 + day], 0)
/** The three products that sold the most pieces that day. */
export const best = (s: Shop, week: Week, day: number) =>
  products
    .map((p) => ({ p, count: s.sold[p.id][week * 7 + day] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
export const find = (s: Shop, text: string, lang: keyof Localized, low: boolean) =>
  products.filter(
    (p) =>
      (!low || s.stock[p.id] <= LOW) &&
      (plain(p.name[lang]).includes(plain(text.trim())) || p.code.includes(text.trim())),
  )
