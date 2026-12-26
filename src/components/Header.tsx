import { AddButton } from './AddButton'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react'
import { concerns, get, ingredients, fullPrice, inr, priceOf, products, routines, stepIds, steps, type StepId } from '../data/products'
import { ROUTINE_SAVING, useStore } from '../store'
import { cx } from './ui'
import { Logo } from './Logo'
import { offer } from '../data/offers'
import { sale } from '../data/sale'
import { Was } from './Price'
import { Snow } from './Snow'
import { thumb } from './ProductCard'

const menus = [['shop', 'Shop All'], ['concern', 'By Concern'], ['ingredients', 'Ingredients'], ['routine', 'Routine Builder']] as const
type MenuId = (typeof menus)[number][0]

// Remembers which offer was closed, so a new offer shows again.
// Closing one offer must not hide the next one.
const OFFER_KEY = sale ? 'dermelle-sale-closed' : 'dermelle-offer-closed'
const wasClosed = () => { try { return localStorage.getItem(OFFER_KEY) === offer?.text } catch { return false } }

export function Header() {
  const { totals, wishlist, open, panel } = useStore()
  const { pathname, key } = useLocation()
  const [active, setActive] = useState<MenuId | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [closed, setClosed] = useState(() => !offer || wasClosed())
  const logo = useRef<HTMLAnchorElement>(null)
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null)
  const nav = useRef<HTMLUListElement>(null)
  const timer = useRef<number>(undefined)
  const [bump, setBump] = useState(0)

  useEffect(() => {
    // An open menu keeps the bar as it is, so nothing moves under the pointer.
    if (active) return
    const on = () => setScrolled(scrollY > 40)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [active])
  useEffect(() => { setActive(null) }, [key, panel])
  useLayoutEffect(() => { document.documentElement.classList.toggle('no-offer', closed) }, [closed])
  const closeOffer = () => {
    setClosed(true)
    logo.current?.focus({ preventScroll: true })
    try { localStorage.setItem(OFFER_KEY, offer!.text) } catch { /* storage is off: it stays closed until reload */ }
  }
  useEffect(() => {
    const small = matchMedia('(max-width: 999px)')
    const shut = () => { if (small.matches) setActive(null) }
    small.addEventListener('change', shut)
    return () => small.removeEventListener('change', shut)
  }, [])
  useEffect(() => { if (totals.count) setBump(b => b + 1) }, [totals.count])
  useEffect(() => {
    if (!active) return
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') { nav.current?.querySelector<HTMLButtonElement>(`[data-id="${active}"]`)?.focus(); setActive(null) } }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [active])
  useLayoutEffect(() => {
    const el = active && nav.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth })
  }, [active])

  const go = useCallback((id: MenuId | null, wait: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setActive(id), wait) }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const clear = pathname === '/' && !scrolled && !active
  return (
    <>
      <header
        className={cx('header', clear && 'is-clear', scrolled && 'is-small', active && 'is-open')}
        onPointerLeave={e => e.pointerType === 'mouse' && go(null, 160)} onPointerEnter={() => clearTimeout(timer.current)}
        onBlur={e => { if (active && !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget) setActive(null) }}
      >
        {offer && <div className="offer snowy" inert={scrolled || closed}><Snow n={26} size={8} /><p><span>{offer.text}.{offer.more && <span className="only-d"> {offer.more}</span>}</span><Link to={offer.to}>{offer.cta}</Link></p><button type="button" aria-label="Close offer" onClick={closeOffer}><X size={18} strokeWidth={1.6} /></button></div>}
        <div className="bar">
          <button type="button" className="icon-btn only-m" aria-label="Open menu" onClick={() => open('menu')}><Menu size={24} strokeWidth={1.5} /></button>
          <nav className="only-d" aria-label="Main">
            <ul ref={nav} className="nav">
              <span className={cx('nav-pill', active && 'on')} style={pill ? { transform: `translateX(${pill.x}px)`, width: pill.w } : undefined} aria-hidden />
              {menus.map(([id, label]) => (
                <li key={id}><button
                  type="button" data-id={id} aria-expanded={active === id} aria-controls="mega"
                  onPointerEnter={e => e.pointerType === 'mouse' && go(id, active ? 40 : 90)}
                  onClick={e => { clearTimeout(timer.current); setActive(a => (a === id && e.detail === 0 ? null : id)) }}
                >{label}<ChevronDown size={16} strokeWidth={1.5} aria-hidden /></button></li>
              ))}
            </ul>
          </nav>
          <Link ref={logo} to="/" className="bar-logo" aria-label="Dermelle home"><Logo className="logo" /></Link>
          <div className="actions">
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => open('search')}><Search size={22} strokeWidth={1.5} /></button>
            <Link to="/account" className="icon-btn only-d" aria-label="Account"><User size={22} strokeWidth={1.5} /></Link>
            <button type="button" className="icon-btn" aria-label={`Wishlist, ${wishlist.length} saved`} onClick={() => open('wishlist')}><Heart size={22} strokeWidth={1.5} />{wishlist.length > 0 && <span className="count">{wishlist.length}</span>}</button>
            <button type="button" className="icon-btn" aria-label={`Cart, ${totals.count} item${totals.count === 1 ? '' : 's'}`} data-cart onClick={() => open('cart')}><ShoppingCart size={22} strokeWidth={1.5} />{totals.count > 0 && <span className="count pop" key={bump}>{totals.count}</span>}</button>
          </div>
        </div>
        <div id="mega" className={cx('mega', active && 'on')} inert={!active} data-lenis-prevent>
          {active && <div className="mega-in" key={active}>
            {active === 'shop' && <ShopMenu />}
            {active === 'concern' && <Tiles foot="Not sure what your skin needs? It takes a minute to find out." cta={['/skin-check', 'Take the skin check']}>
              {concerns.map(c => { const n = products.filter(p => p.concerns.includes(c.id)).length; return <Link key={c.id} to={`/shop?concern=${c.id}`} className="tile"><img src={c.img} width={223} height={223} alt="" /><b>{c.name}</b><span>{c.feels}</span><small>{n} product{n > 1 ? 's' : ''}</small></Link> })}
            </Tiles>}
            {active === 'ingredients' && <Tiles foot="Every ingredient listed. Every percentage shown." cta={['/ingredients', 'See all ingredients']}>
              {ingredients.map(i => <Link key={i.name} to={`/product/${i.product}`} className="tile"><img src={i.img} width={223} height={223} alt="" /><b><em>{i.pct}</em> {i.name}</b><span>{i.short}</span><small>In {get(i.product).name}</small></Link>)}
            </Tiles>}
            {active === 'routine' && <RoutineMenu />}
          </div>}
        </div>
      </header>
      <div className={cx('scrim', active && 'on')} aria-hidden onClick={() => setActive(null)} />
    </>
  )
}

function Tiles({ children, foot, cta }: { children: React.ReactNode; foot: string; cta: [string, string] }) {
  return <div className="wrap tiles-wrap"><div className="tiles">{children}</div><div className="tiles-foot"><p>{foot}</p><Link to={cta[0]} className="btn btn-solid btn-m">{cta[1]}</Link></div></div>
}

function ShopMenu() {
  const [step, setStep] = useState<StepId | null>(null)
  return (
    <div className="rail-menu">
      <div className="rail">
        <ul>
          <li><Link to="/shop" className={cx(!step && 'on')} onPointerEnter={() => setStep(null)} onFocus={() => setStep(null)}><span className="bands">{stepIds.map(s => <i key={s} className={`b-${s}`} />)}</span><span><b>All products</b><small>8 products</small></span></Link></li>
          {stepIds.map(s => <li key={s}><Link to={`/shop?step=${s}`} className={cx(step === s && 'on')} onPointerEnter={() => setStep(s)} onFocus={() => setStep(s)}><span className="bands"><i className={`b-${s}`} /></span><span><b>{steps[s].plural}</b><small>Step {steps[s].n}</small></span></Link></li>)}
        </ul>
        <Link to="/shop" className="btn btn-solid">Shop all</Link>
      </div>
      <div className="shop-grid">
        {[0, 1].flatMap(r => stepIds.map(s => products.filter(p => p.step === s)[r])).map(p => (
          <Link key={p.id} to={`/product/${p.id}`} className={cx('shop-item', `t-${p.step}`, step && step !== p.step && 'dim')}><img src={thumb(p.id)} width={205} height={150} alt="" /><b>{p.name}</b><span>{inr(priceOf(p))}<Was>{fullPrice(p)}</Was></span></Link>
        ))}
      </div>
    </div>
  )
}

function RoutineMenu() {
  const [i, setI] = useState(0)
  const r = routines[i]
  const full = r.items.reduce((n, id) => n + fullPrice(get(id)), 0), now = r.items.reduce((n, id) => n + priceOf(get(id)), 0) - ROUTINE_SAVING
  return (
    <div className="rail-menu">
      <div className="rail">
        <ul>
          {routines.map((x, n) => <li key={x.id}><button type="button" aria-pressed={i === n} className={cx(i === n && 'on')} onPointerEnter={() => setI(n)} onClick={() => setI(n)}><span className="bands">{stepIds.map(s => <i key={s} className={`b-${s}`} />)}</span><span><b>{x.name}</b><small>4 products</small></span></button></li>)}
          <li><Link to="/shop"><span><b>Start with just one</b><small>Pick a single product</small></span></Link></li>
        </ul>
        <Link to="/skin-check" className="btn btn-solid">Take the skin check</Link>
      </div>
      <div className="routine-menu" key={r.id}>
        <div>
          <h3>{r.name}</h3><p className="muted">{r.text}</p>
          <ol>{r.items.map(id => { const p = get(id); return <li key={id}><img src={thumb(id)} width={56} height={62} alt="" /><i className={`b-${p.step}`} /><span><small>{steps[p.step].n}. {steps[p.step].name}</small><Link to={`/product/${id}`}>{p.name}</Link></span><span>{inr(priceOf(p))}</span></li> })}</ol>
          <div className="row"><p className="tile-price"><strong>{inr(now)}</strong> <s>{inr(full)}</s></p><AddButton className="btn-line btn-m" items={r.items.map(id => ({ id }))}>Add all four</AddButton></div>
        </div>
        <img src={i === 0 ? '/img/life-cream.webp' : '/img/life-serum.webp'} width={290} height={410} alt="" />
      </div>
    </div>
  )
}
