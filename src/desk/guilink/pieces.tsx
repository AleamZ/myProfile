import type { ActionDispatch, ReactNode } from 'react'
import { useText } from '../kit'
import type { Act, Order, Shop } from './shop'
import { statusName, tabs, type Tab } from './text'

/** What every tab works with: the shop, a way to change it, and a way to another tab. */
export type View = {
  s: Shop
  act: ActionDispatch<[Act]>
  show: (tab: Tab, order?: string) => void
}
export function Head({ tab, children }: { tab: Tab; children?: ReactNode }) {
  const { lang } = useText()
  const { name, mine } = tabs.find((one) => one.id === tab)!
  return (
    <header>
      <h2 tabIndex={-1}>{name[lang]}</h2>
      {mine && <span className={tab === 'crm' ? 'own part' : 'own'}>{mine[lang]}</span>}
      {children}
    </header>
  )
}
export function Badge({ o }: { o: Order }) {
  const { lang } = useText()
  return (
    <span className="badge" data-s={o.status}>
      {statusName[o.status][lang]}
    </span>
  )
}
/** Text in which an order number is never broken over two lines. */
export const Say = ({ children }: { children: string }) =>
  children.split(/(GL-\d+)/).map((bit, i) =>
    i % 2 ? (
      <span className="id" key={i}>
        {bit}
      </span>
    ) : (
      bit
    ),
  )
