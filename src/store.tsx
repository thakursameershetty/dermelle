import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { byId, fullPrice, get, priceOf, stepIds } from './data/products'
import { sale } from './data/sale'
import type { ReviewTag } from './data/content'

export const FREE_DELIVERY = 1500
export const DELIVERY_FEE = 99
export const ROUTINE_SAVING = 1110

export interface Line { id: string; size: number; qty: number }
export type Payment = 'UPI' | 'Card' | 'Cash on delivery'
export interface Order { no: string; date: string; lines: Line[]; total: number; payment?: Payment; off?: number }
export interface MyReview { product: string; stars: number; text: string; who: string; tags: ReviewTag[] }
export type Panel = 'cart' | 'wishlist' | 'search' | 'menu' | null

const read = <T,>(key: string, ok: (v: unknown) => v is T, fallback: T): T => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return ok(v) ? v : fallback
  } catch { return fallback }
}
const isLines = (v: unknown): v is Line[] => Array.isArray(v) && v.every(l => l && byId(l.id)?.sizes[l.size] && Number.isInteger(l.qty) && l.qty > 0)
const isIds = (v: unknown): v is string[] => Array.isArray(v) && v.every(i => typeof i === 'string' && byId(i))

const isOrders = (v: unknown): v is Order[] => Array.isArray(v) && v.every(o => o && typeof o.no === 'string' && !isNaN(Date.parse(o.date)) && Number.isFinite(o.total) && isLines(o.lines))
const isReviews = (v: unknown): v is MyReview[] => Array.isArray(v) && v.every(r => r && byId(r.product) && r.stars >= 1 && r.stars <= 5 && typeof r.text === 'string' && typeof r.who === 'string' && Array.isArray(r.tags))
const isText = (v: unknown): v is string => typeof v === 'string'

function useSaved<T>(key: string, ok: (v: unknown) => v is T, fallback: T) {
  const [value, set] = useState<T>(() => read(key, ok, fallback))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode: keep it in memory */ } }, [key, value])
  return [value, set] as const
}

/** What a set of lines costs, for the cart, checkout and invoices. */
export function sumUp(lines: Line[], off = sale?.off ?? 0) {
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + fullPrice(get(l.id), l.size) * l.qty, 0)
  const saleSaving = subtotal - lines.reduce((n, l) => n + priceOf(get(l.id), l.size, off) * l.qty, 0)
  // One full-size product from each of the four steps earns the routine saving, once per cart.
  const covered = new Set(lines.filter(l => l.size >= get(l.id).defaultSize).map(l => get(l.id).step))
  const saving = stepIds.every(s => covered.has(s)) ? ROUTINE_SAVING : 0
  const goods = subtotal - saleSaving - saving
  const delivery = count === 0 || goods >= FREE_DELIVERY ? 0 : DELIVERY_FEE
  return { count, subtotal, saleSaving, saving, goods, delivery, total: goods + delivery }
}

function useStoreValue() {
  const [lines, setLines] = useSaved<Line[]>('dermelle.cart', isLines, [])
  const [wishlist, setWishlist] = useSaved<string[]>('dermelle.wishlist', isIds, [])
  const [removed, setRemoved] = useSaved<Line[]>('dermelle.removed', isLines, [])
  const [orders, setOrders] = useSaved<Order[]>('dermelle.orders', isOrders, [])
  const [myReviews, setMyReviews] = useSaved<MyReview[]>('dermelle.reviews', isReviews, [])
  const [viewed, setViewed] = useSaved<string[]>('dermelle.viewed', isIds, [])
  const [name, setName] = useSaved<string>('dermelle.name', isText, '')
  const [panel, setPanel] = useState<Panel>(null)
  const [justAdded, setJustAdded] = useState(false)
  // Lines added last, so the cart can point them out.
  const [fresh, setFresh] = useState<string[]>([])

  const open = useCallback((p: Panel) => { setJustAdded(false); setPanel(p) }, [])
  const close = useCallback(() => { setPanel(null); setFresh([]) }, [])
  const add = useCallback((items: { id: string; size?: number; qty?: number }[]) => {
    setLines(prev => {
      const next = prev.map(l => ({ ...l }))
      for (const { id, size = get(id).defaultSize, qty = 1 } of [...items].reverse()) {
        const hit = next.find(l => l.id === id && l.size === size)
        if (hit) hit.qty = Math.min(10, hit.qty + qty)
        else next.unshift({ id, size, qty })
      }
      return next
    })
    // Anything added again no longer needs a way back.
    setRemoved(prev => prev.filter(l => !items.some(i => i.id === l.id && (i.size ?? get(i.id).defaultSize) === l.size)))
    setFresh(items.map(i => `${i.id}-${i.size ?? get(i.id).defaultSize}`))
  }, [setLines, setRemoved])
  const showAdded = useCallback(() => { setJustAdded(true); setPanel('cart') }, [])
  const same = (a: Line, b: Line) => a.id === b.id && a.size === b.size
  const remove = useCallback((line: Line) => {
    setLines(prev => prev.filter(l => !same(l, line)))
    setRemoved(prev => [line, ...prev.filter(l => !same(l, line))].slice(0, 4))
    setJustAdded(false)
  }, [setLines, setRemoved])
  const putBack = useCallback((line: Line) => {
    setLines(prev => (prev.some(l => same(l, line)) ? prev : [line, ...prev]))
    setRemoved(prev => prev.filter(l => !same(l, line)))
  }, [setLines, setRemoved])
  const clearRemoved = useCallback(() => setRemoved([]), [setRemoved])
  const setQty = useCallback((line: Line, qty: number) =>
    setLines(prev => prev.flatMap(l => (l.id === line.id && l.size === line.size ? (qty < 1 ? [] : [{ ...l, qty: Math.min(10, qty) }]) : [l]))), [setLines])
  const toggleWish = useCallback((id: string) => setWishlist(w => (w.includes(id) ? w.filter(i => i !== id) : [id, ...w])), [setWishlist])

  const wishMany = useCallback((ids: string[], on: boolean) => setWishlist(w => (on ? [...ids.filter(i => !w.includes(i)), ...w] : w.filter(i => !ids.includes(i)))), [setWishlist])

  const totals = useMemo(() => sumUp(lines), [lines])

  const placeOrder = useCallback((payment: Payment) => {
    if (!lines.length) return
    setOrders(prev => [{ no: `DM-${1001 + prev.length}`, date: new Date().toISOString(), lines, total: totals.total, payment, off: sale?.off ?? 0 }, ...prev])
    setLines([])
  }, [lines, totals.total, setOrders, setLines])
  const saveReview = useCallback((r: MyReview) => setMyReviews(prev => [r, ...prev.filter(x => x.product !== r.product)]), [setMyReviews])
  const deleteReview = useCallback((product: string) => setMyReviews(prev => prev.filter(x => x.product !== product)), [setMyReviews])
  const seen = useCallback((id: string) => setViewed(prev => (prev[0] === id ? prev : [id, ...prev.filter(x => x !== id)].slice(0, 8))), [setViewed])
  const clearViewed = useCallback(() => setViewed([]), [setViewed])

  return { orders, placeOrder, myReviews, saveReview, deleteReview, viewed, seen, clearViewed, name, setName, lines, wishlist, panel, justAdded, fresh, open, close, add, showAdded, setQty, removed, remove, putBack, clearRemoved, toggleWish, wishMany, setWishlist, totals }
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null)
export const StoreProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>
export const useStore = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore needs StoreProvider')
  return s
}
