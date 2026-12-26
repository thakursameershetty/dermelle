import { AddButton } from '../components/AddButton'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Check, Heart, SlidersHorizontal, X } from 'lucide-react'
import { concerns, get, inr, priceOf, stepIds, steps, type ConcernId, type Product } from '../data/products'
import { Sheet, CloseButton, cx, useTitle } from '../components/ui'
import { ProductCard, RoutineTile } from '../components/ProductCard'
import { flip } from '../components/Pick'
import { SortMenu } from '../components/SortMenu'
import { Roll } from '../components/Roll'
import { ROUTINE_SAVING, useStore } from '../store'
import { sale } from '../data/sale'
import { Snow } from '../components/Snow'
import { searchProducts } from '../components/Trays'

type Key = 'concern' | 'skin' | 'ingredient' | 'price'
const keys: Key[] = ['concern', 'skin', 'ingredient', 'price']
const groups: { key: Key; name: string; options: { id: string; label: string; test: (p: Product) => boolean }[] }[] = [
  { key: 'concern', name: 'Skin concern', options: concerns.map(c => ({ id: c.id, label: c.name, test: p => p.concerns.includes(c.id as ConcernId) })) },
  { key: 'skin', name: 'Skin type', options: (['Dry', 'Sensitive'] as const).map(s => ({ id: s.toLowerCase(), label: s, test: p => p.skin.includes(s) })) },
  { key: 'ingredient', name: 'Key ingredient', options: ['Panthenol', 'Squalane', 'Ceramides', 'Niacinamide', 'Zinc oxide'].map(i => ({ id: i.toLowerCase().replace(' ', '-'), label: i, test: p => p.actives.some(a => a.name.startsWith(i)) })) },
  { key: 'price', name: 'Price', options: [
    { id: 'low', label: 'Under ₹2,000', test: p => priceOf(p) < 2000 },
    { id: 'mid', label: '₹2,000 to ₹2,500', test: p => priceOf(p) >= 2000 && priceOf(p) <= 2500 },
    { id: 'high', label: 'Over ₹2,500', test: p => priceOf(p) > 2500 }] },
]
const sorts: Record<string, [string, (a: Product, b: Product) => number]> = {
  routine: ['Routine order', () => 0],
  rated: ['Top rated', (a, b) => b.rating - a.rating || b.reviews - a.reviews],
  low: ['Price, low to high', (a, b) => priceOf(a) - priceOf(b)],
  high: ['Price, high to low', (a, b) => priceOf(b) - priceOf(a)],
}

/** The top of the sale page: the winter window, falling snow and a drift along the bottom. */
const SaleBanner = ({ name, percent, until }: { name: string; percent: string; until: string }) => (
  <header className="sale-banner snowy">
    <picture><source media="(max-width: 640px)" srcSet="/img/hero-winter-m.webp" width={1150} height={1334} /><img src="/img/hero-winter.webp" width={2688} height={1512} alt="" fetchPriority="high" /></picture>
    <Snow n={34} size={10} />
    <div><h1>{name}</h1><p>{percent} off everything, until {until}.</p><p>Buy all four steps and save {inr(ROUTINE_SAVING)} more.</p></div>
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden><path fill="#fff" d="M0 34C90 14 190 10 300 26S480 50 590 36 770 8 890 18s200 26 310 6V61H0Z" /></svg>
  </header>
)

export const SalePage = () => (sale ? <Collection onSale /> : <Navigate to="/shop" replace />)

export function Collection({ onSale = false }: { onSale?: boolean }) {
  const [params, setParams] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const { wishlist, wishMany, open } = useStore()
  const [picking, setPicking] = useState(false)
  const [chosen, setChosen] = useState<string[]>([])
  const stop = () => { setPicking(false); setChosen([]) }
  const n = chosen.length, allSaved = n > 0 && chosen.every(id => wishlist.includes(id))
  const step = stepIds.find(s => s === params.get('step')) ?? null
  const q = params.get('q') ?? ''
  const sort = sorts[params.get('sort') ?? ''] ? params.get('sort')! : 'routine'
  const picked = useMemo(() => Object.fromEntries(keys.map(k => [k, (params.get(k) ?? '').split(',').filter(Boolean)])) as Record<Key, string[]>, [params])
  const nPicked = keys.reduce((n, k) => n + picked[k].length, 0)

  const patch = (next: Record<string, string | null>) => setParams(prev => {
    const p = new URLSearchParams(prev)
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v); else p.delete(k)
    return p
  }, { replace: true, preventScrollReset: true })
  const toggle = (k: Key, id: string) => patch({ [k]: (picked[k].includes(id) ? picked[k].filter(x => x !== id) : [...picked[k], id]).join(',') || null })
  const clear = () => patch({ concern: null, skin: null, ingredient: null, price: null, q: null })

  const tabs = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const t = tabs.current, on = t?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (t && on) t.scrollTo({ left: on.offsetLeft - (t.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' })
  }, [step])

  const pool = useMemo(() => searchProducts(q).filter(p => !step || p.step === step), [q, step])
  const passes = (p: Product, skip?: Key) => groups.every(g => g.key === skip || !picked[g.key].length || g.options.some(o => picked[g.key].includes(o.id) && o.test(p)))
  const list = pool.filter(p => passes(p)).sort(sorts[sort][1])
  // The routine card stays while people browse everything or look at one concern, and matches that concern.
  const showRoutine = !step && !q && sort === 'routine' && nPicked === picked.concern.length && nPicked < 2
  const title = q ? `Results for “${q}”` : step ? steps[step].plural : onSale && sale ? sale.name : 'All skincare'
  useTitle(`${title} | Dermelle`)

  const Filters = () => <>{groups.map(g => (
    <fieldset key={g.key}><legend>{g.name}</legend>
      {g.options.map(o => { const n = pool.filter(p => passes(p, g.key) && o.test(p)).length; const on = picked[g.key].includes(o.id)
        return <label key={o.id} className={cx('check', !n && !on && 'none')}><input type="checkbox" checked={on} disabled={!n && !on} onChange={() => toggle(g.key, o.id)} /><span>{o.label}</span><small>{n}</small></label> })}
    </fieldset>
  ))}</>

  return (
    <div className="page wrap">
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / {onSale && sale ? sale.name : step ? <><Link to="/shop">Shop all</Link> / {steps[step].plural}</> : 'Shop all'}</nav>
      {onSale && sale ? <SaleBanner {...sale} /> : <div className="page-head"><h1>{title}</h1><p>Eight products in four colour-coded steps. <br />Choose a step, or just the one product you need.</p></div>}
      <div className="tabs" role="group" aria-label="Category" ref={tabs}>
        <button type="button" aria-pressed={!step} onClick={() => patch({ step: null })}><b>All products</b><small>8 products</small></button>
        {stepIds.map(s => <button key={s} type="button" className={`t-${s}`} aria-pressed={step === s} onClick={() => patch({ step: s })}><i className={`b-${s}`} /><b>{steps[s].plural}</b><small>Step {steps[s].n}, 2 products</small></button>)}
      </div>
      <div className="shop">
        <aside className="filters only-d" aria-label="Filters" data-lenis-prevent><div className="row"><h2>Filter</h2>{nPicked > 0 && <button type="button" className="link" onClick={clear}>Clear all</button>}</div><Filters /></aside>
        <section aria-label="Products">
          <div className="shop-bar">
            <p role="status">{list.length} product{list.length === 1 ? '' : 's'}</p>
            <button type="button" className="btn btn-line btn-m only-m" onClick={() => setSheet(true)}><SlidersHorizontal size={16} />Filter{nPicked > 0 && ` (${nPicked})`}</button>
            <button type="button" className="btn btn-line btn-m select-btn" aria-pressed={picking} onClick={() => (picking ? stop() : setPicking(true))}>{picking ? <X size={16} /> : <Check size={17} strokeWidth={2} />}{picking ? 'Cancel' : 'Select'}</button>
            <SortMenu value={sort} options={Object.entries(sorts).map(([k, [n]]) => [k, n])} onChange={k => patch({ sort: k === 'routine' ? null : k })} />
          </div>
          {(nPicked > 0 || q) && <div className="chosen">
            {q && <button type="button" onClick={() => patch({ q: null })}>“{q}”<X size={14} aria-label="Remove search" /></button>}
            {groups.flatMap(g => g.options.filter(o => picked[g.key].includes(o.id)).map(o => <button key={g.key + o.id} type="button" onClick={() => toggle(g.key, o.id)}>{o.label}<X size={14} aria-label="Remove filter" /></button>))}
          </div>}
          {list.length ? (
            <div className="grid">{list.map((p, i) => <div key={p.id} className="swap" style={{ order: i < 2 ? 0 : 2 }}><ProductCard id={p.id} eager={i < 3} pick={picking ? { on: chosen.includes(p.id), toggle: () => setChosen(l => flip(l, p.id)) } : undefined} /></div>)}
              {showRoutine && <RoutineTile start={(picked.concern[0] ?? 'dryness') as ConcernId} />}</div>
          ) : <div className="none-found"><h2>No products match all of that</h2><p>Try removing a filter, or let us suggest where to start.</p><div className="row-start"><button type="button" className="btn btn-solid" onClick={clear}>Clear filters</button><Link to="/skin-check" className="btn btn-line">Take the skin check</Link></div></div>}
        </section>
      </div>
      <div className={cx('sticky pickbar', picking && 'on')} inert={!picking} role="group" aria-label="Selected products"><div className="wrap">
        <button type="button" className="icon-btn" aria-label="Cancel selection" onClick={stop}><X size={20} strokeWidth={1.6} /></button>
        <p role="status"><b>{n ? `${n} selected` : 'Tap the products you want'}</b>{n > 0 && <small>{inr(chosen.reduce((s, id) => s + priceOf(get(id)), 0))}</small>}</p>
        <button type="button" className="btn btn-line" disabled={!n} onClick={() => { wishMany(chosen, !allSaved); if (!allSaved) open('wishlist'); stop() }}><Heart size={18} strokeWidth={1.6} fill={allSaved ? 'currentColor' : 'none'} /><span className="only-d">{allSaved ? 'Remove from wishlist' : 'Save to wishlist'}</span><span className="only-m">{allSaved ? 'Unsave' : 'Save'}</span></button>
        <AddButton className="btn-solid" disabled={!n} items={chosen.map(id => ({ id }))} onAdded={stop}><span>Add<span className="only-d">{n > 0 && ` ${n}`} to cart{n > 0 && ', '}{n > 0 && <Roll value={chosen.reduce((s, id) => s + priceOf(get(id)), 0)} format={inr} />}</span><span className="only-m"> to cart</span></span></AddButton>
      </div></div>
      <Sheet open={sheet} onClose={() => setSheet(false)} label="Filters" className="tray">
        <header className="tray-head"><h2>Filter</h2><CloseButton onClick={() => setSheet(false)} label="Close filters" /></header>
        <div className="tray-scroll filters"><Filters /></div>
        <footer className="tray-foot"><button type="button" className="btn btn-solid btn-full" onClick={() => setSheet(false)}>Show {list.length} product{list.length === 1 ? '' : 's'}</button>{nPicked > 0 && <button type="button" className="link center" onClick={clear}>Clear all</button>}</footer>
      </Sheet>
    </div>
  )
}
