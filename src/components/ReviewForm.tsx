import { useEffect, useRef, useState } from 'react'
import { Star } from 'lucide-react'
import { get } from '../data/products'
import { reviewTags, type ReviewTag } from '../data/content'
import { useStore } from '../store'
import { glideTo } from '../lib/motion'
import { CloseButton, Sheet, cx } from './ui'
import { thumb } from './ProductCard'

const words = ['', 'Not for me', 'Could be better', 'It’s okay', 'I like it', 'I love it']

export function ReviewForm({ product, open, onClose }: { product: string; open: boolean; onClose: () => void }) {
  return <Sheet open={open} onClose={onClose} side="right" label="Write a review" className="tray"><Form key={product} product={product} onClose={onClose} /></Sheet>
}

function Form({ product, onClose }: { product: string; onClose: () => void }) {
  const { myReviews, saveReview, name } = useStore()
  const old = myReviews.find(r => r.product === product)
  const [stars, setStars] = useState(old?.stars ?? 0)
  const [hover, setHover] = useState(0)
  const [skin, setSkin] = useState<ReviewTag | null>(old?.tags[0] ?? null)
  const [text, setText] = useState(old?.text ?? '')
  const [who, setWho] = useState(old?.who ?? name)
  const [tried, setTried] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const bad = { stars: !stars, text: text.trim().length < 10, who: !who.trim() }
  useEffect(() => { if (tried) form.current?.querySelector<HTMLElement>('[aria-invalid=true], .is-bad input')?.focus() }, [tried])
  const p = get(product), shown = hover || stars
  return (
    <form ref={form} className="review-form" noValidate onSubmit={e => {
      e.preventDefault(); setTried(false)
      if (bad.stars || bad.text || bad.who) { setTimeout(() => setTried(true)); return }
      saveReview({ product, stars, text: text.trim(), who: who.trim(), tags: skin ? [skin] : [] }); onClose()
      // Once the tray has slid away, show them their review.
      setTimeout(() => glideTo(document.getElementById('reviews')), 1000)
    }}>
      <header className="tray-head"><h2>{old ? 'Edit your review' : 'Write a review'}</h2><CloseButton onClick={onClose} label="Close" /></header>
      <div className="tray-scroll">
        <div className={cx('mini', `t-${p.step}`)}><img src={thumb(product)} width={50} height={56} alt="" /><div><b>{p.name}</b><small>{p.short}</small></div></div>
        <fieldset className={cx('rate', tried && bad.stars && 'is-bad')}><legend>How would you rate it?</legend>
          <div onPointerLeave={() => setHover(0)}>{[1, 2, 3, 4, 5].map(n => (
            <label key={n} onPointerEnter={e => e.pointerType === 'mouse' && setHover(n)} className={cx(n <= shown && 'on')}><input type="radio" name="stars" value={n} checked={stars === n} onChange={() => setStars(n)} aria-label={`${n} star${n > 1 ? 's' : ''}, ${words[n]}`} /><Star size={34} strokeWidth={1.4} aria-hidden /></label>
          ))}<span aria-hidden>{words[shown]}</span></div>
          {tried && bad.stars && <p className="oops">Choose a number of stars.</p>}
        </fieldset>
        <label className="field"><span>What was it like to use?</span>
          <textarea rows={5} maxLength={400} value={text} onChange={e => setText(e.target.value)} aria-invalid={tried && bad.text} placeholder="How it felt, what changed, who you’d recommend it to" />
          <small className={cx(tried && bad.text && 'oops')}>{tried && bad.text ? 'Write at least a few words.' : `${text.length} of 400`}</small></label>
        <fieldset className="skin"><legend>Your skin <small>Optional</small></legend><div className="pills">{reviewTags.map(t => <button key={t} type="button" aria-pressed={skin === t} onClick={() => setSkin(s => (s === t ? null : t))}>{t}</button>)}</div></fieldset>
        <label className="field"><span>Your name</span><input value={who} maxLength={40} autoComplete="given-name" onChange={e => setWho(e.target.value)} aria-invalid={tried && bad.who} />{tried && bad.who && <small className="oops">Add a name to show with your review.</small>}</label>
      </div>
      <footer className="tray-foot"><button type="submit" className="btn btn-solid btn-full">{old ? 'Save changes' : 'Post review'}</button><p className="muted small center">Dermelle is a concept, so your review is saved in this browser only.</p></footer>
    </form>
  )
}
