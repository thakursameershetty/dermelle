import { AddButton } from '../components/AddButton'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { concerns, get, ids, inr, priceOf, type ConcernId } from '../data/products'
import { ROUTINE_SAVING } from '../store'
import { useTitle } from '../components/ui'
import { ProductCard } from '../components/ProductCard'

const questions: { q: string; a: [string, string][] }[] = [
  { q: 'What bothers you most right now?', a: concerns.map(c => [c.id, c.name]) },
  { q: 'How does your skin feel an hour after washing?', a: [['tight', 'Tight or dry'], ['stings', 'Warm or stinging'], ['fine', 'Mostly fine']] },
  { q: 'How much do you want to do each day?', a: [['one', 'Just one product'], ['two', 'Two quick steps'], ['four', 'A full routine']] },
]
// The single most useful product for each concern.
const hero: Record<ConcernId, string> = { dryness: ids.cream, sensitivity: ids.cica, redness: ids.cica, flaking: ids.cream, barrier: ids.serum }

export function SkinCheck() {
  useTitle('Skin check | Dermelle')
  const [answers, setAnswers] = useState<string[]>([])
  const title = useRef<HTMLHeadingElement>(null)
  const at = answers.length
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } title.current?.focus({ preventScroll: true }); scrollTo({ top: 0 }) }, [at])
  if (at < questions.length) {
    const { q, a } = questions[at]
    return (
      <div className="page wrap quiz">
        <div className="quiz-top">{at > 0 ? <button type="button" className="link-btn" onClick={() => setAnswers(x => x.slice(0, -1))}><ArrowLeft size={18} />Back</button> : <span />}<span>Question {at + 1} of {questions.length}</span></div>
        <span className="quiz-bar" aria-hidden><i style={{ transform: `scaleX(${(at + 1) / questions.length})` }} /></span>
        <div key={at} className="quiz-body"><h1 ref={title} tabIndex={-1}>{q}</h1>
          <div className={at === 0 ? 'quiz-pics' : 'quiz-list'}>{a.map(([id, label]) => { const c = at === 0 ? concerns.find(x => x.id === id) : null
            return <button key={id} type="button" onClick={() => setAnswers(x => [...x, id])}>{c && <img src={c.img} width={200} height={200} alt="" />}<b>{label}</b>{c && <small>{c.feels}</small>}</button> })}</div></div>
      </div>
    )
  }
  const c = concerns.find(x => x.id === answers[0])!
  // Skin that stings after washing gets the no-rinse cleanser.
  const routine = c.routine.map((id, i) => (i === 0 && answers[1] === 'stings' ? ids.micellar : id))
  const main = hero[c.id]
  const picks = answers[2] === 'one' ? [main] : answers[2] === 'two' ? [routine[0], main] : routine
  const sum = picks.reduce((n, id) => n + priceOf(get(id)), 0) - (picks.length === 4 ? ROUTINE_SAVING : 0)
  return (
    <div className="page wrap quiz result">
      <div className="page-head"><div><p className="muted">Your result: {c.name.toLowerCase()}</p><h1 ref={title} tabIndex={-1}>{picks.length === 1 ? 'Start with this one' : picks.length === 2 ? 'Your two quick steps' : 'Your four-step routine'}</h1></div><p>{c.feels}. {picks.length < 4 ? 'You can add the other steps whenever you’re ready.' : 'Use them in this order. The colour bands on each pack will remind you.'}</p></div>
      <div className={`cards n${picks.length}`}>{picks.map(id => <ProductCard key={id} id={id} eager />)}</div>
      <div className="row-start"><AddButton className="btn-solid" items={picks.map(id => ({ id }))}>Add {picks.length === 1 ? 'it' : picks.length === 2 ? 'both' : 'all four'} to cart, {inr(sum)}</AddButton><Link to={`/shop?concern=${c.id}`} className="btn btn-line">See everything for {c.name.toLowerCase()}</Link><button type="button" className="link" onClick={() => setAnswers([])}>Start again</button></div>
      <p className="muted small">This is a shopping guide, not medical advice. If your skin is painful, cracked or infected, please see a dermatologist.</p>
    </div>
  )
}
