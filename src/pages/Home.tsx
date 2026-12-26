import { Price, SaleTag } from '../components/Price'
import { AddButton } from '../components/AddButton'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bestSellers, concerns, get, ingredients, stepIds, steps, type ConcernId } from '../data/products'
import { HeartButton, Rating, cx, useTitle } from '../components/ui'
import { ProductCard, thumb } from '../components/ProductCard'
import { Reviews } from '../components/Reviews'
import { Hero } from '../components/Hero'
import { Story } from '../components/Story'
import { Science } from '../components/Science'

function Concerns() {
  const [id, setId] = useState<ConcernId>('dryness')
  const c = concerns.find(x => x.id === id)!
  return (
    <section className="section wrap concerns" aria-labelledby="concern-title">
      <div className="sec-head">
        <h2 id="concern-title">What does your <br />skin need today?</h2>
        <div className="circles" role="group" aria-label="Skin concern">
          {concerns.map(x => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}><img src={x.img} width={88} height={88} alt="" /><span>{x.name}</span></button>)}
        </div>
      </div>
      <div className="concern-line"><p aria-live="polite">{c.text}</p><Link to="/skin-check" className="link">Not sure? Take the skin check</Link></div>
      <div className="cards scroller">{c.routine.map((p, i) => <div key={`${i}-${p}`} className="swap"><ProductCard id={p} /></div>)}</div>
      <div className="center"><Link to={`/shop?concern=${c.id}`} className="btn btn-solid btn-mfull">{c.cta}</Link></div>
    </section>
  )
}

const Colours = () => (
  <section className="band-soft"><div className="section wrap">
    <div className="sec-head"><h2>Four colours. <br />One simple routine.</h2><p>Every pack has a colour band that<br className="only-d" /> tells you when to use it.</p></div>
    <ul className="steps">{stepIds.map(s => (
      <li key={s} className={`step t-${s}`}><img src={steps[s].life} width={562} height={826} alt="" loading="lazy" /><i className={`b-${s}`} />
        <div><h3>{steps[s].n}. {steps[s].name}</h3><p>{steps[s].does}</p><small>{steps[s].when}</small><Link to={`/shop?step=${s}`} className="link card-link">Shop 2 {steps[s].plural.toLowerCase()}</Link></div></li>
    ))}</ul>
    <div className="start-one"><p>Start with one. <br className="only-m" />Add the rest when you’re ready.</p><Link to="/skin-check" className="btn btn-solid btn-mfull">Find your routine</Link></div>
  </div></section>
)

function Best() {
  const [first, ...rest] = bestSellers.map(get)
  const item = (p: typeof first, big = false) => (
    <article key={p.id} className={cx('best', big && 'big', `t-${p.step}`)}>
      <img src={big ? `/img/p-${p.img}.webp` : thumb(p.id)} width={640} height={829} alt="" loading="lazy" /><i className={`b-${p.step}`} /><HeartButton id={p.id} /><SaleTag />
      <div><Rating value={p.rating} count={p.reviews} /><h3><Link to={`/product/${p.id}`} className="card-link">{p.name}</Link></h3><p>{p.short}</p><small className="only-d">{p.line}</small>
        <div className="row"><Price p={p} /><AddButton className={big ? 'btn-solid btn-m' : 'btn-line btn-s'} label={`Add ${p.name} to cart`} items={[{ id: p.id }]}>{big ? 'Add to cart' : 'Add'}</AddButton></div></div>
    </article>
  )
  return (
    <section className="section wrap">
      <div className="sec-head in-row"><div><h2>Best sellers</h2><p className="only-d">What people with dry and sensitive skin come back for.</p></div><Link to="/shop" className="link">View all<span className="only-d"> products</span></Link></div>
      <div className="best-grid only-d">{item(first, true)}{rest.map(p => item(p))}</div>
      <div className="grid only-m">{bestSellers.map(id => <ProductCard key={id} id={id} />)}</div>
    </section>
  )
}

const Inside = () => (
  <section className="band-ink"><div className="section wrap">
    <div className="sec-head"><h2>What’s inside, <br />and how much</h2><p>Four ingredients do most of the work. Here is what each one does, and where to find it.</p></div>
    <ul className="inside">{ingredients.slice(0, 4).map(i => (
      <li key={i.name}><img src={i.img} width={155} height={104} alt="" loading="lazy" /><strong>{i.pct}</strong><div><h3>{i.name}</h3><small>{i.aka}</small></div><p>{i.does}</p><div className="found"><small>Found in</small><Link to={`/product/${i.product}`} className="link">{get(i.product).name}</Link></div></li>
    ))}</ul>
    <Link to="/ingredients" className="btn btn-white btn-mfull">See all ingredients</Link>
  </div></section>
)

export function Home() {
  useTitle('Dermelle | Skincare that works for your skin')
  return <><Hero /><div className="lift"><Concerns /><Colours /><Best /><Story /><Science /><Inside /><Reviews title={<>Reviews from <br />skin like yours</>} score={4.8} total="1,640" /></div></>
}
