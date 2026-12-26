import { AddButton } from './AddButton'
import { Roll } from './Roll'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Heart, Search as SearchIcon, Undo2, User } from 'lucide-react'
import { bestSellers, concernName, concerns, get, ingredients, inr, priceOf, products, routines, stepIds, steps } from '../data/products'
import { FREE_DELIVERY, useStore, type Line } from '../store'
import { sale } from '../data/sale'
import { Price } from './Price'
import { SnowTop } from './Snow'
import { Slot, useLeaving } from './Leaving'
import { Pick, flip } from './Pick'
import { CloseButton, CountedPhoto, HeartButton, Qty, Rating, Sheet, cx } from './ui'
import { MiniRow, thumb } from './ProductCard'
import { Logo } from './Logo'

export function CartTray() {
  const { panel, close } = useStore()
  return <Sheet open={panel === 'cart'} onClose={close} side="right" label="Your cart" className="tray"><CartBody /></Sheet>
}

const lineKey = (l: Line) => `${l.id}-${l.size}`

function CartBody() {
  const { close, lines, setQty, totals, justAdded, fresh, removed, remove, putBack, clearRemoved } = useStore()
  const [rows, gone, settled] = useLeaving(lines, lineKey)
  const [backRows, backGone, backSettled] = useLeaving(removed, lineKey)
  const [said, setSaid] = useState('')
  const inCart = new Set(lines.map(l => get(l.id).step))
  const next = stepIds.filter(s => !inCart.has(s)).slice(0, 2).map(s => products.find(p => p.step === s && p.concerns.includes('dryness'))!.id).filter(id => !backRows.some(r => r.item.id === id))
  const away = FREE_DELIVERY - totals.goods
  const empty = rows.length === 0

  const back = backRows.length > 0 && (
    <section className="stack back" aria-label="Recently removed">
      <div className="row"><h3>Recently removed</h3><button type="button" className="link muted" onClick={clearRemoved}>Clear</button></div>
      {backRows.map(r => { const l = r.item, p = get(l.id); return (
        <Slot as="div" key={r.key} id={r.key} leaving={r.leaving} late={r.late} onGone={backGone} onIn={backSettled} className="mini gone">
          <CountedPhoto src={thumb(l.id)} qty={l.qty} w={50} h={56} />
          <div><Link to={`/product/${l.id}`} onClick={close}>{p.name}</Link><small>{p.sizes[l.size].label}, {inr(priceOf(p, l.size) * l.qty)}</small></div>
          <button type="button" className="btn btn-line btn-s" aria-label={`Put ${p.name} back in your cart`} onClick={() => { putBack(l); setSaid(`${p.name} is back in your cart`) }}><Undo2 size={16} strokeWidth={1.7} />Put back</button>
        </Slot>
      ) })}
    </section>
  )
  return (
    <>
      <header className="tray-head"><h2>{justAdded && lines.length ? 'Added to your cart' : 'Your cart'}</h2><CloseButton onClick={close} label="Close cart" /></header>
      <p className="sr" role="status">{said}</p>
      <div className="tray-scroll">
        {empty ? (
          <div className="tray-empty">
            <p>Your cart is empty.</p>{back}<p>{removed.length ? 'Or start with what people come back for.' : 'Not sure where to start? These are what people come back for.'}</p>
            <div className="stack">{bestSellers.filter(id => !removed.some(l => l.id === id)).slice(0, 3).map(id => <MiniRow key={id} id={id} onNavigate={close} action={<AddButton className="btn-line btn-s" label={`Add ${get(id).name}`} items={[{ id }]}>Add</AddButton>} />)}</div>
          </div>
        ) : (
          <>
            <div className="ship">
              <p>{away > 0 ? <>You’re <b>{inr(away)}</b> away from free delivery.</> : 'You have free delivery. It arrives in 3 to 5 days.'}</p>
              <span className="ship-bar"><i style={{ transform: `scaleX(${Math.min(1, Math.max(0, totals.goods / FREE_DELIVERY))})` }} /></span>
            </div>
            <ul className="lines">
              {rows.map(r => {
                const l = r.item, p = get(l.id)
                return (
                  <Slot key={r.key} id={r.key} leaving={r.leaving} late={r.late} onGone={gone} onIn={settled} className={cx(fresh.includes(r.key) && 'fresh')}>
                    <img src={thumb(l.id)} width={92} height={106} alt="" />
                    <div>
                      <Link to={`/product/${l.id}`} onClick={close}>{p.name}</Link>
                      <small>{p.sizes[l.size].label}, Step {steps[p.step].n}: {steps[p.step].name}</small>
                      <div className="line-row">
                        <Qty value={l.qty} label={p.name} onChange={n => setQty(l, n)} />
                        <button type="button" className="link muted" aria-label={`Remove ${p.name}`} onClick={() => { remove(l); setSaid(`${p.name} removed. You can put it back below.`) }}>Remove</button>
                        <Price p={p} size={l.size} qty={l.qty} roll />
                      </div>
                    </div>
                  </Slot>
                )
              })}
            </ul>
            {back}
            {next.length > 0 && (
              <section className="stack"><h3>Next in your routine</h3>
                {next.map(id => <MiniRow key={id} id={id} onNavigate={close} action={<AddButton className="btn-line btn-s" label={`Add ${get(id).name}`} items={[{ id }]}>Add</AddButton>} />)}
              </section>
            )}
          </>
        )}
      </div>
      {!empty && (
        <footer className="tray-foot">
          {sale && totals.saleSaving > 0 && <p className="row"><span>{sale.name}, {sale.percent} off</span><span>−{inr(totals.saleSaving)}</span></p>}
          {totals.saving > 0 && <p className="row"><span>Four-step routine saving</span><span>−{inr(totals.saving)}</span></p>}
          <p className="row total"><span>Subtotal, taxes included</span><strong><Roll value={totals.goods} format={inr} /></strong></p>
          <Link className="btn btn-solid btn-full snowy" to="/checkout" onClick={close}><SnowTop inside />Check out</Link>
          <button type="button" className="link center" onClick={close}>Keep shopping</button>
        </footer>
      )}
    </>
  )
}

export function WishlistTray() {
  const { panel, close } = useStore()
  return <Sheet open={panel === 'wishlist'} onClose={close} side="right" label="Your wishlist" className="tray"><WishlistBody /></Sheet>
}

const same = (id: string) => id
function WishlistBody() {
  const { close, wishlist, wishMany, setWishlist } = useStore()
  const [rows, gone, settled] = useLeaving(wishlist, same)
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  // The list as it was before the last removal, so one tap brings it back.
  const [undo, setUndo] = useState<{ list: string[]; n: number } | null>(null)
  const last = useRef(wishlist)
  useEffect(() => {
    const lost = last.current.filter(id => !wishlist.includes(id)).length
    if (lost) setUndo({ list: last.current, n: lost })
    last.current = wishlist
  }, [wishlist])
  const chosen = picked.filter(id => wishlist.includes(id))
  const stop = () => { setPicking(false); setPicked([]) }
  const more = products.filter(p => !wishlist.includes(p.id) && !undo?.list.includes(p.id)).sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, wishlist.length > 3 ? 0 : 2)
  const sum = (ids: string[]) => ids.reduce((n, id) => n + priceOf(get(id)), 0)
  const all = chosen.length === wishlist.length
  return (
    <>
      <header className="tray-head"><h2>{picking ? `${chosen.length} selected` : 'Your wishlist'}</h2><CloseButton onClick={close} label="Close wishlist" /></header>
      <div className="tray-scroll">
        <div className="row wish-bar">
          <p className="muted">{wishlist.length ? `${wishlist.length} product${wishlist.length > 1 ? 's' : ''} saved for later` : 'Nothing saved yet. Tap the heart on any product to keep it here.'}</p>
          {wishlist.length > 1 && <span>{picking && <button type="button" className="link" onClick={() => setPicked(all ? [] : wishlist)}>{all ? 'Select none' : 'Select all'}</button>}<button type="button" className="link" onClick={() => (picking ? stop() : setPicking(true))}>{picking ? 'Cancel' : 'Select'}</button></span>}
        </div>
        <div role="status">{undo && <p className="undo"><span>{undo.n === 1 ? '1 product removed' : `${undo.n} products removed`}</span><button type="button" onClick={() => { const list = [...wishlist.filter(id => !undo.list.includes(id)), ...undo.list]; last.current = list; setWishlist(list); setUndo(null) }}><Undo2 size={16} strokeWidth={1.8} />Undo</button></p>}</div>
        <div className="stack">
          {rows.map(r => {
            const id = r.item, p = get(id)
            return (
              <Slot as="article" key={r.key} id={r.key} leaving={r.leaving} late={r.late} onGone={gone} onIn={settled} className={cx('saved', `t-${p.step}`, picking && chosen.includes(id) && 'is-picked')}>
                <img src={thumb(id)} width={120} height={144} alt="" />
                <div>
                  <div className="saved-top"><div><Link to={`/product/${id}`} onClick={close}>{p.name}</Link><small>Step {steps[p.step].n}: {steps[p.step].name}</small></div>{picking ? <Pick name={p.name} on={chosen.includes(id)} onToggle={() => setPicked(l => flip(l, id))} /> : <HeartButton id={id} />}</div>
                  <div className="row"><Price p={p} />{!picking && <AddButton className="btn-line btn-s" label={`Add ${p.name} to cart`} items={[{ id }]}>Add to cart</AddButton>}</div>
                </div>
              </Slot>
            )
          })}
        </div>
        {more.length > 0 && !picking && <section className="stack"><h3>You might also like</h3>{more.map(p => <MiniRow key={p.id} id={p.id} onNavigate={close} action={<HeartButton id={p.id} />} />)}</section>}
      </div>
      <footer className="tray-foot">
        {picking ? <>
          <AddButton className="btn-solid btn-full" disabled={!chosen.length} items={chosen.map(id => ({ id }))} onAdded={stop}>{chosen.length ? <span>Add {chosen.length} to cart, <Roll value={sum(chosen)} format={inr} /></span> : 'Choose products to add'}</AddButton>
          <button type="button" className="btn btn-line btn-full" disabled={!chosen.length} onClick={() => { wishMany(chosen, false); stop() }}>Remove{chosen.length > 0 && ` ${chosen.length}`} from wishlist</button>
        </> : <>
          {wishlist.length > 0 && <AddButton className="btn-solid btn-full" items={wishlist.map(id => ({ id }))}>{wishlist.length === 1 ? 'Add' : wishlist.length === 2 ? 'Add both' : `Add all ${wishlist.length}`} to cart, {inr(sum(wishlist))}</AddButton>}
          <button type="button" className="link center" onClick={close}>Keep shopping</button>
        </>}
      </footer>
    </>
  )
}

const popular = ['Dry skin', 'Redness', 'Ceramides', 'SPF 50', 'Fragrance-free']
export function searchProducts(q: string) {
  const words = q.toLowerCase().replace(/[^a-z0-9%.\s]/g, ' ').split(/\s+/).filter(w => w && w !== 'skin' && w !== 'for')
  if (!words.length) return products
  return products.filter(p => {
    const hay = [p.name, p.short, p.description, steps[p.step].name, steps[p.step].plural, ...p.benefits, ...p.skin, ...p.concerns.map(concernName), ...p.formula.map(f => f[0]), ...p.actives.map(a => a.name)].join(' ').toLowerCase().replace(/-/g, ' ')
    return words.every(w => hay.includes(w))
  })
}

export function SearchPanel() {
  const { panel, close } = useStore()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const open = panel === 'search'
  useEffect(() => { if (open) input.current?.focus(); else setQ('') }, [open])
  const found = useMemo(() => searchProducts(q), [q])
  const list = q.trim() ? found.map(p => p.id) : bestSellers
  return (
    <Sheet open={open} onClose={close} side="top" label="Search" className="search">
      <div className="wrap">
        <form className="search-row" role="search" onSubmit={e => { e.preventDefault(); close(); navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`) }}>
          <label className="search-field"><SearchIcon size={22} strokeWidth={1.5} aria-hidden />
            <input ref={input} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search products, concerns or ingredients" aria-label="Search products, concerns or ingredients" autoComplete="off" />
          </label>
          <CloseButton onClick={close} label="Close search" />
        </form>
        <div className="search-cols">
          <section><h3>Popular searches</h3><div className="chips">{popular.map(p => <button key={p} type="button" onClick={() => { setQ(p); input.current?.focus() }}><SearchIcon size={16} strokeWidth={1.5} aria-hidden />{p}</button>)}</div></section>
          <section>
            <div className="row"><h3 aria-live="polite">{q.trim() ? (list.length ? `${list.length} result${list.length > 1 ? 's' : ''}` : `Nothing found for “${q.trim()}”`) : 'Best sellers'}</h3><Link to="/shop" className="link" onClick={close}>View all products</Link></div>
            {q.trim() && !list.length && <p className="muted">Try a concern, like redness, or an ingredient, like zinc.</p>}
            <div className="search-grid">{list.slice(0, 4).map(id => {
              const p = get(id)
              return (
                <article key={id} className={`hit t-${p.step}`}>
                  <img src={thumb(id)} width={219} height={170} alt="" />
                  <div><Rating value={p.rating} count={p.reviews} /><Link to={`/product/${id}`} onClick={close} className="card-link">{p.name}</Link>
                    <div className="row"><Price p={p} /><AddButton className="btn-line btn-s" label={`Add ${p.name}`} items={[{ id }]}>Add</AddButton></div></div>
                </article>
              )
            })}</div>
          </section>
        </div>
      </div>
    </Sheet>
  )
}

type Level = 'main' | 'shop' | 'concern' | 'ingredients' | 'routine'
const titles: Record<Exclude<Level, 'main'>, [string, string]> = {
  shop: ['Shop All', 'Eight products in four steps'], concern: ['By Concern', 'Dryness, redness, flaking and more'],
  ingredients: ['Ingredients', 'What’s inside, and how much'], routine: ['Routine Builder', 'Start with one, or a full routine'],
}

export function MobileMenu() {
  const { panel, close, open } = useStore()
  const [level, setLevel] = useState<Level>('main')
  const isOpen = panel === 'menu'
  useEffect(() => { if (!isOpen) { const t = setTimeout(() => setLevel('main'), 800); return () => clearTimeout(t) } }, [isOpen])
  const Row = ({ to, title, sub, img, round, bands }: { to: string; title: string; sub: string; img?: string; round?: boolean; bands?: string[] }) => (
    <Link to={to} onClick={close} className="m-row">
      {img && <img src={img} width={68} height={68} alt="" className={cx(round && 'round')} />}
      {bands && <span className="bands">{bands.map(b => <i key={b} className={`b-${b}`} />)}</span>}
      <span><b>{title}</b><small>{sub}</small></span><ChevronRight size={20} strokeWidth={1.5} />
    </Link>
  )
  return (
    <Sheet open={isOpen} onClose={close} side="left" label="Menu" className="m-menu">
      {level === 'main' ? (
        <div className="m-level" key="main">
          <header className="m-head"><Logo className="logo" /><CloseButton onClick={close} label="Close menu" /></header>
          <button type="button" className="m-search" onClick={() => open('search')}><SearchIcon size={20} strokeWidth={1.5} />Search products or ingredients</button>
          <nav className="m-list" aria-label="Main">{(Object.keys(titles) as Exclude<Level, 'main'>[]).map(k => (
            <button key={k} type="button" className="m-row big" onClick={() => setLevel(k)}><span><b>{titles[k][0]}</b><small>{titles[k][1]}</small></span><ChevronRight size={22} strokeWidth={1.5} /></button>
          ))}</nav>
          <footer className="m-foot">
            <div className="m-links"><Link to="/account" onClick={close}><User size={20} strokeWidth={1.5} />Account</Link><button type="button" onClick={() => open('wishlist')}><Heart size={20} strokeWidth={1.5} />Wishlist</button></div>
            <Link to="/skin-check" className="btn btn-solid btn-full" onClick={close}>Take the skin check</Link>
          </footer>
        </div>
      ) : (
        <div className="m-level sub" key={level}>
          <header className="m-head start"><button type="button" className="icon-btn" aria-label="Back" onClick={() => setLevel('main')}><ArrowLeft size={24} strokeWidth={1.5} /></button><h2>{titles[level][0]}</h2></header>
          <nav className="m-list" aria-label={titles[level][0]}>
            {level === 'shop' && stepIds.map(s => <Row key={s} to={`/shop?step=${s}`} title={steps[s].plural} sub={`Step ${steps[s].n}, 2 products`} img={thumb(products.find(p => p.step === s)!.id)} bands={[s]} />)}
            {level === 'concern' && concerns.map(c => <Row key={c.id} to={`/shop?concern=${c.id}`} title={c.name} sub={c.feels} img={c.img} round />)}
            {level === 'ingredients' && ingredients.map(i => <Row key={i.name} to={`/product/${i.product}`} title={`${i.pct} ${i.name}`} sub={i.short} img={i.img} />)}
            {level === 'routine' && <>{routines.map(r => <Row key={r.id} to={`/routines#${r.id}`} title={r.name} sub={r.text} bands={stepIds} />)}<Row to="/shop" title="Start with just one" sub="Pick the one product you need" /></>}
          </nav>
          <footer className="m-foot">{level === 'shop' ? <Link to="/shop" className="btn btn-solid btn-full" onClick={close}>Shop all 8 products</Link> : level === 'ingredients' ? <Link to="/ingredients" className="btn btn-solid btn-full" onClick={close}>See all ingredients</Link> : <Link to="/skin-check" className="btn btn-solid btn-full" onClick={close}>Not sure? Take the skin check</Link>}</footer>
        </div>
      )}
    </Sheet>
  )
}
