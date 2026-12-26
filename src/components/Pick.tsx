import { Check } from 'lucide-react'

/** A checkbox that covers its whole card, so the card itself can be tapped to choose it. */
export const Pick = ({ name, on, onToggle }: { name: string; on: boolean; onToggle: () => void }) => (
  <label className="pick"><input type="checkbox" checked={on} onChange={onToggle} aria-label={`Select ${name}`} /><span aria-hidden><Check size={16} strokeWidth={2.4} /></span></label>
)
export const flip = (list: string[], id: string) => (list.includes(id) ? list.filter(i => i !== id) : [...list, id])
