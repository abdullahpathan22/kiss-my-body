import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { SplitHeading } from '@/components/ui/Reveal'

const EASE = [0.16, 1, 0.3, 1] as const

/** Bouquet hampers (transparent PNGs, sources in raw-assets/gifts/) */
const LEFT = { src: '/img/gifts/bouquet-crazy-in-love.webp', alt: 'Crazy in Love gift bouquet: perfume lotion, shower gel and eau de toilette wrapped with pink tulips' }
const RIGHT = { src: '/img/gifts/bouquet-lost-in-paradise.webp', alt: 'Lost in Paradise gift bouquet: perfume lotion, shower gel and eau de toilette wrapped with lilac tulips' }

/**
 * Gifting: one bouquet hamper on each side, a cheesy-flirty line in the middle.
 * The bouquets swing in from the sides when the section scrolls into view, then
 * keep a gentle sway.
 */
export function GiftBouquets() {
  return (
    <section className="overflow-hidden pb-20 pt-10 md:pb-28 md:pt-16" aria-label="Gift a hamper">
      <div className="container-x grid grid-cols-2 items-center gap-x-3 gap-y-8 md:grid-cols-[1fr_1.15fr_1fr] md:gap-6">
        <Bouquet {...LEFT} side="left" />

        {/* the line, centred */}
        <div className="order-first col-span-2 text-center md:order-none md:col-span-1">
          <SplitHeading
            text="Roses are red, this one's for *you.*"
            className="font-display text-[clamp(34px,4.4vw,68px)] font-medium leading-[0.98]"
          />
          <motion.p
            className="mx-auto mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft md:text-base"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
          >
            Gift a hamper to your loved one: shower gel, lotion and a spritz, all wrapped up in tulips. It's a bouquet that
            kisses back, and they'll be thinking of you every time they smell it.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
          >
            <Link to="/collections/signature" className="btn btn-primary group mt-7 px-7 py-4">
              Gift a hamper <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>

        <Bouquet {...RIGHT} side="right" />
      </div>
    </section>
  )
}

function Bouquet({ src, alt, side }: { src: string; alt: string; side: 'left' | 'right' }) {
  const dir = side === 'left' ? -1 : 1
  return (
    // swing in from the side once, then sway forever
    <motion.div
      className="mx-auto w-full max-w-[420px]"
      initial={{ opacity: 0, x: dir * 120, rotate: dir * 14 }}
      whileInView={{ opacity: 1, x: 0, rotate: dir * 4 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1.2, ease: EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        className="w-full"
        style={{ transformOrigin: '50% 90%' }}
        animate={{ rotate: [0, dir * 3, 0], y: [0, -8, 0] }}
        transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity }}
        whileHover={{ scale: 1.04 }}
      />
    </motion.div>
  )
}
