import { useRef, type CSSProperties } from 'react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap'
import { hands } from '@/data/hands.generated'

const TEXT =
  'Scent is the loudest thing you never say. So we made it *playful,* *sweet,* a little *dangerous* — and we put it in everything from your shower gel to your last spritz before the door.'

/** Faded so the hands stay soft in the background, behind the text */
const HAND_OPACITY = 0.38


/*
 * Anchor points, in pixels of the cut-out images (public/img/hands, made by
 * scripts/build-cutouts.mjs). Re-measure these if the hand images change.
 *   left  = hand holding the Love Me More bottle (arm enters from the left edge)
 *   right = open, receiving palm (arm enters from the right edge)
 */
const BOTTLE_CENTER_X = 1351 // left image: horizontal centre of the bottle
const BOTTLE_BOTTOM_Y = 786 // left image: base of the bottle
const PALM_CUP_X = 365 // right image: centre of the cupped palm
const PALM_SURFACE_Y = 155 // right image: top of the palm at the cup
const PALM_BOTTOM_Y = 295 // right image: underside of the palm at the cup
const SINK = 20 // how far the bottle base settles into the palm

/*
 * Scale: chosen so that, with the bottle hand flush against the LEFT edge and
 * the palm flush against the RIGHT edge (no margin either side), the bottle
 * lands exactly over the cupped palm.  k = section width / SPAN  (px per image px)
 */
const SPAN = BOTTLE_CENTER_X + hands.right.width - PALM_CUP_X
const DROP = BOTTLE_BOTTOM_Y - (PALM_SURFACE_Y + SINK) // palm image sits this far below the bottle image
const STACK = DROP + PALM_BOTTOM_Y // total height from bottle top to palm underside

/**
 * Philosophy section. While it's pinned on screen, scrolling slides the bottle
 * hand in from the left and the open palm in from the right; as the section
 * fully reveals, the Love Me More bottle settles into the palm — behind the text.
 */
export function Statement() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const left = q('[data-hand="left"]')
      const right = q('[data-hand="right"]')
      const para = q('[data-words]')[0] as HTMLElement
      const split = SplitText.create(para, { type: 'words' })

      if (prefersReducedMotion()) return

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        // not pinned: the hand-off plays while the section scrolls into the middle of the screen
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'center center', scrub: 0.8 },
      })
      // 0 → 0.75: each hand travels in from fully off-screen until the bottle reaches the palm
      tl.fromTo(left, { xPercent: -100 }, { xPercent: 0, ease: 'power2.out', duration: 0.75 }, 0)
        .fromTo(right, { xPercent: 100 }, { xPercent: 0, ease: 'power2.out', duration: 0.75 }, 0)
        // words brighten while the hands approach (they start readable, never near-invisible)
        .fromTo(split.words, { opacity: 0.35, yPercent: 35 }, { opacity: 1, yPercent: 0, stagger: 0.015, duration: 0.1 }, 0)
    },
    { scope: root },
  )

  // all sizes in container-width units so the pose holds at every screen size
  const k = `(100cqw / ${SPAN})`
  const top = `calc(50% - ${STACK / 2} * ${k})`
  const leftStyle: CSSProperties = { width: `calc(${hands.left.width} * ${k})`, left: 0, top }
  const rightStyle: CSSProperties = { width: `calc(${hands.right.width} * ${k})`, right: 0, top: `calc(50% + ${DROP - STACK / 2} * ${k})` }

  return (
    <section ref={root} className="relative" aria-label="Our philosophy">
      {/* one screen tall, scrolls normally; the hand-off happens in the centre, BEHIND the text */}
      <div className="relative flex h-[90svh] items-center overflow-hidden [container-type:inline-size]">
        {/* ── Hands (background, faded, edge to edge) ── */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ opacity: HAND_OPACITY }}>
          <img data-hand="right" src="/img/hands/hand-right.webp" alt="" className="absolute max-w-none" style={rightStyle} />
          {/* bottle hand on top of the palm */}
          <img data-hand="left" src="/img/hands/hand-left.webp" alt="" className="absolute max-w-none" style={leftStyle} />
        </div>

        {/* ── Text (in front) ── */}
        <div className="container-x relative z-10">
          <p
            data-words
            className="mx-auto max-w-5xl text-center font-display text-[6.4vw] leading-[1.12] tracking-[-0.025em] md:text-[clamp(22px,3.5vw,52px)]"
          >
            {TEXT.split(/(\*[^*]+\*)/g).map((part, i) =>
              part.startsWith('*') ? (
                <span key={i} className="text-rose">
                  {part.slice(1, -1)}
                </span>
              ) : (
                part
              ),
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
