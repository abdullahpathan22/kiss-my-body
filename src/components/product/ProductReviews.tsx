import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import type { Product } from '@/data/types'
import { REVIEWS } from '@/data/reviews'
import { SplitHeading } from '@/components/ui/Reveal'

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Real customer reviews for one product, from src/data/reviews.ts.
 * The section only appears when the product has at least one review, so the
 * page never shows an empty "no reviews yet" block.
 */
export function ProductReviews({ product }: { product: Product }) {
  const reviews = REVIEWS[product.slug] ?? []
  if (reviews.length === 0) return null
  const avg = reviews.reduce((n, r) => n + r.rating, 0) / reviews.length

  return (
    <section className="container-x py-20 md:py-24" aria-label={`Reviews of ${product.name}`}>
      <SplitHeading text="Reviews" className="font-display text-[clamp(36px,5vw,72px)] font-medium leading-[0.95]" />
      <div className="mt-4 flex items-center gap-3">
        <span className="font-display text-4xl tabular-nums">{avg.toFixed(1)}</span>
        <Stars value={avg} />
        <span className="text-sm text-ink-mute">
          {reviews.length} review{reviews.length === 1 ? '' : 's'}
        </span>
      </div>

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
    </section>
  )
}

function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5 text-[#F5B301]" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="size-4" strokeWidth={1.8} fill={i < Math.round(value) ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}
