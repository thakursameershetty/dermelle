import { Link, useLocation } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import { SnowyLogo } from './Snow'

const groups: [string, [string, string][]][] = [
  ['Shop', [['Cleansers', '/shop?step=cleanse'], ['Serums', '/shop?step=treat'], ['Moisturisers', '/shop?step=moisturise'], ['Sunscreens', '/shop?step=protect']]],
  ['By concern', [['Dryness', '/shop?concern=dryness'], ['Sensitivity', '/shop?concern=sensitivity'], ['Redness', '/shop?concern=redness'], ['Flaking', '/shop?concern=flaking'], ['Weak barrier', '/shop?concern=barrier']]],
  ['About', [['Our label promise', '/ingredients'], ['Ingredients', '/ingredients#glossary'], ['Routine builder', '/routines']]],
  ['Help', [['Delivery', '/help#delivery'], ['Returns', '/help#returns'], ['Track your order', '/help#track'], ['Contact us', '/help#contact']]],
]
const List = ({ items }: { items: [string, string][] }) => <ul>{items.map(([t, to]) => <li key={t}><Link to={to}>{t}</Link></li>)}</ul>

export function Footer() {
  const { pathname } = useLocation()
  return (
    <footer className="footer">
      <div className="wrap">
        {pathname !== '/skin-check' && <div className="foot-check"><h2>Still not sure what your skin needs?</h2><Link to="/skin-check" className="btn btn-white">Take the skin check</Link></div>}
        <ul className="foot-perks">
          <li><b>Free delivery over ₹1,500</b><span>Arrives in 3 to 5 days</span></li>
          <li><b>30-day returns</b><span>Even if you have opened it</span></li>
          <li><b>UPI, cards and cash on delivery</b><span>Pay the way you prefer</span></li>
        </ul>
        <nav className="foot-links only-d" aria-label="Footer">{groups.map(([t, items]) => <div key={t}><h3>{t}</h3><List items={items} /></div>)}</nav>
        <nav className="foot-acc only-m" aria-label="Footer">{groups.map(([t, items]) => <details key={t} name="foot"><summary>{t}<Plus size={18} className="plus" aria-hidden /><Minus size={18} className="minus" aria-hidden /></summary><List items={items} /></details>)}</nav>
        <SnowyLogo />
        <p className="foot-legal"><span>© 2026 Dermelle</span><span>A design concept. Products, prices and reviews are samples.</span></p>
      </div>
    </footer>
  )
}
