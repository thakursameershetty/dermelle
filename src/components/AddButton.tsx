import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { get } from '../data/products'
import { useStore } from '../store'
import { calm, gsap } from '../lib/motion'
import { cx } from './ui'

type Item = { id: string; size?: number; qty?: number }

/** Where the flying photo starts: the product photo next to the button, if it can be seen, or the button itself. */
function startOf(btn: HTMLElement) {
  const near = btn.closest('.buy-row') ? document.querySelector('.stage') : btn.closest('.card, .best, .order li, .sticky:not(.pickbar)')?.querySelector('img')
  const r = near?.getBoundingClientRect()
  const seen = r && r.width > 0 && r.bottom > 80 && r.top < innerHeight - 40
  const b = seen ? r : btn.getBoundingClientRect()
  return { x: b.left + b.width / 2, y: Math.min(Math.max(b.top + b.height / 2, 120), innerHeight - 90), size: seen ? Math.min(b.width * 0.6, 150) : 56 }
}

function fly(btn: HTMLElement, items: Item[]) {
  const cart = document.querySelector<HTMLElement>('[data-cart]')
  if (!cart) return
  const from = startOf(btn), c = cart.getBoundingClientRect()
  items.slice(0, 4).forEach((item, i) => {
    const el = document.createElement('img')
    el.src = `/img/p-${get(item.id).img}-s.webp`
    el.alt = ''
    el.className = 'flying'
    el.style.cssText = `width:${from.size}px;height:${from.size}px`
    document.body.append(el)
    gsap.set(el, { x: from.x - from.size / 2 + i * 10, y: from.y - from.size / 2 })
    // Sideways and upwards ease differently, which bends the path into a soft arc.
    gsap.timeline({ delay: i * 0.06, onComplete: () => el.remove() })
      .from(el, { scale: 0.7, opacity: 0, duration: 0.16, ease: 'power1.out' }, 0)
      .to(el, { x: c.left + c.width / 2 - from.size / 2, duration: 0.6, ease: 'power2.inOut' }, 0.04)
      .to(el, { y: c.top + c.height / 2 - from.size / 2, duration: 0.6, ease: 'sine.inOut' }, 0.04)
      .to(el, { scale: 22 / from.size, duration: 0.6, ease: 'power2.inOut' }, 0.04)
      .to(el, { opacity: 0, duration: 0.1 }, 0.56)
  })
  gsap.timeline({ delay: 0.6 }).to(cart, { scale: 1.18, duration: 0.18, ease: 'power2.inOut' }).to(cart, { scale: 1, duration: 0.28, ease: 'power2.inOut', clearProps: 'transform' })
}

/** Every "Add" button. It answers the click itself, then the photo flies to the cart, then the cart opens. */
export function AddButton({ items, className, label, disabled, onAdded, children }: {
  items: Item[]; className?: string; label?: string; disabled?: boolean; onAdded?: () => void; children: ReactNode
}) {
  const { add, showAdded } = useStore()
  const [state, setState] = useState<'' | 'done' | 'done tiny'>('')
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const press = (btn: HTMLButtonElement) => {
    if (state) return
    const inTray = !!btn.closest('dialog'), still = calm()
    setState(btn.offsetWidth < 112 ? 'done tiny' : 'done')
    if (!inTray && !still) fly(btn, items)
    const land = still ? 150 : inTray ? 450 : 640
    setTimeout(() => { add(items); onAdded?.() }, land)
    setTimeout(showAdded, land + (still ? 0 : 260))
    setTimeout(() => { if (alive.current) setState('') }, land + 1300)
  }
  return (
    <button type="button" className={cx('btn add-btn', className, state)} aria-label={label} disabled={disabled} onClick={e => press(e.currentTarget)}>
      <span className="add-in">{children}</span>
      <span className="add-ok" aria-hidden><Check size={19} strokeWidth={2.2} /><span>Added</span></span>
    </button>
  )
}
