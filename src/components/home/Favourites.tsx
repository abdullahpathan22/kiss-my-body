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
    <section className="pb-6 pt-24 md:pb-8 md:pt-32" aria-label="The cult favourites">
      <div className="container-x">
        <SplitHeading text="The *cult* favourites" className="font-display text-[clamp(40px,6vw,88px)] font-medium leading-[0.92]" />

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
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
            Shop all {all.length} products <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
