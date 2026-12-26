import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Check, FileText, Heart, Pencil, ShoppingCart, User } from 'lucide-react'
import { get, inr, priceOf } from '../data/products'
import { day, paidWith, sampleAddress, sampleOrders, track } from '../data/orders'
import { useStore, type Order } from '../store'
import { CountedPhoto, useTitle } from '../components/ui'
import { ProductCard, thumb } from '../components/ProductCard'
import { AddButton } from '../components/AddButton'
import { glideTo } from '../lib/motion'

const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

function Name() {
  const { name, setName } = useStore()
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState(name)
  const input = useRef<HTMLInputElement>(null), button = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (edit) input.current?.select() }, [edit])
  const shut = () => { setEdit(false); setTimeout(() => button.current?.focus()) }
  return (
    <div className="hello">
      <span className="avatar" aria-hidden>{name ? name[0].toUpperCase() : <User size={30} strokeWidth={1.4} />}</span>
      <div>
        <h1>{name ? `Hello, ${name}` : 'Your account'}</h1>
        {edit ? (
          <form onSubmit={e => { e.preventDefault(); setName(draft.trim()); shut() }} onKeyDown={e => { if (e.key === 'Escape') shut() }}>
            <input ref={input} value={draft} maxLength={30} aria-label="Your name" placeholder="Your name" autoComplete="given-name" onChange={e => setDraft(e.target.value)} /><button type="submit" className="btn btn-solid btn-m">Save</button><button type="button" className="link" onClick={shut}>Cancel</button>
          </form>
        ) : <button ref={button} type="button" className="link muted edit-name" onClick={() => { setDraft(name); setEdit(true) }}><Pencil size={15} strokeWidth={1.6} aria-hidden />{name ? 'Edit name' : 'Add your name'}</button>}
      </div>
    </div>
  )
}

function OrderCard({ o, sample }: { o: Order; sample?: boolean }) {
  const { myReviews, name } = useStore()
  const t = track(o)
  return (
    <article className="order">
      <header>
        <div><h3>{day(o.date)}</h3><p>{sample ? 'Order' : 'Demo order'} {o.no}, {many(o.lines.reduce((n, l) => n + l.qty, 0), 'item')}</p></div>
        <span className={t.delivered ? 'status' : 'status is-moving'}>{t.status}</span>
        <strong>{inr(o.total)}</strong>
      </header>
      {!t.delivered && <>
        <p className="due">Arriving by <b>{day(t.due)}</b></p>
        <ol className="parcel" aria-label="Delivery progress">{t.steps.map(s => (
          <li key={s.name} className={s.done ? 'is-done' : undefined} aria-current={s.now ? 'step' : undefined}><i aria-hidden>{s.done && <Check size={14} strokeWidth={3} />}</i><b>{s.name}</b><small>{s.done ? '' : 'Expected '}{day(s.date, true)}</small></li>
        ))}</ol>
      </>}
      <dl className="facts">
        {t.delivered ? <div><dt>Delivered</dt><dd>{day(t.due)}</dd></div> : <div><dt>Tracking number</dt><dd>{t.parcel}</dd></div>}
        <div><dt>Payment</dt><dd>{paidWith(o, t.delivered)}</dd></div>
        <div><dt>{t.delivered ? 'Delivered to' : 'Delivering to'}</dt><dd>{name || 'Sample customer'}<small>{sampleAddress.join(', ')}</small></dd></div>
      </dl>
      <ul>{o.lines.map(l => { const p = get(l.id), mine = myReviews.some(r => r.product === l.id); return (
        <li key={l.id + l.size}>
          <CountedPhoto src={thumb(l.id)} qty={l.qty} w={64} h={74} />
          <div><Link to={`/product/${l.id}`}>{p.name}</Link><small>{p.sizes[l.size].label}, {inr(priceOf(p, l.size, o.off ?? 0) * l.qty)}</small></div>
          <div className="order-acts">{(t.delivered || mine) && <Link to={`/product/${l.id}#write-review`} className="link">{mine ? 'Edit review' : 'Write a review'}</Link>}<AddButton className="btn-line btn-s" label={`Add ${p.name} to cart`} items={[{ id: l.id, size: l.size }]}>Add to cart</AddButton></div>
        </li>
      ) })}</ul>
      <div className="order-foot">{o.lines.length > 1 && <AddButton className="btn-solid btn-m" items={o.lines}>Buy the whole order again</AddButton>}<Link to={`/account/invoice/${o.no}`} className="btn btn-line btn-m"><FileText size={17} strokeWidth={1.6} aria-hidden />View invoice</Link></div>
    </article>
  )
}

export function Account() {
  useTitle('Account | Dermelle')
  const { wishlist, totals, open, orders, viewed, clearViewed } = useStore()
  const { hash, key } = useLocation()
  useEffect(() => { if (hash) { const t = setTimeout(() => glideTo(document.getElementById(hash.slice(1))), 60); return () => clearTimeout(t) } }, [hash, key])
  const sample = orders.length === 0
  return (
    <div className="page wrap account">
      <div className="account-top">
        <Name />
        <div className="quick">
          <button type="button" onClick={() => open('wishlist')}><Heart size={24} strokeWidth={1.5} aria-hidden /><span><b>Wishlist</b><small>{wishlist.length ? `${many(wishlist.length, 'product')} saved` : 'Nothing saved yet'}</small></span></button>
          <button type="button" onClick={() => open('cart')}><ShoppingCart size={24} strokeWidth={1.5} aria-hidden /><span><b>Cart</b><small>{totals.count ? `${many(totals.count, 'item')}, ${inr(totals.goods)}` : 'Empty'}</small></span></button>
        </div>
      </div>
      <section id="orders" aria-labelledby="orders-title">
        <div className="sec-head"><h2 id="orders-title">Past orders</h2>{sample && <p>These are samples, to show how your orders will look.</p>}</div>
        <div className="orders">{(sample ? sampleOrders : orders).map(o => <OrderCard key={o.no} o={o} sample={sample} />)}</div>
      </section>
      <section aria-labelledby="viewed-title">
        <div className="sec-head"><h2 id="viewed-title">Recently viewed</h2>{viewed.length > 0 && <button type="button" className="link muted" onClick={clearViewed}>Clear</button>}</div>
        {viewed.length ? <div className="cards scroller">{viewed.slice(0, 4).map(id => <ProductCard key={id} id={id} />)}</div>
          : <div className="none-yet"><p>Products you look at will show up here.</p><Link to="/shop" className="btn btn-line btn-m">Shop all</Link></div>}
      </section>
      <p className="muted small">Sign-in isn’t part of this concept. Everything on this page is saved in this browser only.</p>
    </div>
  )
}
