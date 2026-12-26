import { fullPrice, inr, priceOf, type Product } from '../data/products'
import { sale } from '../data/sale'
import { Roll } from './Roll'
import { Snow } from './Snow'

/** The price before the sale, crossed out. Shows nothing when there is no sale. */
export const Was = ({ children, show = !!sale }: { children: number; show?: boolean }) => show ? <s className="was"><span className="sr">, was </span>{inr(children)}</s> : null
export const SaleTag = () => sale && <span className="sale-tag snowy"><Snow n={4} size={5.5} />{sale.percent} off</span>

export const Price = ({ p, size = p.defaultSize, qty = 1, roll }: { p: Product; size?: number; qty?: number; roll?: boolean }) => (
  <span className="price">{roll ? <Roll value={priceOf(p, size) * qty} format={inr} /> : inr(priceOf(p, size) * qty)}<Was>{fullPrice(p, size) * qty}</Was></span>
)
