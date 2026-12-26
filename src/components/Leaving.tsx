import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { calm, gsap } from '../lib/motion'

interface Row<T> { key: string; item: T; leaving: boolean; late: boolean }

/** Keeps removed items on screen, in their place, until their exit has played. */
export function useLeaving<T>(items: T[], keyOf: (item: T) => string) {
  const [state, setState] = useState(() => ({ from: items, rows: items.map((item): Row<T> => ({ key: keyOf(item), item, leaving: false, late: false })) }))
  let rows = state.rows
  if (state.from !== items) {
    const now = new Map(items.map(i => [keyOf(i), i]))
    const had = new Set(rows.map(r => r.key))
    // Live items follow the new order. Each leaving item stays just after the item it used to follow.
    const next: Row<T>[] = items.map(item => ({ key: keyOf(item), item, leaving: false, late: rows.find(r => r.key === keyOf(item))?.late ?? !had.has(keyOf(item)) }))
    rows.forEach((r, i) => {
      if (now.has(r.key)) return
      const before = rows.slice(0, i).reverse().find(b => next.some(x => x.key === b.key))
      next.splice(before ? next.findIndex(x => x.key === before.key) + 1 : 0, 0, { ...r, leaving: true })
    })
    rows = next
    setState({ from: items, rows })
  }
  const gone = useCallback((key: string) => setState(s => ({ ...s, rows: s.rows.filter(r => !(r.key === key && r.leaving)) })), [])
  // Once a row has opened up it must not do so again if its list is redrawn elsewhere.
  const settled = useCallback((key: string) => setState(s => ({ ...s, rows: s.rows.map(r => (r.key === key ? { ...r, late: false } : r)) })), [])
  return [rows, gone, settled] as const
}

/** One row of a list: it slides away and the space closes behind it, or opens up when it comes back. */
export function Slot({ as: Tag = 'li', id, leaving, late, onGone, onIn, className, children }: {
  as?: 'li' | 'article' | 'div'; id: string; leaving: boolean; late: boolean; onGone: (id: string) => void; onIn: (id: string) => void; className?: string; children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const shut = (el: HTMLElement) => ({ height: 0, minHeight: 0, paddingTop: 0, paddingBottom: 0, borderTopWidth: 0, borderBottomWidth: 0, marginTop: -(parseFloat(getComputedStyle(el.parentElement!).rowGap) || 0) })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !late || leaving || calm()) return
    const t = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: () => { gsap.set(el, { clearProps: 'all' }); onIn(id) } })
      .set(el, { overflow: 'clip' }).from(el, { ...shut(el), duration: 0.5 }, 0).from(el, { opacity: 0, x: 48, duration: 0.5 }, 0.12)
    return () => { t.revert() }
    // Runs once, when the row first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !leaving) return
    if (el.contains(document.activeElement)) {
      const near = [el.nextElementSibling, el.previousElementSibling].map(n => n?.querySelector<HTMLElement>('button:not(:disabled), a')).find(Boolean)
      ;(near ?? el.closest('dialog')?.querySelector<HTMLElement>('.tray-head button'))?.focus({ preventScroll: true })
    }
    if (calm()) { onGone(id); return }
    const t = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: () => onGone(id) })
      .set(el, { overflow: 'clip', height: el.offsetHeight })
      .to(el, { x: 56, opacity: 0, duration: 0.4 }, 0).to(el, { ...shut(el), duration: 0.45 }, 0.22)
    return () => { t.revert() }
  }, [leaving, id, onGone])
  return <Tag ref={ref as never} className={className} inert={leaving}>{children}</Tag>
}
