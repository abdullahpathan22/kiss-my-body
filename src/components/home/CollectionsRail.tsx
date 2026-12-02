import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'
import { collections, getProduct, getProductsByCollection } from '@/lib/catalog'
import type { Collection, Product } from '@/data/types'
import { SplitHeading } from '@/components/ui/Reveal'

const N = collections.length
const EASE = [0.16, 1, 0.3, 1] as const

/** Lotions / shower gels that have a transparent cut-out (scripts/build-cutouts.mjs) */
const CUTOUTS = new Set([
  'apple-sherbet-lotion', 'caramel-creamy-lotion', 'crazy-in-love-lotion', 'lost-in-paradise-lotion',
  'sundae-whip-lotion', 'sweet-poison-lotion', 'sweet-vanilla-cotton-lotion',
  'apple-sherbet-shower-gel', 'caramel-creamy-shower-gel', 'crazy-in-love-shower-gel',
  'lost-in-paradise-shower-gel', 'sweet-poison-shower-gel', 'sweet-vanilla-cotton-shower-gel',
])

interface Shot {
  slug: string
  src: string
  /** transparent image vs JPG on white (multiplied onto the disc) */
  alpha: boolean
  alt: string
}

const shot = (p: Product): Shot =>
  CUTOUTS.has(p.slug)
    ? { slug: p.slug, src: `/img/cutout/${p.slug}.webp`, alpha: true, alt: `${p.name} ${p.format}` }
    : { slug: p.slug, src: p.images.full[0], alpha: p.images.alpha, alt: `${p.name} ${p.format}` }

/** hero in the middle + two companions (its lotion and gel when the collection has them) */
function lineup(c: Collection) {
  const hero = getProduct(c.hero)!
  const items = getProductsByCollection(c.slug).filter((p) => p.slug !== hero.slug)
  const lotion = items.find((p) => p.category === 'perfume-lotion' && CUTOUTS.has(p.slug) && p.scent === hero.scent)
  const gel = items.find((p) => p.category === 'shower-gel' && CUTOUTS.has(p.slug) && p.scent === hero.scent)
  const sides = lotion && gel ? [lotion, gel] : items.filter((p) => p.category === hero.category).slice(0, 2)
  return { hero: shot(hero), sides: sides.map(shot), count: items.length + 1 }
}
type Lineup = ReturnType<typeof lineup>

/** flat tint of a hex colour toward white (no gradients) */
function tint(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.round(c * amount + 255 * (1 - amount))
  return `rgb(${mix(n >> 16)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`
}

/** near-black accents read as grey on the disc / ink on text */
const discBase = (accent: string) => (accent === '#1B1320' ? '#8a8190' : accent)
const inkAccent = (accent: string) => (accent === '#1B1320' ? '#22091f' : accent)

const LINEUPS = collections.map(lineup)

/**
 * Shop by collection: a pinned stage. Scrolling steps through the collections
 * one at a time — the tinted disc re-colours and breathes, the products rise
 * and fan out, the name wipes up word by word, the text ring turns.
 */
export function CollectionsRail() {
  const [active, setActive] = useState(0)
  const go = (d: number) => setActive((a) => (a + d + N) % N)
  // the ring turns a step with each change, then stays still
  const spin = active * (360 / N)

  const c = collections[active]
  const lu = LINEUPS[active]

  return (
    // scrolls like a normal section (no pinning); the arrows step through the collections
    <section className="relative pb-4 pt-16 md:pt-20" aria-label="Shop by collection" aria-roledescription="carousel">
      <div className="flex h-[min(860px,100svh)] flex-col overflow-hidden">
        <div className="container-x flex items-end justify-between gap-4">
          <div>
            <SplitHeading text="Pick your *mood*" className="font-display text-[clamp(30px,4.4vw,64px)] font-medium leading-[0.92]" />
            <p data-reveal-fade className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft md:text-base">
              Five collections, five personalities. Flip through and find the one that smells like you.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border border-ink/15 transition hover:border-ink" aria-label="Previous collection">
              <ArrowLeft className="size-4" />
            </button>
            <button type="button" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border border-ink/15 transition hover:border-ink" aria-label="Next collection">
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {c.name}, {active + 1} of {N}
        </p>

        <div className="container-x grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-1 lg:gap-12">
          {/* copy: under the stage on mobile, left on desktop */}
          <div className="order-2 lg:order-1">
            {/* keyed: the copy re-mounts and plays its entrance on every change */}
            <div key={c.slug}>
                <h3 className="font-display text-[clamp(28px,5.4vw,88px)] font-medium leading-[0.95]">
                  {c.name.split(' ').map((w, i) => (
                    <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                      <motion.span
                        className="inline-block"
                        initial={{ y: '110%' }}
                        animate={{ y: 0 }}
                        transition={{ duration: 0.8, ease: EASE, delay: 0.04 + i * 0.06 }}
                      >
                        {w}&nbsp;
                      </motion.span>
                    </span>
                  ))}
                </h3>
                <motion.p
                  className="mt-2 font-display text-base md:text-xl lg:mt-4"
                  style={{ color: inkAccent(c.accent) }}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.22 }}
                >
                  {c.tagline}
                </motion.p>
                <motion.p
                  className="mt-2 line-clamp-2 max-w-md text-sm leading-relaxed text-ink-soft md:line-clamp-none md:text-[15px] lg:mt-4"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
                >
                  {c.description}
                </motion.p>
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.38 }}>
                  <Link to={`/collections/${c.slug}`} className="group/cta mt-4 inline-flex items-center gap-3 lg:mt-8">
                    <span
                      className="grid size-11 place-items-center rounded-full text-white transition-transform duration-500 group-hover/cta:rotate-45 lg:size-14"
                      style={{ background: inkAccent(c.accent) }}
                    >
                      <ArrowUpRight className="size-5" />
                    </span>
                    <span className="text-sm font-bold">Explore {lu.count} products</span>
                  </Link>
                </motion.div>
            </div>
          </div>

          <Link to={`/collections/${c.slug}`} aria-label={`Explore ${c.name}`} className="order-1 grid size-full min-h-0 place-items-center [container-type:size] lg:order-2" data-parallax="0.06">
            <Stage collection={c} lineup={lu} spin={spin} />
          </Link>
        </div>

      </div>
    </section>
  )
}

function Stage({ collection: c, lineup: lu, spin }: { collection: Collection; lineup: Lineup; spin: number }) {
  const ring = `${c.name} • ${c.tagline} • `
  return (
    // the largest square that fits the space left (container query units)
    <div className="relative size-[min(100cqw,100cqh)]">
      {/* flat tinted disc; it breathes in on every change */}
      <motion.div
        key={`disc-${c.slug}`}
        className="absolute inset-[10%] rounded-full"
        style={{ background: tint(discBase(c.accent), 0.16) }}
        initial={{ scale: 0.55, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
      />

      {/* ring of text: turns one step per change, then rests */}
      <motion.div className="pointer-events-none absolute inset-0" animate={{ rotate: spin }} transition={{ duration: 1.1, ease: EASE }}>
        <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
          <defs>
            <path id="collection-ring" d="M100,100 m-93,0 a93,93 0 1,1 186,0 a93,93 0 1,1 -186,0" />
          </defs>
          <motion.text
              key={c.slug}
              fontSize="6.6"
              fontWeight={500}
              letterSpacing="1.6"
              fill={inkAccent(c.accent)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <textPath href="#collection-ring" textLength={584} lengthAdjust="spacing">
                {ring.repeat(Math.max(1, Math.round(150 / ring.length)))}
              </textPath>
          </motion.text>
        </svg>
      </motion.div>

      {/* products, keyed per collection so the old set drops away as the new one rises */}
      <AnimatePresence initial={false}>
        <motion.div key={c.slug} className="absolute inset-0" exit={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          {lu.sides.map((s, i) => (
            <motion.img
              key={s.slug}
              src={s.src}
              alt=""
              draggable={false}
              className={clsx(
                'absolute bottom-[20%] h-[44%] w-auto max-w-none object-contain',
                i === 0 ? 'left-[15%]' : 'right-[15%]',
                s.alpha ? '' : 'mix-blend-multiply',
              )}
              style={{ transformOrigin: '50% 100%' }}
              initial={{ y: 70, opacity: 0, rotate: 0 }}
              animate={{ y: 0, opacity: 1, rotate: i === 0 ? -14 : 14 }}
              exit={{ y: 50, opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 1, ease: EASE, delay: 0.2 + i * 0.07 }}
            />
          ))}
          <motion.img
            src={lu.hero.src}
            alt={lu.hero.alt}
            draggable={false}
            className={clsx(
              'absolute bottom-[17%] left-1/2 h-[60%] w-auto max-w-none object-contain',
              lu.hero.alpha ? '' : 'mix-blend-multiply',
            )}
            initial={{ x: '-50%', y: 110, opacity: 0, scale: 0.9 }}
            animate={{ x: '-50%', y: 0, opacity: 1, scale: 1 }}
            exit={{ x: '-50%', y: -30, opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.08 }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
