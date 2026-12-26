import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { get } from '../data/products'
import { reviews as all, reviewTags, type ReviewTag } from '../data/content'
import { useStore } from '../store'
import { Rating, Stars, cx } from './ui'
import { ReviewForm } from './ReviewForm'
import { thumb } from './ProductCard'

const skinWords: Record<ReviewTag, string> = { Dry: 'dry skin', Sensitive: 'sensitive skin', Redness: 'redness', 'New to skincare': 'new to skincare' }

export function Reviews({ title, score, total, product }: { title: React.ReactNode; score: number; total: string; product?: string }) {
  const [tag, setTag] = useState<ReviewTag | null>(null)
  const { myReviews, deleteReview } = useStore()
  const { hash, key } = useLocation()
  const [writing, setWriting] = useState(false)
  // Links from past orders land here with the form already open.
  useEffect(() => { if (product && hash === '#write-review') { const t = setTimeout(() => setWriting(true), 350); return () => clearTimeout(t) } }, [product, hash, key])
  const mine = product ? myReviews.find(r => r.product === product) : undefined
  const base = product ? all.filter(r => r.product === product) : all
  const tags = reviewTags.filter(t => base.some(r => r.tags.includes(t)))
  const list = base.filter(r => !tag || r.tags.includes(tag)).slice(0, mine ? 2 : 3)
  return (
    <section className="section wrap" aria-label="Customer reviews">
      <div className="sec-head">
        <h2>{title}</h2>
        {tags.length > 1 && <div className="pills" role="group" aria-label="Filter reviews">
          {[null, ...tags].map(t => <button key={t ?? 'all'} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>{t ?? 'All'}</button>)}
        </div>}
      </div>
      <div className="reviews">
        <div className="score"><strong>{score.toFixed(1)}</strong><Rating value={score} count={0} stars /><span>Average from {total} verified buyers</span>{product ? <button type="button" className="btn btn-line btn-m" onClick={() => setWriting(true)}>{mine ? 'Edit your review' : 'Write a review'}</button> : <Link to="/account#orders" className="link">Review something you bought</Link>}</div>
        <div className={cx('review-list', `n${list.length + (mine ? 1 : 0)}`)} key={tag ?? 'all'}>
          {mine && <figure key="mine" className="mine"><div className="row"><Rating value={mine.stars} count={0} stars /><b>Your review</b></div><blockquote>“{mine.text}”</blockquote><figcaption>{[mine.who, mine.tags[0] && skinWords[mine.tags[0]]].filter(Boolean).join(', ')}</figcaption><div className="row-start"><button type="button" className="link" onClick={() => setWriting(true)}>Edit</button><button type="button" className="link muted" onClick={() => deleteReview(mine.product)}>Delete</button></div></figure>}
          {list.map(r => (
            <figure key={r.who}><Stars value={r.stars} /><span className="sr">{r.stars} out of 5</span><b>{r.tags.join(', ')}</b><blockquote>“{r.text}”</blockquote><figcaption>{r.who}</figcaption>
              {!product && <Link to={`/product/${r.product}`} className="review-product"><img src={thumb(r.product)} width={44} height={44} alt="" loading="lazy" /><span>{get(r.product).name}</span></Link>}
            </figure>
          ))}
        </div>
      </div>
      {product && <ReviewForm product={product} open={writing} onClose={() => setWriting(false)} />}
    </section>
  )
}
