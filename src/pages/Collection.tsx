import { motion, useScroll, useTransform } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import clsx from 'clsx'
import { collections, collectionBySlug, getProduct, getProductsByCollection, categoryBySlug } from '@/lib/catalog'
import type { CollectionSlug } from '@/data/types'
import { ProductGrid } from '@/components/product/ProductGrid'
import { SplitHeading } from '@/components/ui/Reveal'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { NotFoundPage } from './NotFound'

const EASE = [0.16, 1, 0.3, 1] as const

export function CollectionPage() {
  const { slug } = useParams()
  const collection = slug && slug in collectionBySlug ? collectionBySlug[slug as CollectionSlug] : undefined
  useDocumentTitle(collection?.name, collection?.description)
  if (!collection) return <NotFoundPage />
  return <CollectionView key={collection.slug} slug={collection.slug} />
}

function CollectionView({ slug }: { slug: CollectionSlug }) {
  const c = collectionBySlug[slug]
  const products = getProductsByCollection(slug)
  const hero = getProduct(c.hero)!
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const imgRotate = useTransform(scrollYProgress, [0, 1], [0, 10])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const dark = !!c.dark
  const formats = Array.from(new Set(products.map((p) => p.category)))
  const idx = collections.findIndex((x) => x.slug === slug)
  const next = collections[(idx + 1) % collections.length]

  return (
    <div>
      <section
        ref={ref}
        className={clsx('relative isolate overflow-hidden pb-16 pt-12 md:pb-24 md:pt-16', dark ? 'bg-[#120a14] text-white' : '')}
        style={dark ? undefined : { background: c.tint }}
      >
        <div className="container-x grid items-center gap-10 lg:grid-cols-12">
          <motion.div style={{ y: textY }} className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
              className={clsx('eyebrow', dark ? 'text-white/60' : 'text-ink/60')}
            >
              ( {c.kicker} )
            </motion.p>
            <SplitHeading
              as="h1"
              immediate
              delay={0.35}
              text={c.name}
              className="font-display mt-4 text-[clamp(52px,8.5vw,140px)] font-medium leading-[0.88]"
            />
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="mt-5 font-display text-2xl md:text-3xl"
              style={{ color: c.accent }}
            >
              {c.tagline}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8, ease: EASE }}
              className={clsx('mt-5 max-w-xl text-lg', dark ? 'text-white/70' : 'text-ink-soft')}
            >
              {c.description}
            </motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-8 flex flex-wrap gap-2">
              <span className={clsx('rounded-full px-4 py-2 text-sm font-bold', dark ? 'bg-white text-ink' : 'bg-ink text-cream')}>
                {products.length} products
              </span>
              {formats.map((f) => (
                <span key={f} className={clsx('rounded-full border px-4 py-2 text-sm font-semibold', dark ? 'border-white/20' : 'border-ink/15 bg-white/50')}>
                  {categoryBySlug[f].name}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* No transformed wrapper here: it would isolate the multiply blend from the tinted section */}
          <div className="relative lg:col-span-5">
            <motion.img
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
              style={{ y: imgY, rotate: imgRotate }}
              src={hero.images.full[c.slug === 'sexilicious' || c.slug === 'back-to-the-future' ? 1 : 0]}
              alt={`${hero.name} — ${c.name}`}
              className={clsx('mx-auto w-full max-w-[560px]', hero.images.alpha ? '' : 'mix-blend-multiply')}
            />
          </div>
        </div>
      </section>

      <section className="container-x py-16 md:py-24" aria-label={`${c.name} products`}>
        <ProductGrid products={products} />
      </section>

      <Link
        to={`/collections/${next.slug}`}
        data-cursor="view"
        className={clsx('group relative block overflow-hidden', next.dark ? 'bg-[#120a14] text-white' : '')}
        style={next.dark ? undefined : { background: next.tint }}
      >
        <div className="container-x flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center md:py-24">
          <div>
            <p className={clsx('eyebrow', next.dark ? 'text-white/80' : 'text-ink-mute')}>Next collection</p>
            <p className="mt-3 font-display text-[clamp(40px,7vw,110px)] font-medium leading-[0.9] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-4">
              {next.name}
            </p>
          </div>
          <span
            className={clsx(
              'grid size-20 shrink-0 place-items-center rounded-full transition-transform duration-700 group-hover:rotate-[-45deg] group-hover:scale-110 md:size-28',
              next.dark ? 'bg-white text-ink' : 'bg-ink text-cream',
            )}
          >
            <ArrowRight className="size-7" />
          </span>
        </div>
      </Link>
    </div>
  )
}
