import { AddButton } from '../components/AddButton'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowDown, Check, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { sale } from '../data/sale'
import { SaleTag, Was } from '../components/Price'
import { byId, concernName, fullPrice, inr, priceOf, products, routines, steps, type Product as P } from '../data/products'
import { faqs } from '../data/content'
import { FREE_DELIVERY, useStore } from '../store'
import { HeartButton, Qty, Rating, StepStrip, cx, useTitle } from '../components/ui'
import { ProductCard, RoutineTile, thumb } from '../components/ProductCard'
import { Reviews } from '../components/Reviews'
import { Roll } from '../components/Roll'
import { StepArt } from '../components/StepArt'
import { ShareButton } from '../components/Share'
import { gsap, EASE, calm, glideTo } from '../lib/motion'
import { NotFound } from './More'

function Gallery({ p }: { p: P }) {
  const [at, setAt] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const n = p.gallery.length
  const go = useCallback((i: number) => {
    const t = track.current
    if (!t) return
    const left = ((i + n) % n) * t.clientWidth
    gsap.killTweensOf(t)
    // Snapping fights a scripted scroll, so it is switched off until the photo lands.
    t.style.scrollSnapType = 'none'
    gsap.to(t, { scrollLeft: left, duration: calm() ? 0 : 0.7, ease: EASE, onComplete: () => { t.style.scrollSnapType = '' } })
  }, [n])
  return (
    <section className="gallery" aria-label="Product photos">
      <div className="thumbs only-d">{p.gallery.map((g, i) => <button key={g.src} type="button" aria-label={`Photo ${i + 1}: ${g.alt}`} aria-current={at === i} onClick={() => go(i)}><img src={g.src} width={84} height={98} alt="" /></button>)}</div>
      <div className="stage">
        <div className="track" ref={track} tabIndex={0} role="group" aria-label={`Photo ${at + 1} of ${n}`} onPointerDown={e => { gsap.killTweensOf(e.currentTarget); e.currentTarget.style.scrollSnapType = '' }} onScroll={e => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {p.gallery.map((g, i) => <img key={g.src} src={g.src} width={900} height={1166} alt={g.alt} loading={i ? 'lazy' : 'eager'} />)}
        </div>
        <button type="button" className="arrow prev" aria-label="Previous photo" onClick={() => go(at - 1)}><ChevronLeft size={22} strokeWidth={1.5} /></button>
        <button type="button" className="arrow next" aria-label="Next photo" onClick={() => go(at + 1)}><ChevronRight size={22} strokeWidth={1.5} /></button>
        <div className="dots only-m">{p.gallery.map((g, i) => <button key={g.src} type="button" aria-label={`Photo ${i + 1}`} aria-current={at === i} onClick={() => go(i)} />)}</div>
        <span className="stage-acts"><HeartButton id={p.id} snow={!!sale} /><ShareButton id={p.id} /></span>
      </div>
    </section>
  )
}

function Compare({ p, size }: { p: P; size: number }) {
  const other = products.find(x => x.step === p.step && x.id !== p.id)!
  const noun = steps[p.step].plural.toLowerCase().slice(0, -1)
  const intro = <><h2>Which {noun} is right for you?</h2><p>You only need one. If you’re not sure, the <Link to="/skin-check" className="link">skin check</Link> takes a minute.</p></>
  const best = (x: P) => x.concerns.map(c => concernName(c).toLowerCase()).join(', ')
  const rows: [string, (x: P) => string][] = [
    ['Best for', x => best(x).replace(/^./, c => c.toUpperCase())], ['Key actives', x => x.card.map(([a, b]) => `${a} ${b.startsWith('UVA') ? b : b.toLowerCase()}`).join(', ')],
    ['Feels like', x => x.texture], ['When to use', x => steps[x.step].when], ['Price', x => `${inr(priceOf(x))} for ${x.sizes[x.defaultSize].label}`],
  ]
  return (
    <section className="section wrap"><div className="compare-head only-m">{intro}</div><table className="compare">
      <thead><tr><td><div className="only-d">{intro}</div></td>
        {[p, other].map((x, i) => <th key={x.id} scope="col"><img src={thumb(x.id)} width={346} height={220} alt="" loading="lazy" /><b>{x.name}</b>{i ? <Link to={`/product/${x.id}`} className="link">See this {noun}</Link> : <small>You’re viewing this one</small>}</th>)}</tr></thead>
      <tbody>{rows.map(([t, f]) => <tr key={t}><th scope="row">{t}</th><td>{f(p)}</td><td>{f(other)}</td></tr>)}
        <tr className="acts"><th scope="row"><span className="sr">Add to cart</span></th><td><AddButton className="btn-solid btn-full" items={[{ id: p.id, size }]}>Add to cart</AddButton></td><td><AddButton className="btn-line btn-full" label={`Add ${other.name} to cart`} items={[{ id: other.id }]}>Add to cart</AddButton></td></tr></tbody>
    </table></section>
  )
}

export function Product() {
  const { id = '' } = useParams()
  const p = byId(id)
  return p ? <Page p={p} key={p.id} /> : <NotFound />
}

function Page({ p }: { p: P }) {
  const { seen } = useStore()
  useEffect(() => { seen(p.id) }, [seen, p.id])
  const [size, setSize] = useState(p.defaultSize)
  const [qty, setQty] = useState(1)
  const [stuck, setStuck] = useState(false)
  const buy = useRef<HTMLDivElement>(null)
  useTitle(`${p.name} | Dermelle`)
  useEffect(() => {
    const el = buy.current
    if (!el) return
    // Phones show the bar from the start, and it steps aside while the button on the page is in view. Wider screens show it once that button has gone.
    const phone = matchMedia('(max-width: 999px)')
    const o = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && (phone.matches || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -70px' })
    o.observe(el)
    return () => o.disconnect()
  }, [])
  const price = priceOf(p, size)
  const ml = parseFloat(p.sizes[size].label)
  const water = +(100 - p.formula.reduce((n, f) => n + f[2], 0)).toFixed(1)
  const formula: [string, string, number][] = [['Water', 'Base', water], ...p.formula]
  formula.sort((x, y) => y[2] - x[2])
  const table = <table className="formula"><caption>All {formula.length} ingredients</caption><thead className="sr"><tr><th>Ingredient</th><th>What it does</th><th>Amount</th></tr></thead><tbody>{formula.map(([n, d, v]) => <tr key={n}><th scope="row">{n}</th><td>{d}</td><td>{v}%</td></tr>)}</tbody></table>
  const routine = (routines.find(r => r.items.includes(p.id)) ?? routines[0]).items.filter(i => byId(i)!.step !== p.step)
  return (
    <>
      <div className="page wrap product">
        <nav className="crumbs only-d" aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to={`/shop?step=${p.step}`}>{steps[p.step].plural}</Link> / {p.name}</nav>
        <div className="product-top">
          <Gallery p={p} />
          <div className="buy">
            <div className="where"><StepStrip step={p.step} /><p><b>Step {steps[p.step].n} of 4: {steps[p.step].name}</b> Works on its own too</p></div>
            <h1>{p.name}</h1>
            <a href="#reviews" className="rate-link" onClick={e => { e.preventDefault(); glideTo(document.getElementById('reviews')) }}><Rating value={p.rating} count={p.reviews} stars /><span>{p.rating} from {p.reviews} reviews</span></a>
            <p className="big-price"><strong><Roll value={price} format={inr} /></strong>{sale && <><Was>{fullPrice(p, size)}</Was><SaleTag /></>}<span><Roll value={Math.round(price / ml)} format={inr} /> per ml, taxes included</span></p>
            {sale && <p className="sale-note">{sale.name}, until {sale.until}</p>}
            <p className="desc">{p.description}</p>
            <ul className="benefits">{p.benefits.map(b => <li key={b}><Check size={18} strokeWidth={2} aria-hidden />{b}</li>)}</ul>
            <a href="#how-to-use" className="how-link" onClick={e => { e.preventDefault(); glideTo(document.getElementById('how-to-use')) }}>See how to use it<ArrowDown size={16} strokeWidth={1.8} aria-hidden /></a>
            <dl className="suits"><div><dt>Skin type</dt><dd>{p.skin.join(' and ').replace(' S', ' s')}</dd></div><div><dt>Helps with</dt><dd>{p.concerns.map((c, i) => (i ? concernName(c).toLowerCase() : concernName(c))).join(', ')}</dd></div></dl>
            <fieldset className="sizes"><legend>Size</legend>{p.sizes.map((s, i) => <label key={s.label}><input type="radio" name="size" checked={size === i} onChange={() => setSize(i)} /><span><b>{s.label}</b><small>{inr(priceOf(p, i))}</small></span></label>)}</fieldset>
            <div className="buy-row" ref={buy}><Qty value={qty} onChange={setQty} label={p.name} /><AddButton className="btn-solid" items={[{ id: p.id, size, qty }]}>Add to cart, <Roll value={price * qty} format={inr} /></AddButton></div>
            <p className="promise">{price * qty >= FREE_DELIVERY ? 'Free delivery, arrives in 3 to 5 days' : 'Arrives in 3 to 5 days. Free delivery over ₹1,500'}<br />30-day returns, even if you have opened it</p>
          </div>
        </div>
      </div>
      <section id="how-to-use" className="how-band"><div className="section wrap">
        <div className="sec-head"><h2>How to use it</h2><p>{steps[p.step].when}. Patch test first if your skin reacts easily.</p></div>
        <ol className="how">{p.use.map(([h, t, scene], i) => <li key={h}><div className="how-pic"><StepArt scene={scene} /><b aria-hidden>{i + 1}</b></div><div><h3>{h}</h3><p>{t}</p></div></li>)}</ol>
      </div></section>
      <section className="band-ink"><div className="section wrap label">
        <div><h2>The full label, in plain words</h2><ul className="actives">{p.actives.map(a => <li key={a.name}><strong className={cx(a.pct.length > 5 && 'small')}>{a.pct}</strong><div><h3>{a.name}</h3><p>{a.does}</p></div></li>)}</ul></div>
        <div className="only-d">{table}</div>
        <details className="formula-more only-m"><summary>See all {formula.length} ingredients<Plus size={18} className="plus" aria-hidden /><Minus size={18} className="minus" aria-hidden /></summary>{table}</details>
      </div></section>
      <Compare p={p} size={size} />
      <section className="section wrap no-top"><div className="sec-head"><h2>Complete the routine</h2><p>One product from each of the other steps.</p></div>
        <div className="cards scroller">{routine.map(i => <ProductCard key={i} id={i} />)}<RoutineTile start={p.concerns[0]} include={p.id} className="only-d" /></div><RoutineTile start={p.concerns[0]} include={p.id} className="only-m" /></section>
      <div id="reviews"><Reviews title={<>What {steps[p.step].plural.toLowerCase().slice(0, -1)} users say</>} score={p.rating} total={String(p.reviews)} product={p.id} /></div>
      <section className="section wrap no-top faq"><div><h2>Good to know</h2><p>Straight answers to what people ask before they buy.</p><Link to="/help" className="link">Delivery and returns</Link></div>
        <div>{faqs.map((f, i) => <details key={f.q} name="faq" open={i === 0}><summary>{f.q}<Plus size={18} className="plus" aria-hidden /><Minus size={18} className="minus" aria-hidden /></summary><p>{f.a}</p></details>)}</div></section>
      <div className={cx('sticky', stuck && 'on')} inert={!stuck}><div className="wrap"><img src={thumb(p.id)} width={44} height={50} alt="" className="only-d" /><p className="only-d"><b>{p.name}</b><small>{p.sizes[size].label}, {inr(price)}</small></p><Qty value={qty} onChange={setQty} label={p.name} /><AddButton className="btn-solid" items={[{ id: p.id, size, qty }]}>Add to cart, <Roll value={price * qty} format={inr} /></AddButton></div></div>
    </>
  )
}
