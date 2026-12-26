import { get, ids } from './products'
import { sumUp, type Line, type Order } from '../store'

const DAY = 864e5
export const payments = ['UPI', 'Card', 'Cash on delivery'] as const
export const day = (d: number | string, short = false) => new Date(d).toLocaleDateString('en-IN', short ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'long', year: 'numeric' })

// A demo parcel moves one stage at a time as the days pass, inside the promised 3 to 5 days.
const stages = [['Order placed', 0], ['Packed', 1], ['On its way', 2], ['Delivered', 4]] as const
export function track(o: Order) {
  const start = Date.parse(o.date), gone = (Date.now() - start) / DAY
  const at = stages.filter(([, d]) => gone >= d).length - 1
  return {
    steps: stages.map(([name, d], i) => ({ name, date: start + d * DAY, done: i <= at, now: i === at })),
    status: stages[Math.max(0, at)][0], delivered: at === stages.length - 1, due: start + 4 * DAY,
    parcel: `DMX ${o.no.replace(/\D/g, '').padStart(4, '0')} 2608`,
  }
}
export const paidWith = (o: Order, delivered: boolean) => {
  const how = o.payment ?? 'UPI'
  return how === 'Cash on delivery' ? (delivered ? 'Cash, paid on delivery' : 'Cash, to pay on delivery') : `${how}, paid`
}
/** Checkout never asks for a real address, so every order shows this one. */
export const sampleAddress = ['12 Sample Street', 'Koregaon Park', 'Pune 411001']

const line = (id: string, qty = 1): Line => ({ id, size: get(id).defaultSize, qty })
// Shown in the account until a demo order has been placed. The first is always two days old, so it is always on its way.
export const sampleOrders: Order[] = [
  { no: 'DM-0987', date: new Date(Date.now() - 2.2 * DAY).toISOString(), lines: [line(ids.spf40), line(ids.cleanser)], payment: 'UPI' as const },
  { no: 'DM-0918', date: '2026-11-14T10:00:00Z', lines: [line(ids.serum), line(ids.cream, 2)], payment: 'Card' as const },
  { no: 'DM-0742', date: '2026-09-27T10:00:00Z', lines: [line(ids.cleanser)], payment: 'Cash on delivery' as const },
].map(o => ({ ...o, total: sumUp(o.lines, 0).total }))
