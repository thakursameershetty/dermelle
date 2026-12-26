import { AddButton } from './AddButton'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Roll } from './Roll'
import { ROUTINE_SAVING } from '../store'
import { Price, SaleTag } from './Price'
import { concernName, concerns, fullPrice, get, inr, priceOf, steps, type ConcernId } from '../data/products'
import { Pick } from './Pick'
import { HeartButton, Rating, cx } from './ui'

const img = (id: string) => `/img/p-${get(id).img}`
export const thumb = (id: string) => `${img(id)}-s.webp`

export function ProductCard({ id, eager, pick }: { id: string; eager?: boolean; pick?: { on: boolean; toggle: () => void } }) {
  const p = get(id)
  const helps = p.concerns.map(c => concernName(c).toLowerCase()).join(', ')
  return (
    <article className={cx('card', `t-${p.step}`, pick?.on && 'is-picked')}>
      <div className="card-photo">
        <img src={thumb(id)} srcSet={`${thumb(id)} 640w, ${img(id)}.webp 1200w`} sizes="(max-width: 640px) 46vw, 300px" width={640} height={829} alt="" loading={eager ? 'eager' : 'lazy'} />
        <SaleTag />
        {pick ? <Pick name={p.name} on={pick.on} onToggle={pick.toggle} /> : <HeartButton id={id} />}
      </div>
      <div className="card-body" inert={!!pick}>
        <div className="card-top"><span>Step {steps[p.step].n}<span className="only-d">: {steps[p.step].name}</span></span><Rating value={p.rating} count={p.reviews} /></div>
        <h3><Link to={`/product/${id}`} className="card-link">{p.name}</Link></h3>
        <p className="card-for only-d">For {helps}</p>
        <p className="card-short only-m">{p.short}</p>
        <dl className="card-actives only-d">{p.card.map(([a, b]) => <div key={b}><dt>{b}</dt><dd>{a}</dd></div>)}</dl>
        <div className="card-buy">
          <Price p={p} />
          <AddButton className="btn-line btn-s" label={`Add ${p.name} to cart`} items={[{ id }]}>Add</AddButton>
        </div>
      </div>
    </article>
  )
}

/** Small horizontal row used in trays, search and menus. */
export function MiniRow({ id, action, onNavigate }: { id: string; action?: React.ReactNode; onNavigate?: () => void }) {
  const p = get(id)
  return (
    <div className={cx('mini', `t-${p.step}`)}>
      <img src={thumb(id)} width={50} height={56} alt="" />
      <div><Link to={`/product/${id}`} onClick={onNavigate}>{p.name}</Link><small>Step {steps[p.step].n}: {steps[p.step].name}, {inr(priceOf(p))}</small></div>
      {action}
    </div>
  )
}

/** A full routine for the visitor's main skin concern. `start` follows the shop's filter, and `include` keeps a given product in it. */
export function RoutineTile({ start = 'dryness', include, onPick, className }: { start?: ConcernId; include?: string; className?: string; onPick?: (id: ConcernId) => void }) {
  const [skin, setSkin] = useState(start)
  useEffect(() => setSkin(start), [start])
  const c = concerns.find(x => x.id === skin)!
  const items = c.routine.map(id => (include && get(include).step === get(id).step ? include : id))
  const full = items.reduce((n, i) => n + fullPrice(get(i)), 0), now = items.reduce((n, i) => n + priceOf(get(i)), 0) - ROUTINE_SAVING
  return (
    <article className={cx('routine-tile', className)}>
      <h3>Build your routine</h3>
      <fieldset><legend>My skin needs help with</legend>
        <div>{concerns.map(x => <button key={x.id} type="button" aria-pressed={x.id === skin} onClick={() => { setSkin(x.id); onPick?.(x.id) }}>{x.name}</button>)}</div>
      </fieldset>
      <ul key={skin} aria-live="polite">{items.map(i => <li key={i}><img src={thumb(i)} width={40} height={40} alt="" loading="lazy" /><i className={`b-${get(i).step}`} /><Link to={`/product/${i}`}>{get(i).name}</Link></li>)}</ul>
      <p className="tile-price"><strong><Roll value={now} format={inr} /></strong> <s>{inr(full)}</s></p>
      <AddButton className="btn-white" items={items.map(id => ({ id }))}>Add all four</AddButton>
      <Link to="/skin-check" className="link">Not sure? Take the skin check</Link>
    </article>
  )
}
