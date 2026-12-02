import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getAllProducts } from '@/lib/catalog'
import { ProductCard } from '@/components/product/ProductCard'
import { SplitHeading } from '@/components/ui/Reveal'

const PICKS = [
  'candy-lust',
  'crazy-in-love-edt',
  'caramel-creamy-lotion',
  'dare-and-desire',
  'sweet-poison-shower-gel',
  'apple-sherbet-edt',
  'sweet-vanilla-cotton-lotion',
  'kiss-me-harder',
  'lost-in-paradise-shower-gel',
  'gelato-kiss',
  'apple-sherbet-shower-gel',
  'sundae-whip-lotion',
]

export function Favourites() {
  const all = getAllProducts()
  const picks = PICKS.map((s) => all.find((p) => p.slug === s)!).filter(Boolean)
  const list = picks.slice(0, 8)

  return (
    <section className="py-20 md:py-24" aria-label="The cult favourites">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SplitHeading text="The *cult* favourites" className="font-display text-[clamp(40px,6vw,88px)] font-medium leading-[0.92]" />
          <p data-reveal-fade className="max-w-sm text-[15px] leading-relaxed text-ink-soft md:text-right md:text-base">
            The ones that keep selling out. Start here, and come back for the matching lotion.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4" data-velocity-skew>
          {list.map((p, i) => (
            <motion.li
              key={p.slug}
              className="h-full"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: (i % 4) * 0.07 }}
            >
              <ProductCard product={p} />
            </motion.li>
          ))}
        </ul>

        <div data-reveal-fade className="mt-14 flex justify-center">
          <Link to="/shop" className="btn btn-ghost group px-8 py-4">
            See all {all.length} scents <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
