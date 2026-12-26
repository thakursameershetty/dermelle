import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Heart, Minus, Plus, Star, X } from 'lucide-react'
import { get, steps, type StepId } from '../data/products'
import { useStore } from '../store'
import { Roll } from './Roll'
import { EASE, calm, gsap, pauseScroll, resumeScroll } from '../lib/motion'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function useTitle(title: string) {
  useEffect(() => { document.title = title }, [title])
}

export function HeartButton({ id, className, snow = false }: { id: string; className?: string; snow?: boolean }) {
  const { wishlist, toggleWish } = useStore()
  const [burst, setBurst] = useState(false)
  const saved = wishlist.includes(id)
  const name = get(id).name
  return (
    <button
      type="button" className={cx('heart', saved && 'is-saved', burst && 'is-burst', snow && 'is-snow', className)}
      aria-pressed={saved} aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={e => { e.preventDefault(); e.stopPropagation(); setBurst(!saved); toggleWish(id) }}
      onAnimationEnd={e => { if (e.animationName === (snow ? 'heart-flake' : 'heart-ring')) setBurst(false) }}
    >
      <span className="heart-ring" aria-hidden />
      {Array.from({ length: 8 }, (_, i) => <span key={i} className="heart-dot" style={{ '--i': i } as CSSProperties} aria-hidden />)}
      <Heart size={20} strokeWidth={1.6} aria-hidden />
    </button>
  )
}

/** Five stars filled to the exact rating, so 4.7 shows seven tenths of the last star. */
export const Stars = ({ value, size = 15 }: { value: number; size?: number }) => (
  <span className="rating-stars" aria-hidden>{[0, 1, 2, 3, 4].map(i => (
    <span key={i} className="star" style={{ width: size, height: size }}><Star size={size} fill="currentColor" strokeWidth={0} /><span style={{ width: `${Math.min(1, Math.max(0, value - i)) * 100}%` }}><Star size={size} fill="currentColor" strokeWidth={0} /></span></span>
  ))}</span>
)

export function Rating({ value, count, stars = false }: { value: number; count: number; stars?: boolean }) {
  return (
    <span className="rating" role="img" aria-label={`Rated ${value} out of 5${count ? ` from ${count} reviews` : ''}`}>
      {stars ? <Stars value={value} size={16} /> : <><span className="rating-stars" aria-hidden><Star size={13} fill="currentColor" strokeWidth={0} /></span><span aria-hidden>{value.toFixed(1)}<span className="rated-by"> ({count})</span></span></>}
    </span>
  )
}

export function Qty({ value, onChange, min = 1, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="qty" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
      <output aria-live="polite"><Roll value={value} /></output>
      <button type="button" aria-label="One more" disabled={value >= 10} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  )
}

/** A product photo with how many there are on its corner. One needs no number. */
export const CountedPhoto = ({ src, qty, w, h }: { src: string; qty: number; w: number; h: number }) => (
  <span className="counted"><img src={src} width={w} height={h} alt="" />{qty > 1 && <span className="count" aria-label={`Quantity ${qty}`} role="img">{qty}</span>}</span>
)

export const StepStrip = ({ step }: { step: StepId }) => (
  <span className="strip" aria-hidden>{(Object.keys(steps) as StepId[]).map(s => <i key={s} className={cx(`b-${s}`, s === step && 'on')} />)}</span>
)

/** Modal panel on the native dialog element, so focus trapping and Escape come from the browser. */
export function Sheet({ open, onClose, side = 'left', label, className, children }: {
  open: boolean; onClose: () => void; side?: 'left' | 'right' | 'top'; label: string; className?: string; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState(open)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    const body = d.querySelector('.sheet-body'), dim = d.querySelector('.sheet-dim')
    const away = side === 'top' ? { yPercent: -100 } : { xPercent: side === 'right' ? 100 : -100 }
    const seconds = calm() ? 0 : 1
    if (open) {
      setShown(true)
      if (!d.open) { gsap.set(body, away); gsap.set(dim, { opacity: 0 }); d.showModal() }
      d.classList.add('is-open')
      pauseScroll()
      const t = gsap.timeline({ defaults: { ease: EASE, duration: 0.85 * seconds } })
        .to(dim, { opacity: 1 }, 0).to(body, { xPercent: 0, yPercent: 0 }, 0)
      return () => { t.kill() }
    }
    if (!d.open) return
    const t = gsap.timeline({ defaults: { ease: EASE, duration: 0.7 * seconds }, onComplete: () => {
      d.classList.remove('is-open'); d.close(); setShown(false)
      if (!document.querySelector('dialog.is-open')) resumeScroll()
    } }).to(dim, { opacity: 0 }, 0).to(body, away, 0)
    return () => { t.kill() }
  }, [open, side])
  useEffect(() => () => { if (!document.querySelector('dialog.is-open')) resumeScroll() }, [])
  return (
    <dialog
      ref={ref} className={cx('sheet', `sheet-${side}`, className)} aria-label={label} data-lenis-prevent
      onCancel={e => { e.preventDefault(); onClose() }}
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); onClose() } }}
      onClose={() => { ref.current?.classList.remove('is-open'); resumeScroll(); if (open) onClose() }}
      onClick={e => { if (e.target === e.currentTarget || (e.target as Element).classList.contains('sheet-dim')) onClose() }}
    >
      <div className="sheet-dim" />
      <div className="sheet-body">{(open || shown) && children}</div>
    </dialog>
  )
}

export const CloseButton = ({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) => (
  <button type="button" className="icon-btn" aria-label={label} onClick={onClick}><X size={24} strokeWidth={1.5} /></button>
)
