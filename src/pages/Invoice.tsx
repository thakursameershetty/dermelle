import { Link, useParams } from 'react-router-dom'
import { fullPrice, get, inr } from '../data/products'
import { day, paidWith, sampleAddress, sampleOrders, track } from '../data/orders'
import { sumUp, useStore } from '../store'
import { useTitle } from '../components/ui'

export function Invoice() {
  const { no } = useParams()
  const { orders, name } = useStore()
  const o = [...orders, ...sampleOrders].find(x => x.no === no)
  useTitle(o ? `Invoice ${o.no} | Dermelle` : 'Invoice not found | Dermelle')
  if (!o) return <div className="page wrap narrow"><div className="page-head"><h1>We can’t find that invoice</h1></div><p>It may have been placed in another browser.</p><Link to="/account#orders" className="btn btn-solid">See your orders</Link></div>
  const sums = sumUp(o.lines, o.off ?? 0), t = track(o)
  return (
    <div className="page wrap invoice">
      <div className="row invoice-bar"><Link to="/account#orders" className="link">Back to orders</Link><button type="button" className="btn btn-solid btn-m" onClick={() => print()}>Print or save PDF</button></div>
      <article>
        <header className="row"><div><h1>Invoice</h1><p>Order {o.no}</p></div><p className="invoice-brand">Dermelle<small>{day(o.date)}</small></p></header>
        <dl className="facts">
          <div><dt>{t.delivered ? 'Delivered to' : 'Delivering to'}</dt><dd>{name || 'Sample customer'}<small>{sampleAddress.join(', ')}</small></dd></div>
          <div><dt>Payment</dt><dd>{paidWith(o, t.delivered)}</dd></div>
          <div><dt>Status</dt><dd>{t.status}</dd></div>
        </dl>
        <table>
          <thead><tr><th scope="col">Product</th><th scope="col">Qty</th><th scope="col">Price</th><th scope="col">Amount</th></tr></thead>
          <tbody>{o.lines.map(l => { const p = get(l.id), each = fullPrice(p, l.size); return <tr key={l.id + l.size}><td>{p.name}<small>{p.sizes[l.size].label}</small></td><td>{l.qty}</td><td>{inr(each)}</td><td>{inr(each * l.qty)}</td></tr> })}</tbody>
        </table>
        <div className="sums">
          <p className="row"><span>Products</span><span>{inr(sums.subtotal)}</span></p>
          {sums.saleSaving > 0 && <p className="row"><span>Sale, {Math.round((o.off ?? 0) * 100)}% off</span><span>−{inr(sums.saleSaving)}</span></p>}
          {sums.saving > 0 && <p className="row"><span>Four-step routine saving</span><span>−{inr(sums.saving)}</span></p>}
          <p className="row"><span>Delivery</span><span>{sums.delivery ? inr(sums.delivery) : 'Free'}</span></p>
          <p className="row total"><span>Total, taxes included</span><strong>{inr(o.total)}</strong></p>
        </div>
        <p className="note">Sample invoice from a design concept. No payment was taken, and this isn’t a tax document.</p>
      </article>
    </div>
  )
}
