import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { useRef, type CSSProperties } from 'react'
import { getAllProducts, getProduct } from '@/lib/catalog'
import { formatPrice } from '@/config'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/** the arrival animation plays once per page load (not again when navigating back to Home) */
let introPlayed = false

/** Model photo (transparent, cropped at the waist): public/img/hero/model-kiss.webp, source in raw-assets/hero/ */
const MODEL_SRC = '/img/hero/model-kiss.webp'
/** That photo's width / height, so the product layer can match it exactly */
const MODEL_RATIO = 1086 / 1312

/** Lotions / shower gels with a transparent cut-out (scripts/build-cutouts.mjs) */
const CUTOUTS = new Set([
  'apple-sherbet-lotion', 'sweet-vanilla-cotton-lotion', 'sweet-poison-lotion', 'crazy-in-love-lotion', 'caramel-creamy-lotion',
  'lost-in-paradise-lotion', 'sundae-whip-lotion', 'crazy-in-love-shower-gel', 'sweet-poison-shower-gel', 'apple-sherbet-shower-gel',
  'caramel-creamy-shower-gel', 'lost-in-paradise-shower-gel', 'sweet-vanilla-cotton-shower-gel',
])
const imgFor = (slug: string) => (CUTOUTS.has(slug) ? `/img/cutout/${slug}.webp` : getProduct(slug)!.images.full[0])

/**
 * Products floating in the open space AROUND her (never over her face, hair or
 * the bag): two of each kind. x / y = centre and h = height, all as % of the
 * MODEL PHOTO, so they keep the same spacing around her at every screen size.
 * On scroll, `left` ones fly off to the left and `right` ones to the right.
 */
type Float = { slug: string; x: number; y: number; h: number; rot: number; side: 'left' | 'right' }
const FLOATS: Float[] = [
  // left of her
  { slug: 'candy-lust', x: 14, y: 11, h: 25, rot: -12, side: 'left' }, // eau de parfum
  { slug: 'crazy-in-love-edt', x: 20, y: 35, h: 20, rot: 8, side: 'left' }, // eau de toilette
  { slug: 'sweet-vanilla-cotton-lotion', x: 2, y: 30, h: 21, rot: -16, side: 'left' }, // lotion
  { slug: 'apple-sherbet-shower-gel', x: 8, y: 52, h: 18, rot: 12, side: 'left' }, // shower gel
  // right of her
  { slug: 'dare-and-desire', x: 86, y: 11, h: 25, rot: 12, side: 'right' }, // eau de parfum
  { slug: 'kiss-me-harder', x: 80, y: 35, h: 20, rot: -8, side: 'right' }, // eau de toilette
  { slug: 'crazy-in-love-lotion', x: 91, y: 32, h: 21, rot: 16, side: 'right' }, // lotion
  { slug: 'lost-in-paradise-shower-gel', x: 92, y: 52, h: 18, rot: -12, side: 'right' }, // shower gel
]

/** The pickup line */
const LINE = 'Your new signature. Their new obsession.'
/** The line under it, with a price hook to get the click */
const SUBLINE = `Fragrance and body care that lingers. From ${formatPrice(Math.min(...getAllProducts().map((p) => p.price)))}.`

/**
 * Hero: the model in the middle with products floating around her, a pickup
 * line top-right and a shop button bottom-left. Everything pops in on load and the
 * products keep floating. As you scroll the hero away, the products fly out to
 * the left and right while the model rises with the page at a slower pace: a
 * depth parallax.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    (_ctx, contextSafe) => {
      const q = gsap.utils.selector(root)
      const stage = q('[data-stage]')[0] as HTMLElement
      const model = q('[data-model]')[0] as HTMLElement
      const copy = q('[data-copy]') as HTMLElement[]
      const floats = q('[data-float]') as HTMLElement[]
      const items = floats.map((f) => f.querySelector('[data-item]') as HTMLElement)

      // GSAP owns the stage's transform, so it also does the horizontal centring
      gsap.set(stage, { xPercent: -50 })
      gsap.set(q('[data-disc]'), { xPercent: -50 })
      gsap.set([stage, ...floats, ...copy], { visibility: 'visible' })
      if (prefersReducedMotion()) return

      // ── SCROLL ── attached only after the arrival has finished, so it can never
      // snap her into place mid-rise or start from her "below the screen" position
      let built = false
      const buildScroll = contextSafe!(() => {
        if (built) return
        built = true
        // scroll parallax
        const scroll = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
        })
        // the model rises with the page but slower than it, so she feels further away
        // (moving down within the hero also keeps the cut at her waist below the bottom edge)
        scroll.fromTo(model, { yPercent: 0, scale: 1, rotate: 0 }, { yPercent: 22, scale: 0.94, transformOrigin: '50% 100%', duration: 1, immediateRender: false }, 0)
        // the disc swells past her as you leave
        scroll.fromTo(q('[data-disc]'), { scale: 1, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 1, immediateRender: false }, 0)
        // the line drifts off to the right, the button to the left
        copy.forEach((c) => {
          const dir = c.dataset.copy === 'left' ? -1 : 1
          scroll.fromTo(c, { x: 0, opacity: 1 }, { x: () => dir * window.innerWidth * 0.25, opacity: 0, duration: 0.8, immediateRender: false }, 0)
        })
        // products fly out to their side, the higher ones lifting more
        floats.forEach((f, i) => {
          const d = FLOATS[i]
          const dir = d.side === 'left' ? -1 : 1
          scroll.to(
            f.querySelector('[data-scroll]'),
            {
              x: () => dir * window.innerWidth * (0.38 + (i % 3) * 0.1),
              y: () => -window.innerHeight * (0.12 + (1 - d.y / 100) * 0.3),
              rotation: dir * 25,
              duration: 1,
            },
            0,
          )
        })
      })

      // ── ARRIVAL ── plays on every fresh page load (not when you navigate back within the site)
      // the flag is only set once the arrival has actually FINISHED, so React's dev double-run
      // (mount, unmount, mount) can't mark it as played before you've seen it
      const intro = gsap.timeline({
        delay: 0.15,
        paused: introPlayed,
        onComplete: () => {
          introPlayed = true
          buildScroll()
        },
      })
      const disc = q('[data-disc]')[0]
      const heading = q('[data-copy="right"] h1')[0] as HTMLElement
      const words = SplitText.create(heading, { type: 'words', mask: 'words' })
      // 1 · a blush disc blooms behind her
      intro.from(disc, { scale: 0, duration: 1.6, ease: 'expo.out' }, 0)
      // 2 · she rises all the way up from below the screen, overshoots a touch and settles
      intro.fromTo(
        model,
        { yPercent: 105, scale: 0.92, rotate: -2 },
        { yPercent: 0, scale: 1, rotate: 0, duration: 1.8, ease: 'back.out(1.1)' },
        0.1,
      )
      // 3 · products fly in from beyond the screen edges, spinning, and land with a bounce
      items.forEach((item, i) => {
        const d = FLOATS[i]
        const dir = d.side === 'left' ? -1 : 1
        intro.from(
          item,
          {
            x: () => dir * window.innerWidth * (0.45 + (i % 3) * 0.12),
            y: () => (i % 2 ? -1 : 1) * window.innerHeight * 0.25,
            rotation: dir * (120 + i * 25),
            scale: 0.4,
            opacity: 0,
            duration: 1.5,
            ease: 'back.out(1.4)',
          },
          0.55 + i * 0.07,
        )
      })
      // 4 · the line rises word by word, then the sub-line, button and scroll cue
      intro.from(words.words, { yPercent: 115, rotate: 6, transformOrigin: '0% 100%', duration: 1.2, stagger: 0.07, ease: 'expo.out' }, 0.7)
      intro.from(q('[data-copy="right"] p'), { y: 24, opacity: 0, duration: 1 }, 1.1)
      intro.from(q('[data-copy="left"], p[data-copy]'), { y: 30, opacity: 0, scale: 0.9, duration: 1, stagger: 0.1, ease: 'back.out(1.6)' }, 1.25)
      if (intro.paused()) {
        intro.progress(1)
        buildScroll()
      }
      // wait for her photo so she never rises in as an empty box
      else if (!(model as HTMLImageElement).complete) {
        intro.pause()
        model.addEventListener('load', () => intro.play(), { once: true })
      }


    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative h-[calc(100svh-var(--header-h))] overflow-hidden" aria-label="Kiss My Body">
      {/* the pickup line: top-right on desktop, top-centre on phones */}
      <div
        data-copy="right"
        className="invisible absolute inset-x-0 top-[3%] z-30 px-6 text-center md:inset-x-auto md:right-[max(24px,4vw)] md:top-[9%] md:w-[min(24vw,380px)] md:px-0 md:text-right"
      >
        <h1 className="font-display text-[clamp(24px,6.6vw,32px)] font-medium leading-[1.02] md:text-[clamp(28px,2.8vw,48px)]">{LINE}</h1>
        <p className="mt-2 text-[15px] font-medium text-rose md:mt-4 md:text-lg">{SUBLINE}</p>
      </div>

      {/* scroll cue: bottom-right on desktop, balancing the shop button */}
      <p data-copy="right" className="invisible absolute bottom-[9%] right-[max(24px,4vw)] z-30 hidden items-center gap-2 text-sm font-medium text-ink-soft md:flex">
        Scroll to meet the range <ArrowDown className="size-4" />
      </p>

      {/* shop button: bottom-left */}
      <div data-copy="left" className="invisible absolute bottom-[5%] left-[max(24px,4vw)] z-30 md:bottom-[9%]">
        <Link to="/shop" className="btn btn-primary group px-6 py-3.5 md:px-8 md:py-4">
          Shop now <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* stage = exactly the model photo's box, standing on the bottom edge; products are placed relative to it */}
      <div
        data-stage
        className="invisible absolute bottom-0 left-1/2 z-10 h-[66%] md:h-[97%]"
        style={{ aspectRatio: MODEL_RATIO }}
      >
        {/* blush disc behind her head: blooms on arrival, swells away on scroll */}
        <div data-disc aria-hidden className="absolute left-1/2 top-[6%] aspect-square w-[78%] rounded-full bg-blush/70" />
        <img
          data-model
          src={MODEL_SRC}
          alt="Model blowing a kiss, holding a Kiss My Body bag"
          fetchPriority="high"
          draggable={false}
          className="absolute inset-0 size-full select-none object-contain"
        />

        {FLOATS.map((d) => {
          const p = getProduct(d.slug)!
          const pos: CSSProperties = {
            left: `${d.x}%`,
            top: `${d.y}%`,
            height: `${d.h}%`,
            transform: `translate(-50%, -50%) rotate(${d.rot}deg)`,
          }
          // JPG packshots sit on white, so they're multiplied onto the page
          const jpg = !CUTOUTS.has(d.slug) && !p.images.alpha
          return (
            <div key={d.slug} data-float className={`invisible absolute z-20 ${jpg ? 'mix-blend-multiply' : ''}`} style={pos}>
              <div data-scroll className="h-full">
                <Link data-item to={`/product/${p.slug}`} aria-label={`${p.name} ${p.format}`} className="block h-full">
                  <img
                    src={imgFor(d.slug)}
                    alt={`${p.name} ${p.format}`}
                    draggable={false}
                    className="h-full w-auto max-w-none transition-transform duration-500 hover:scale-110"
                  />
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
