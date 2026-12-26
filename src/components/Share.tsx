import { useEffect, useRef, useState } from 'react'
import { Check, Link2, Mail, Share2 } from 'lucide-react'
import { get } from '../data/products'
import { cx } from './ui'

export function ShareButton({ id, className }: { id: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const p = get(id)
  const url = `${location.origin}/product/${id}`
  const text = `${p.name} by Dermelle. ${p.short}.`

  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    addEventListener('pointerdown', out); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc) }
  }, [open])
  useEffect(() => { if (!open) { const t = setTimeout(() => setNote(''), 400); return () => clearTimeout(t) } }, [open])

  const press = async () => {
    // Phones and tablets get their own share menu.
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: p.name, text, url }) } catch { /* closed without sharing */ }
      return
    }
    setOpen(o => !o)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setNote('Link copied') } catch { setNote('Couldn’t copy. The link is in your address bar.') }
  }
  return (
    <div className={cx('share', className)} ref={box}>
      <button ref={btn} type="button" className="round" aria-label={`Share ${p.name}`} aria-expanded={open} onClick={press}><Share2 size={19} strokeWidth={1.6} /></button>
      <div className={cx('share-menu', open && 'on')} inert={!open}>
        <b>Share this product</b>
        <button type="button" onClick={copy}>{note === 'Link copied' ? <Check size={18} strokeWidth={1.8} /> : <Link2 size={18} strokeWidth={1.5} />}<span role="status">{note || 'Copy link'}</span></button>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><img src="/img/whatsapp.svg" width={22} height={22} alt="" className="wa" />WhatsApp</a>
        <a href={`mailto:?subject=${encodeURIComponent(p.name)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`} onClick={() => setOpen(false)}><Mail size={18} strokeWidth={1.5} />Email</a>
      </div>
    </div>
  )
}
