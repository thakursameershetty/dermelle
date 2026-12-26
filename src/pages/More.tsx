import { AddButton } from '../components/AddButton'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sale } from '../data/sale'
import { Price } from '../components/Price'
import { fullPrice, get, ingredients, inr, priceOf, products, routines, stepIds, steps } from '../data/products'
import { DELIVERY_FEE, ROUTINE_SAVING, useStore, type Payment } from '../store'
import { payments } from '../data/orders'
import { CountedPhoto, useTitle } from '../components/ui'
import { glideTo } from '../lib/motion'
import { ProductCard, thumb } from '../components/ProductCard'

function useHash() {
  const { hash, key } = useLocation()
  useEffect(() => { if (hash) { const t = setTimeout(() => glideTo(document.getElementById(hash.slice(1))), 60); return () => clearTimeout(t) } }, [hash, key])
}
const Head = ({ title, children }: { title: string; children?: React.ReactNode }) => <div className="page-head"><h1>{title}</h1>{children && <p>{children}</p>}</div>

export function Ingredients() {
  useTitle('Every ingredient | Dermelle'); useHash()
  const rows = new Map<string, { does: string; in: [string, number][] }>()
  for (const p of products) for (const [n, d, v] of p.formula) { const r = rows.get(n) ?? { does: d, in: [] }; r.in.push([p.id, v]); rows.set(n, r) }
  const list = [...rows].sort((a, b) => a[0].localeCompare(b[0]))
  return (
    <div className="page wrap"><Head title="Every ingredient">If it’s in the bottle, it’s on this page, with the exact amount and what it’s there to do.</Head>
      <div className="tiles page-tiles">{ingredients.map(i => <Link key={i.name} to={`/product/${i.product}`} className="tile"><img src={i.img} width={223} height={223} alt="" /><b><em>{i.pct}</em> {i.name}</b><span>{i.does}</span><small>In {get(i.product).name}</small></Link>)}</div>
      <section id="glossary" className="glossary"><h2>The full list, A to Z</h2><p className="muted">{list.length} ingredients across eight products, plus water. Sample formulas, written for this concept.</p>
        <ul>{list.map(([n, r]) => <li key={n}><b>{n}</b><span>{r.does}</span><div>{r.in.sort((a, b) => b[1] - a[1]).map(([id, v]) => <Link key={id} to={`/product/${id}`} className={`chip t-${get(id).step}`}>{v}% in {get(id).name}</Link>)}</div></li>)}</ul></section>
    </div>
  )
}

export function Routines() {
  useTitle('Routine builder | Dermelle'); useHash()
  return (
    <div className="page wrap"><Head title="Routine builder">Four colours, four steps. Take a full routine and save {inr(ROUTINE_SAVING)}, or start with one product.</Head>
      {routines.map(r => { const full = r.items.reduce((n, id) => n + fullPrice(get(id)), 0), now = r.items.reduce((n, id) => n + priceOf(get(id)), 0) - ROUTINE_SAVING; return (
        <section key={r.id} id={r.id} className="routine-block"><div className="sec-head"><div><h2>{r.name}</h2><p>{r.text}</p></div><div className="row-start"><p className="tile-price"><strong>{inr(now)}</strong> <s>{inr(full)}</s></p><AddButton className="btn-solid btn-m" items={r.items.map(id => ({ id }))}>Add all four</AddButton></div></div><div className="cards scroller">{r.items.map(id => <ProductCard key={id} id={id} />)}</div></section>
      ) })}
    </div>
  )
}

export function Checkout() {
  useTitle('Checkout | Dermelle')
  const { lines, totals, placeOrder } = useStore()
  const [done, setDone] = useState(false)
  const [pay, setPay] = useState<Payment>('UPI')
  if (done) return <div className="page wrap narrow"><Head title="Your demo order is saved" /><p>Nothing was charged and nothing will be sent. Your account shows how tracking, payment and the invoice would look for this order.</p><div className="row-start"><Link to="/account#orders" className="btn btn-solid">See your orders</Link><Link to="/" className="btn btn-line">Back to the homepage</Link></div></div>
  if (!lines.length) return <div className="page wrap narrow"><Head title="Your cart is empty" /><p>Add something first, then come back here.</p><Link to="/shop" className="btn btn-solid">Shop all</Link></div>
  return (
    <div className="page wrap narrow"><Head title="Check your order" />
      <ul className="lines">{lines.map(l => { const p = get(l.id); return <li key={l.id + l.size}><CountedPhoto src={thumb(l.id)} qty={l.qty} w={92} h={106} /><div><Link to={`/product/${l.id}`}>{p.name}</Link><small>{p.sizes[l.size].label}</small><Price p={p} size={l.size} qty={l.qty} /></div></li> })}</ul>
      <div className="sums"><p className="row"><span>Products</span><span>{inr(totals.subtotal)}</span></p>{sale && totals.saleSaving > 0 && <p className="row"><span>{sale.name}, {sale.percent} off</span><span>−{inr(totals.saleSaving)}</span></p>}{totals.saving > 0 && <p className="row"><span>Four-step routine saving</span><span>−{inr(totals.saving)}</span></p>}<p className="row"><span>Delivery</span><span>{totals.delivery ? inr(totals.delivery) : 'Free'}</span></p><p className="row total"><span>Total, taxes included</span><strong>{inr(totals.total)}</strong></p></div>
      <fieldset className="pay"><legend>How would you pay?</legend><div>{payments.map(p => <label key={p}><input type="radio" name="pay" checked={pay === p} onChange={() => setPay(p)} />{p}</label>)}</div></fieldset>
      <p className="note">Dermelle is a design concept, so checkout stops here. We don’t ask for your address or payment details.</p>
      <button type="button" className="btn btn-solid" onClick={() => { setDone(true); placeOrder(pay); scrollTo({ top: 0 }) }}>Place a demo order</button>
    </div>
  )
}

export function Help() {
  useTitle('Help | Dermelle'); useHash()
  const items: [string, string, string][] = [
    ['delivery', 'Delivery', `Orders arrive in 3 to 5 days. Delivery is free over ₹1,500, and ${inr(DELIVERY_FEE)} below that.`],
    ['returns', 'Returns', 'Send anything back within 30 days for a refund, even if you’ve opened it.'],
    ['track', 'Track your order', 'On a real store, your tracking link would arrive by email as soon as your order ships.'],
    ['contact', 'Contact us', 'Dermelle is a design concept, so there’s no support team behind it. If you’re not sure what to choose, the skin check can help.'],
  ]
  return <div className="page wrap narrow"><Head title="Help" />{items.map(([id, h, t]) => <section key={id} id={id} className="help"><h2>{h}</h2><p>{t}</p></section>)}<Link to="/skin-check" className="btn btn-solid">Take the skin check</Link></div>
}

export function NotFound() {
  useTitle('Page not found | Dermelle')
  return <div className="page wrap narrow"><Head title="We can’t find that page" /><p>The link may be old. Try one of these instead.</p><div className="chips">{stepIds.map(s => <Link key={s} to={`/shop?step=${s}`} className={`chip t-${s}`}>{steps[s].plural}</Link>)}</div><Link to="/" className="btn btn-solid">Back to the homepage</Link></div>
}
