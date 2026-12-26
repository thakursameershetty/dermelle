import { ROUTINE_SAVING } from '../store'
import { inr } from './products'
import { sale } from './sale'

/** The line at the very top of every page. Change it here, or set it to null to remove it. */
export const offer: { text: string; more?: string; cta: string; to: string } | null = sale ? {
  text: `${sale.name}: ${sale.percent} off everything`, more: `Until ${sale.until}.`, cta: 'Shop the sale', to: '/sale',
} : {
  text: `Buy all four steps, save ${inr(ROUTINE_SAVING)}`, more: 'It comes off in your cart.', cta: 'Build your routine', to: '/routines',
}
