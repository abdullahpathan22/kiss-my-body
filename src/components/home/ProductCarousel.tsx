import { useRef } from 'react'
import { SplitHeading } from '@/components/ui/Reveal'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'
import { ProductWheel } from './ProductWheel'

/** Every lotion and shower gel that has a cut-out, alternating, colour-ordered */
const SCENTS = ['apple-sherbet', 'sweet-vanilla-cotton', 'crazy-in-love', 'lost-in-paradise', 'sweet-poison', 'caramel-creamy']
const WHEEL = [...SCENTS.flatMap((s) => [`${s}-shower-gel`, `${s}-lotion`]), 'sundae-whip-lotion']

/**
 * Lotions and shower gels on the turning wheel, with a short "layer it" hook above.
 *
 * The whole section is exactly one screen tall, so the heading AND the full arc
 * of tubes are always visible together, on any window size. The wheel is sized
 * from the space left under the text (container query units, cqw / cqh):
 *   --wheel-h  tube height (56% of that space on desktop, 62% on phones)
 *   --rim      room under the top tube for the arc to curve down (34% / 16%)
 *   --wheel-r  wheel radius: very large, so the arc is gentle and the outer tubes stay inside;
 *              even larger on phones so the tubes are spaced out instead of overlapping
 */
export function ProductCarousel() {
  const root = useRef<HTMLElement>(null)
  // scrolling past the section turns the wheel a little extra, so it feels driven by your scroll
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '[data-wheel-scrub]',
        { rotate: 5 },
        { rotate: -5, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
      )
    },
    { scope: root },
  )
  return (
    <section ref={root} className="flex h-[78svh] min-h-[520px] flex-col pt-10 md:h-[100svh] md:min-h-[560px] md:pt-14" aria-label="Shower gels and lotions">
      <div className="container-x shrink-0 text-center">
        <SplitHeading text="Head to toe, *one scent.*" className="font-display text-[clamp(30px,4.4vw,64px)] font-medium leading-[0.95]" />
        <p data-reveal-fade className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
          Shower gel, then lotion, then a spritz. Layer the same scent and it stays with you from your morning rinse to your
          last goodnight.
        </p>
      </div>

      {/* the wheel fills whatever height is left, with a clear gap under the text */}
      <div className="relative mt-6 min-h-0 flex-1 overflow-hidden [container-type:size] [--rim:16cqh] [--wheel-h:62cqh] [--wheel-r:360cqw] md:mt-8 md:[--rim:34cqh] md:[--wheel-h:56cqh] md:[--wheel-r:160cqw]">
        <ProductWheel slugs={[...WHEEL, ...WHEEL, ...WHEEL, ...WHEEL, ...WHEEL]} reverse duration={200} />
      </div>
    </section>
  )
}
