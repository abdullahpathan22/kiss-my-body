import { ArrowUpRight, BadgeCheck, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { ProductWheel } from './ProductWheel'
import { TRUST } from '@/config'

/** Every lotion and shower gel that has a cut-out, alternating, colour-ordered */
const SCENTS = ['apple-sherbet', 'sweet-vanilla-cotton', 'crazy-in-love', 'lost-in-paradise', 'sweet-poison', 'caramel-creamy']
const WHEEL = [...SCENTS.flatMap((s) => [`${s}-shower-gel`, `${s}-lotion`]), 'sundae-whip-lotion']

/**
 * Lotions and shower gels on an endless, always-moving wheel carousel, followed by where else
 * to buy (verified seller on Amazon & Flipkart) and the Google rating.
 */
export function ProductCarousel() {
  const { google } = TRUST

  return (
    <section className="pb-24 md:pb-32" aria-label="Shop every scent">
      {/* endless wheel carousel (same as the hero, spinning the other way) — never pauses */}
      <div className="relative h-[calc(var(--rim)+var(--wheel-h)+6svh)] overflow-hidden [--rim:calc(5vw+4svh)] [--wheel-h:44svh] [--wheel-r:265vw] md:[--rim:calc(10vw+6svh)] md:[--wheel-h:min(56svh,34vw)] md:[--wheel-r:96vw]">
        <ProductWheel slugs={[...WHEEL, ...WHEEL]} reverse />
      </div>

      {/* trust row */}
      <div data-reveal-fade className="container-x mt-14 grid gap-3 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
        <TrustTile href={google.url} label="Read our Google reviews">
          <div className="flex items-center gap-4">
            <span className="font-display text-5xl font-medium leading-none tabular-nums">{google.rating.toFixed(1)}</span>
            <div>
              <div className="flex gap-0.5 text-[#F5B301]" aria-label={`${google.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-4" fill={i < Math.round(google.rating) ? 'currentColor' : 'none'} strokeWidth={1.8} />
                ))}
              </div>
              <p className="mt-1.5 text-sm text-ink-soft">
                {google.reviews.toLocaleString('en-IN')}+ reviews on <span className="font-bold text-ink">Google</span>
              </p>
            </div>
          </div>
        </TrustTile>
        <TrustTile href={TRUST.amazon.url} label="Shop Kiss My Body on Amazon">
          <Verified store="Amazon" logo="/img/logos/amazon.webp" />
        </TrustTile>
        <TrustTile href={TRUST.flipkart.url} label="Shop Kiss My Body on Flipkart">
          <Verified store="Flipkart" logo="/img/logos/flipkart.webp" />
        </TrustTile>
        <TrustTile href={TRUST.nykaa.url} label="Shop Kiss My Body on Nykaa">
          <Verified store="Nykaa" logo="/img/logos/nykaa.webp" />
        </TrustTile>
      </div>
    </section>
  )
}

/** Marketplace logo with a small "Verified seller" line above it */
function Verified({ store, logo }: { store: string; logo: string }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-mute">
        <BadgeCheck className="size-4 text-ink" /> Verified seller
      </p>
      <img src={logo} alt={store} loading="lazy" className="mt-3 h-8 w-auto max-w-[160px] object-contain object-left" />
    </div>
  )
}

function TrustTile({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group flex items-center justify-between gap-4 rounded-[24px] border border-ink/10 bg-white p-6 transition-colors duration-300 hover:border-ink/25"
    >
      {children}
      <ArrowUpRight className="size-5 shrink-0 text-ink-mute transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
    </a>
  )
}
