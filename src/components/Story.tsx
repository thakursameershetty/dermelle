import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { products } from '../data/products'
import { calm, gsap } from '../lib/motion'

gsap.registerPlugin(ScrollTrigger)

const words = 'Dry, sensitive skin is always being sold something new. We made Dermelle for people who have had enough of that. Eight products, four steps, and every ingredient written where you can see it.'.split(' ')
// Phones show the first two sentences. The last one is covered by the points below it.
const short = words.indexOf('Eight')
// Water is not listed in each formula, so it adds one.
const longest = Math.max(...products.map(p => p.formula.length + 1))

export function Story() {
  const line = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = line.current
    if (calm() || !el) return
    const spans = [...el.children] as HTMLElement[]
    // Each word fades from pale to full as the reading point passes it.
    const light = (progress: number) => {
      const at = progress * (spans.length + 5)
      spans.forEach((s, i) => { s.style.opacity = String(gsap.utils.clamp(0.22, 1, 0.22 + ((at - i) / 5) * 0.78)) })
    }
    const t = ScrollTrigger.create({ trigger: el, start: 'top 82%', end: 'bottom 45%', onUpdate: self => light(self.progress), onRefresh: self => light(self.progress) })
    return () => { t.kill(); spans.forEach(s => { s.style.opacity = '' }) }
  }, [])
  return (
    <section className="section wrap no-top" aria-labelledby="story-title">
      <div className="belief">
        <h2 id="story-title">Why we made Dermelle</h2>
        <p ref={line}>{words.map((w, i) => <span key={i} className={i < short ? undefined : 'only-d'}>{w} </span>)}</p>
      </div>
      <div className="story-row">
        <img src="/img/story-m.webp" width={1100} height={1099} alt="Four Dermelle products on pale stone in soft daylight" loading="lazy" />
        <div>
          <ul className="points">
            <li><h3>You only need one from each step</h3><p>Cleanse, treat, moisturise, protect. There are only two choices in each, so you’re never comparing twenty bottles.</p></li>
            <li><h3>Short formulas, no fragrance</h3><p>Nothing we make has more than {longest} ingredients. None of them are there for the smell.</p></li>
            <li><h3>If it’s in the bottle, it’s on the label</h3><p>We print every percentage, even the preservative. If there’s only 0.1% of something, we say so.</p></li>
          </ul>
          <Link to="/ingredients" className="btn btn-solid btn-mfull">See every ingredient</Link>
        </div>
      </div>
    </section>
  )
}
