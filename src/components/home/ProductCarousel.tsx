import { useRef } from 'react'
import { SplitHeading } from '@/components/ui/Reveal'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'
import { ProductWheel } from './ProductWheel'

/** Every lotion and shower gel that has a cut-out, alternating, colour-ordered */
const SCENTS = ['apple-sherbet', 'sweet-vanilla-cotton', 'crazy-in-love', 'lost-in-paradise', 'sweet-poison', 'caramel-creamy']
const WHEEL = [...SCENTS.flatMap((s) => [`${s}-shower-gel`, `${s}-lotion`]), 'sundae-whip-lotion']

/** Lotions and shower gels on the turning wheel, with a short "layer it" hook above. */
export function ProductCarousel() {
  const root = useRef<HTMLElement>(null)
  // scrolling past the section turns the wheel an extra quarter, so it feels driven by your scroll
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '[data-wheel-scrub]',
        { rotate: 18 },
        { rotate: -18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
      )
    },
    { scope: root },
  )
  return (
    <section ref={root} className="pb-16 pt-10 md:pb-20 md:pt-12" aria-label="Shower gels and lotions">
      <div className="container-x text-center">
        <SplitHeading text="Head to toe, *one scent.*" className="font-display text-[clamp(34px,5vw,72px)] font-medium leading-[0.95]" />
        <p data-reveal-fade className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
          Shower gel, then lotion, then a spritz. Layer the same scent and it stays with you from your morning rinse to your
          last goodnight.
        </p>
      </div>

      {/* the wheel: tops of the tubes sit right under the text (no dead space) */}
      <div className="relative -mt-2 h-[calc(var(--rim)+var(--wheel-h)+2svh)] overflow-hidden [--rim:calc(5vw+4svh)] [--wheel-h:44svh] [--wheel-r:265vw] md:[--rim:calc(15vw+6svh)] md:[--wheel-h:min(56svh,34vw)] md:[--wheel-r:120vw]">
        {/* flatter arc on desktop (bigger wheel) so the outer tubes sit higher and never get cut; 3× the list keeps them close together */}
        <ProductWheel slugs={[...WHEEL, ...WHEEL, ...WHEEL]} reverse />
      </div>
    </section>
  )
}
