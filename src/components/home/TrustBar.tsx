import { motion } from 'framer-motion'
import { BadgeCheck, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { TRUST } from '@/config'

const EASE = [0.16, 1, 0.3, 1] as const

const MARKETS = [
  { key: 'amazon', name: 'Amazon', logo: '/img/logos/amazon.webp' },
  { key: 'flipkart', name: 'Flipkart', logo: '/img/logos/flipkart.webp' },
  { key: 'nykaa', name: 'Nykaa', logo: '/img/logos/nykaa.webp' },
] as const

/** Google's wordmark colours, letter by letter */
const GOOGLE = [
  ['G', '#4285F4'],
  ['o', '#EA4335'],
  ['o', '#FBBC05'],
  ['g', '#4285F4'],
  ['l', '#34A853'],
  ['e', '#EA4335'],
] as const

/**
 * Slim trust strip right under the hero: "Verified seller on Amazon, Flipkart,
 * Nykaa" + Google reviews. Builds trust before anyone scrolls to a product.
 */
export function TrustBar() {
  const { google, marketplaces } = TRUST
  return (
    <section aria-label="Where to find us" className="border-y border-ink/10">
      <motion.div
        className="container-x flex flex-col items-center gap-5 py-6 md:flex-row md:justify-between md:gap-8"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        {/* label + the logos it describes, kept together */}
        <div className="flex flex-col items-center gap-4 md:flex-row md:gap-8">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <BadgeCheck className="size-5 text-rose" /> Verified seller on
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4" data-stagger>
            {MARKETS.map((m) => (
              <li key={m.key}>
                <Maybe href={marketplaces[m.key]} label={`Kiss My Body on ${m.name}`}>
                  <img src={m.logo} alt={m.name} className="h-6 w-auto md:h-7" loading="lazy" />
                </Maybe>
              </li>
            ))}
          </ul>
        </div>

        <Maybe href={google.url} label="Read our Google reviews">
          <span className="flex items-center gap-2 text-sm">
            {google.rating ? (
              <>
                <span className="flex gap-0.5 text-[#F5B301]" aria-label={`${google.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-4" strokeWidth={1.8} fill={i < Math.round(google.rating!) ? 'currentColor' : 'none'} />
                  ))}
                </span>
                <b className="tabular-nums">{google.rating.toFixed(1)}</b>
                {google.reviews ? <span className="text-ink-mute">({google.reviews.toLocaleString('en-IN')})</span> : null}
                <span className="text-ink-mute">on</span>
              </>
            ) : (
              <span className="text-ink-soft">Reviewed on</span>
            )}
            <span className="text-lg font-semibold tracking-tight" aria-label="Google">
              {GOOGLE.map(([ch, color], i) => (
                <span key={i} style={{ color }} aria-hidden>
                  {ch}
                </span>
              ))}
            </span>
          </span>
        </Maybe>
      </motion.div>
    </section>
  )
}

/** a link when there's a URL, plain content when there isn't (never a dead "#") */
function Maybe({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  if (!href) return <>{children}</>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="block transition-opacity hover:opacity-70">
      {children}
    </a>
  )
}
