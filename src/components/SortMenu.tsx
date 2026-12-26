import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cx } from './ui'

/** Our own version of a select. Works with a mouse, touch, and the arrow, Home, End, Enter and Escape keys. */
export function SortMenu({ value, options, onChange }: { value: string; options: [id: string, label: string][]; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null)
  const id = useId()
  const now = Math.max(0, options.findIndex(([o]) => o === value))

  const show = () => { setAt(now); setOpen(true) }
  const hide = (back = true) => { setOpen(false); if (back) button.current?.focus({ preventScroll: true }) }
  const pick = (i: number) => { onChange(options[i][0]); hide() }

  useEffect(() => {
    if (!open) return
    list.current?.focus({ preventScroll: true })
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    addEventListener('pointerdown', out)
    return () => removeEventListener('pointerdown', out)
  }, [open])

  return (
    <div className={cx('sort', open && 'is-open')} ref={box}>
      <button
        ref={button} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={`Sort by: ${options[now][1]}`}
        onClick={() => (open ? hide() : show())} onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show() } }}
      >
        <span className="only-d">Sort by:</span><span>{options[now][1]}</span><ChevronDown size={16} aria-hidden />
      </button>
      {open && (
        <ul
          ref={list} id={id} role="listbox" aria-label="Sort products" tabIndex={-1} aria-activedescendant={`${id}-${at}`}
          onBlur={e => { if (!box.current?.contains(e.relatedTarget)) setOpen(false) }}
          onKeyDown={e => {
            const to = { ArrowDown: Math.min(options.length - 1, at + 1), ArrowUp: Math.max(0, at - 1), Home: 0, End: options.length - 1 }[e.key]
            if (to !== undefined) { e.preventDefault(); setAt(to) }
            else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(at) }
            else if (e.key === 'Escape') { e.preventDefault(); hide() }
          }}
        >
          {options.map(([o, label], i) => (
            <li key={o} id={`${id}-${i}`} role="option" aria-selected={o === value} className={cx(i === at && 'at')} onPointerMove={e => e.pointerType === 'mouse' && setAt(i)} onClick={() => pick(i)}>
              {label}<Check size={17} strokeWidth={2} aria-hidden />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
