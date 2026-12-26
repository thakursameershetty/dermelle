import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import { get, ids } from '../data/products'
import { cx } from './ui'

const W = 640, BW = 116, BH = 38, GAP = 12, TOP = 112
const bricks = Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, c) => ({ x: c * (BW + GAP) - (r % 2 ? (BW + GAP) / 2 : 0) - 26, y: TOP + r * (BH + GAP), d: r * 0.06 + c * 0.03 }))).flat()
const drops = [96, 158, 236, 300, 352, 420, 486, 548]

const views = {
  dry: { tab: 'Dry skin', title: 'Water gets out', text: 'The fats between the cells are thin or missing. Water escapes through the gaps and irritants get in, so skin feels tight, rough or sore.' },
  held: { tab: 'Supported skin', title: 'Water stays in', text: 'Humectants like panthenol and glycerin hold water in place. Ceramides and cholesterol top up the fats between the cells, so skin stays comfortable for longer.' },
} as const
type View = keyof typeof views

const Wall = ({ view }: { view: View }) => (
  <svg viewBox={`0 0 ${W} 460`} className={cx('wall', view)} role="img" aria-label={view === 'dry' ? 'Dry skin: gaps between the skin cells let water escape' : 'Supported skin: the gaps are filled and water stays below'}>
    <defs>
      <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8faaba" stopOpacity=".55" /><stop offset="1" stopColor="#8faaba" /></linearGradient>
      <clipPath id="wall-clip"><rect width={W} height="460" rx="20" /></clipPath>
    </defs>
    <g clipPath="url(#wall-clip)">
      <rect width={W} height="460" fill="#eef2f4" />
      <rect y={TOP + 5 * (BH + GAP) - 6} width={W} height="140" fill="url(#deep)" />
      <rect className="fats" y={TOP - 8} width={W} height={5 * (BH + GAP) + 4} fill="#ddb29f" />
      {/* Behind the cells, so the water only shows in the gaps. */}
      {drops.map((x, i) => <path key={x} className="drop" d="M0-9C5-2 7 1 7 5A7 7 0 0 1-7 5C-7 1-5-2 0-9Z" style={{ '--x': `${x}px`, '--t': `${3.4 + (i % 3) * 0.7}s`, '--w': `${-i * 0.83}s` } as React.CSSProperties} />)}
      {bricks.map((b, i) => <rect key={i} className="cell" x={b.x} y={b.y} width={BW} height={BH} rx="11" style={{ transitionDelay: `${b.d}s` }} />)}
    </g>
  </svg>
)

const Signs = () => <><Plus size={18} className="plus" aria-hidden /><Minus size={18} className="minus" aria-hidden /></>
const papers = <><a className="link" href="https://pubmed.ncbi.nlm.nih.gov/18489300/" target="_blank" rel="noreferrer">Lambers and others, 2006, on skin pH</a> and <a className="link" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7592940/" target="_blank" rel="noreferrer">Schmitt and Neubert, 2020, on the fats in the skin barrier</a></>

export function Science() {
  const [view, setView] = useState<View>('dry')
  const serum = get(ids.serum), cream = get(ids.cream), cleanser = get(ids.cleanser)
  const methods = [
    { big: '3 + 1', title: 'We copy what skin already has', text: 'Healthy skin holds both ceramides and cholesterol, so our cream has three ceramides plus cholesterol.', p: cream },
    { big: 'pH 5.5', title: 'We stay near your skin’s own pH', text: 'Healthy skin is slightly acidic, often around pH 5. Many soaps are not, which is why they leave skin tight.', p: cleanser },
    { big: '5%', title: 'We use enough, and print it', text: 'Panthenol is second only to water in our serum. You can check that against any other bottle.', p: serum },
  ]
  return (
    <section className="band-soft" aria-labelledby="science-title"><div className="section wrap">
      <div className="sec-head"><h2 id="science-title">The science, <br />in plain words</h2><p>Skin is built like a brick wall. Cells are the bricks, and fats such as ceramides are the mortar.</p></div>
      <div className="science">
        <Wall view={view} />
        <div className="science-side">
          <div className="switch" role="group" aria-label="Show">
            <i className={view} aria-hidden />
            {(Object.keys(views) as View[]).map(v => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{views[v].tab}</button>)}
          </div>
          <div aria-live="polite"><div key={view} className="science-text"><h3>{views[view].title}</h3><p>{views[view].text}</p></div></div>
          <ul className="keys"><li><i className="k-cell" />Skin cells</li><li><i className="k-fat" />Fats between them</li><li><i className="k-water" />Water</li></ul>
        </div>
      </div>
      <ul className="methods only-d">{methods.map(m => (
        <li key={m.big}><strong>{m.big}</strong><h3>{m.title}</h3><p>{m.text}</p><Link className="link" to={`/product/${m.p.id}`}>{m.p.name}</Link></li>
      ))}</ul>
      <p className="sources only-d">The research behind this: {papers}.</p>
      <div className="methods-m only-m">
        {methods.map(m => (
          <details key={m.big} name="methods"><summary><strong>{m.big}</strong><span>{m.title}</span><Signs /></summary><p>{m.text}<Link className="link" to={`/product/${m.p.id}`}>{m.p.name}</Link></p></details>
        ))}
        <details name="methods"><summary><span>The research behind this</span><Signs /></summary><p>{papers}.</p></details>
      </div>
    </div></section>
  )
}
