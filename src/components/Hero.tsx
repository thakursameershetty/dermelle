import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Pause, Play, Star } from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { sale } from '../data/sale'
import { Was } from './Price'
import { SnowTop } from './Snow'
import { fullPrice, get, ids, inr, priceOf } from '../data/products'
import { useStore } from '../store'
import { calm, gsap, toTop } from '../lib/motion'
import { thumb } from './ProductCard'
import { cx } from './ui'

gsap.registerPlugin(ScrollTrigger)

const SECONDS = 5

export function Hero() {
  const { panel } = useStore()
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(calm)
  const [held, setHeld] = useState(false)
  const [away, setAway] = useState(false)
  const root = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const serum = get(ids.serum)

  const slides: { name: string; img: string; w: number; h: number; mw: number; mh: number; alt: string; title: ReactNode; text: string; actions: ReactNode; note: ReactNode; card?: ReactNode }[] = [
    {
      name: 'Skincare that works for your skin', img: 'hero', w: 1672, h: 941, mw: 665, mh: 1011, alt: 'A woman in warm sunlight holding the Hydro-Calm Barrier Serum beside her cheek',
      title: <>Skincare that <br />works for your skin</>, text: 'Gentle, science-led care for dry and sensitive skin. Every ingredient listed. Every percentage shown.',
      actions: <><Link to="/skin-check" className="btn btn-white">Find your routine</Link><Link to="/shop" className="btn btn-ghost">Shop all</Link></>,
      note: <><Star size={14} fill="currentColor" strokeWidth={0} aria-hidden />4.8 from 1,640 buyers<i aria-hidden />Free delivery over ₹1,500</>,
      card: <Link to={`/product/${serum.id}`} className="hero-card only-d">
        <img src={thumb(serum.id)} width={86} height={86} alt="" />
        <span><small>Step 2: Treat <i /> 30 ml</small><b>{serum.name}</b><small>{serum.short}</small><strong>{inr(priceOf(serum))}<Was>{fullPrice(serum)}</Was></strong></span><ArrowRight size={14} />
      </Link>,
    },
    {
      name: 'One routine, four simple steps', img: 'hero-set', w: 2688, h: 1512, mw: 1150, mh: 1519, alt: 'A smiling woman leaning on a table behind the cleanser, serum, cream and sunscreen',
      title: <>One routine. <br />Four simple steps.</>, text: 'Cleanse, treat, moisturise, protect. Pick one product from each step, or start with just one.',
      actions: <><Link to="/routines" className="btn btn-white">Build your routine</Link><Link to="/shop" className="btn btn-ghost">Shop all</Link></>,
      note: <>Every ingredient listed<i aria-hidden />30-day returns</>,
    },
    sale ? {
      name: sale.name, img: 'hero-winter', w: 2688, h: 1512, mw: 1150, mh: 1334, alt: 'The cleanser, serum, cream and sunscreen on a stone sill by a frosted window, with snow outside',
      title: <>Dry air. <br />Softer prices.</>, text: `${sale.percent} off everything in our winter sale, until ${sale.until}.`,
      actions: <><Link to="/sale" className="btn btn-white snowy"><SnowTop />Shop the sale</Link><Link to="/routines" className="btn btn-ghost">See routines</Link></>,
      note: <>Prices already reduced<i aria-hidden />Free delivery over ₹1,500</>,
    } : {
      name: 'Take the skin check', img: 'hero-check', w: 2510, h: 1512, mw: 1150, mh: 1612, alt: 'A woman resting her chin on her hand behind the cleanser, serum and cream',
      title: <>Not sure <br />where to start?</>, text: 'Answer three quick questions and we’ll match a simple routine to your skin.',
      actions: <><Link to="/skin-check" className="btn btn-white">Take the skin check</Link><Link to="/ingredients" className="btn btn-ghost">See ingredients</Link></>,
      note: <>Takes about a minute<i aria-hidden />No sign-up</>,
    },
  ]
  const n = slides.length
  const go = useCallback((i: number) => setAt((i + n) % n), [n])
  const still = paused || held || away || panel !== null

  // The photo drifts and the words lift away while the next section slides over the top.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const seen = ScrollTrigger.create({ trigger: el, start: 'top top', end: () => `+=${el.offsetHeight * 0.6}`, onLeave: () => setAway(true), onEnterBack: () => setAway(false) })
    if (calm()) return () => seen.kill()
    const ctx = gsap.context(() => {
      const scrub = { trigger: document.documentElement, start: 0, end: () => el.offsetHeight, scrub: true, invalidateOnRefresh: true }
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrub })
        .to('.hero-photos', { scale: 1.14, yPercent: -6, duration: 1 }, 0)
        .to('.hero-words', { y: () => el.offsetHeight * -0.24, duration: 1 }, 0)
        .to('.hero-words, .hero-dots', { autoAlpha: 0, duration: 0.45 }, 0.2)
    }, el.parentElement!)
    return () => { ctx.revert(); seen.kill() }
  }, [])

  return (
    <section
      ref={root} className="hero" aria-roledescription="carousel" aria-label="Highlights"
      onFocus={e => { if ((e.target as Element).matches(':focus-visible')) { setHeld(true); if (scrollY > 40) toTop() } }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false) }}
      onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
      onTouchEnd={e => {
        const s = touch.current, t = e.changedTouches[0]
        touch.current = null
        if (s && Math.abs(t.clientX - s.x) > 45 && Math.abs(t.clientX - s.x) > Math.abs(t.clientY - s.y) * 1.5) go(at + (t.clientX < s.x ? 1 : -1))
      }}
    >
      <div className="hero-photos">
        {slides.map((s, i) => (
          <picture key={s.img} className={cx('hero-photo', `is-${s.img}`, i === at && 'on')} aria-hidden={i !== at}>
            <source media="(max-width: 640px)" srcSet={`/img/${s.img}-m.webp`} width={s.mw} height={s.mh} />
            <img src={`/img/${s.img}.webp`} width={s.w} height={s.h} alt={s.alt} fetchPriority={i ? 'low' : 'high'} />
          </picture>
        ))}
      </div>
      <div className="hero-words">
        {slides.map((s, i) => {
          const Title = i ? 'h2' : 'h1'
          return (
            <div key={s.img} className={cx('hero-slide', i === at && 'on')} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} inert={i !== at}>
              <div className="hero-text wrap"><Title>{s.title}</Title><p>{s.text}</p><div className="hero-cta">{s.actions}</div><p className="trust">{s.note}</p></div>
              {s.card}
            </div>
          )
        })}
      </div>
      <div className="hero-dots" style={{ '--secs': `${SECONDS}s` } as CSSProperties}>
        {slides.map((s, i) => (
          <button key={s.img} type="button" aria-label={`Show slide ${i + 1}: ${s.name}`} aria-current={i === at} onClick={() => go(i)}>
            <span>{i === at && !calm() && <i key={at} style={paused ? { animation: 'none' } : { animationPlayState: still ? 'paused' : 'running' }} onAnimationEnd={() => go(at + 1)} />}</span>
          </button>
        ))}
        {!calm() && <button type="button" className="hero-pause" aria-label={paused ? 'Play slides' : 'Pause slides'} onClick={() => setPaused(p => !p)}>{paused ? <Play size={15} fill="currentColor" strokeWidth={0} /> : <Pause size={15} fill="currentColor" strokeWidth={0} />}</button>}
      </div>
    </section>
  )
}
