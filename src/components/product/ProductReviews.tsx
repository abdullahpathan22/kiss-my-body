import { AnimatePresence, motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import clsx from 'clsx'
import type { Product } from '@/data/types'
import { REVIEWS, type Review } from '@/data/reviews'
import { SplitHeading } from '@/components/ui/Reveal'

const EASE = [0.16, 1, 0.3, 1] as const

/** Reviews written in this browser (front-end only, no server yet) */
const storeKey = (slug: string) => `kmb-reviews:${slug}`
function readLocal(slug: string): Review[] {
  try {
    return JSON.parse(localStorage.getItem(storeKey(slug)) ?? '[]') as Review[]
  } catch {
    return []
  }
}
function saveLocal(slug: string, list: Review[]) {
  try {
    localStorage.setItem(storeKey(slug), JSON.stringify(list))
  } catch {
    /* storage unavailable (private mode): the review still shows until reload */
  }
}

/**
 * Reviews for one product: average rating, the list, and a "write a review" form.
 * Store reviews live in src/data/reviews.ts. Reviews written on the site are
 * kept in the visitor's browser until a review service / API is connected.
 */
export function ProductReviews({ product }: { product: Product }) {
  const [local, setLocal] = useState<Review[]>(() => readLocal(product.slug))
  const [writing, setWriting] = useState(false)
  const reviews = [...local, ...(REVIEWS[product.slug] ?? [])]
  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0

  const add = (r: Review) => {
    const next = [r, ...local]
    setLocal(next)
    saveLocal(product.slug, next)
    setWriting(false)
  }

  return (
    <section className="container-x py-20 md:py-24" aria-label={`Reviews of ${product.name}`}>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <SplitHeading text="Reviews" className="font-display text-[clamp(36px,5vw,72px)] font-medium leading-[0.95]" />
          {reviews.length > 0 ? (
            <div className="mt-4 flex items-center gap-3">
              <span className="font-display text-4xl tabular-nums">{avg.toFixed(1)}</span>
              <Stars value={avg} />
              <span className="text-sm text-ink-mute">
                {reviews.length} review{reviews.length === 1 ? '' : 's'}
              </span>
            </div>
          ) : (
            <p className="mt-4 text-ink-soft">No reviews yet. Be the first to review {product.name}.</p>
          )}
        </div>
        {!writing && (
          <button type="button" onClick={() => setWriting(true)} className="btn btn-primary px-7 py-4">
            Write a review
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {writing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <ReviewForm onSubmit={add} onCancel={() => setWriting(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {reviews.length > 0 && (
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {reviews.map((r, i) => (
            <motion.li
              key={`${r.name}-${r.date}-${i}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, ease: EASE, delay: (i % 2) * 0.06 }}
              className="rounded-[24px] border border-ink/10 bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <Stars value={r.rating} />
                <time className="text-xs text-ink-mute" dateTime={r.date}>
                  {new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </time>
              </div>
              <p className="mt-4 leading-relaxed text-ink-soft">{r.text}</p>
              <p className="mt-4 text-sm font-bold">{r.name}</p>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Stars({ value, size = 'size-4' }: { value: number; size?: string }) {
  return (
    <span className="flex gap-0.5 text-[#F5B301]" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={size} strokeWidth={1.8} fill={i < Math.round(value) ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}

function ReviewForm({ onSubmit, onCancel }: { onSubmit: (r: Review) => void; onCancel: () => void }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!rating) return setError('Please pick a star rating.')
    if (!name.trim()) return setError('Please add your name.')
    if (text.trim().length < 5) return setError('Please write a few words.')
    onSubmit({ name: name.trim(), rating, text: text.trim(), date: new Date().toISOString().slice(0, 10) })
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-5 rounded-[28px] border border-ink/10 p-6 md:p-8">
      <div>
        <span className="text-sm font-semibold">Your rating</span>
        <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onMouseEnter={() => setHover(n)}
              onClick={() => {
                setRating(n)
                setError('')
              }}
              className="text-[#F5B301] transition-transform hover:scale-110"
            >
              <Star className="size-7" strokeWidth={1.6} fill={n <= (hover || rating) ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
      </div>
      <label className="grid gap-2">
        <span className="text-sm font-semibold">Your name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" className={field} />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-semibold">Your review</span>
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className={clsx(field, 'resize-none')} />
      </label>
      {error && (
        <p className="text-sm font-medium text-rose" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary px-7 py-3.5">
          Post review
        </button>
        <button type="button" onClick={onCancel} className="btn border border-ink/15 px-7 py-3.5">
          Cancel
        </button>
      </div>
    </form>
  )
}

const field = 'w-full rounded-2xl border border-ink/15 bg-white px-4 py-3.5 text-[15px] outline-none transition focus:border-ink/40 focus:ring-4 focus:ring-ink/5'
