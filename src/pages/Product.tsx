import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight, Plus, ShoppingBag, ChevronDown } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { getProduct, getRelated, getRitual, getScentSiblings, collectionBySlug, categoryBySlug } from '@/lib/catalog'
import { Gallery } from '@/components/product/Gallery'
import { QuantityStepper } from '@/components/product/QuantityStepper'
import { WishlistButton } from '@/components/product/WishlistButton'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductImage } from '@/components/ui/ProductImage'
import { ProductReviews } from '@/components/product/ProductReviews'
import { Reveal, SplitHeading } from '@/components/ui/Reveal'
import { useCart } from '@/store/cart'
import { formatPrice } from '@/config'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { NotFoundPage } from './NotFound'

const EASE = [0.16, 1, 0.3, 1] as const

export function ProductPage() {
  const { slug } = useParams()
  const product = getProduct(slug)
  useDocumentTitle(product ? `${product.name} ${product.format}` : 'Not found', product?.description)
  if (!product) return <NotFoundPage />
  return <ProductView key={product.slug} slug={product.slug} />
}

function ProductView({ slug }: { slug: string }) {
  const product = getProduct(slug)!
  const [qty, setQty] = useState(1)
  const add = useCart((s) => s.add)
  const addMany = useCart((s) => s.addMany)
  const ctaRef = useRef<HTMLDivElement>(null)
  const ctaInView = useInView(ctaRef, { margin: '0px 0px 0px 0px' })
  const collection = collectionBySlug[product.collection]
  const siblings = getScentSiblings(product)
  const ritual = getRitual(product.scent)
  const related = getRelated(product, 4)

  return (
    <div className="pt-8 md:pt-12">
      <div className="container-x">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-xs font-semibold text-ink-mute">
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link to={`/shop?category=${product.category}`} className="hover:text-ink">
            {categoryBySlug[product.category].plural}
          </Link>
          <ChevronRight className="size-3" />
          <Link to={`/collections/${collection.slug}`} className="hover:text-ink">
            {collection.name}
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink" aria-current="page">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="lg:col-span-7"
          >
            <div className="lg:sticky lg:top-6">
              <Gallery product={product} />
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            {product.badge && (
              <motion.span
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
                className="mb-4 inline-block rounded-full bg-blush px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-rose-deep"
              >
                {product.badge}
              </motion.span>
            )}

            <SplitHeading as="h1" immediate delay={0.35} text={product.name} className="font-display text-[clamp(40px,4.6vw,72px)] font-medium leading-[0.92]" />

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.55 }}>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="font-display text-4xl tabular-nums">{formatPrice(product.price)}</span>
                <span className="text-sm font-semibold text-ink-mute">{product.size}</span>
              </div>

              <p className="mt-6 text-lg leading-relaxed text-ink-soft">{product.description}</p>

              {product.notes && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Scent notes">
                  {product.notes.map((n, i) => (
                    <motion.li
                      key={n}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + i * 0.08, duration: 0.6, ease: EASE }}
                      className="rounded-full border border-ink/12 px-4 py-1.5 text-sm font-medium"
                    >
                      {n}
                    </motion.li>
                  ))}
                </ul>
              )}

              {/* Other formats of the same scent */}
              {siblings.length > 0 && (
                <div className="mt-8">
                  <p className="text-sm font-semibold text-ink-mute">Also available as</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="flex items-center gap-2 rounded-full border-2 border-ink bg-white py-1 pl-1 pr-4 text-sm font-bold">
                      <span className="grid size-8 place-items-center rounded-full p-0.5" style={{ background: product.tint }}>
                        <ProductImage product={product} size="thumb" className="h-full w-full object-contain" />
                      </span>
                      {categoryBySlug[product.category].name}
                    </span>
                    {siblings.map((s) => (
                      <Link
                        key={s.slug}
                        to={`/product/${s.slug}`}
                        className="flex items-center gap-2 rounded-full border border-ink/12 bg-white py-1 pl-1 pr-4 text-sm font-semibold transition hover:border-ink"
                      >
                        <span className="grid size-8 place-items-center rounded-full p-0.5" style={{ background: s.tint }}>
                          <ProductImage product={s} size="thumb" className="h-full w-full object-contain" />
                        </span>
                        {categoryBySlug[s.category].name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div ref={ctaRef} className="mt-8 flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <button
                  type="button"
                  onClick={() => {
                    add(product.slug, qty, { openDrawer: true, silent: true })
                    setQty(1)
                  }}
                  className="btn btn-primary min-w-0 flex-1 py-4 text-base"
                >
                  <ShoppingBag className="size-4" /> Add to bag — {formatPrice(product.price * qty)}
                </button>
                <WishlistButton slug={product.slug} size="lg" />
              </div>

              <div className="mt-8 divide-y divide-ink/8 border-y border-ink/8">
                <Accordion title="Why you’ll love it" defaultOpen>
                  <ul className="grid gap-2">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex gap-3">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: product.accent }} />
                        {h}
                      </li>
                    ))}
                  </ul>
                </Accordion>
                {product.actives && (
                  <Accordion title="Key actives">
                    <div className="flex flex-wrap gap-2">
                      {product.actives.map((a) => (
                        <span key={a} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold">
                          {a}
                        </span>
                      ))}
                    </div>
                  </Accordion>
                )}
                <Accordion title="How to use">
                  {product.category === 'shower-gel' && 'Pump onto wet skin or a pouf, lather, then rinse. Follow with the matching perfume lotion to lock in the scent.'}
                  {product.category === 'perfume-lotion' && 'Smooth over clean, dry skin — ideally straight after your shower. Layer with the matching fragrance for a longer-lasting scent.'}
                  {(product.category === 'eau-de-parfum' || product.category === 'eau-de-toilette') &&
                    'Spray lightly on pulse points — wrists, neck, behind the ears — morning and evening. For external use only. Avoid contact with eyes.'}
                </Accordion>
                <Accordion title="Delivery & returns">
                  Orders are packed with love and shipped within 1–2 business days. Unopened products can be returned within 14 days. (Update this copy with your store policy.)
                </Accordion>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <ProductReviews product={product} />

      {/* Ritual cross-sell */}
      {ritual.length > 1 && (
        <section className="py-16 md:py-20">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SplitHeading text={`Layer *${product.name}*`} className="font-display text-[clamp(36px,5vw,72px)] font-medium leading-[0.95]" />
              <button type="button" className="btn btn-primary px-7 py-4" onClick={() => addMany(ritual.map((r) => r.slug))}>
                <Plus className="size-4" /> Add all {ritual.length} — {formatPrice(ritual.reduce((n, p) => n + p.price, 0))}
              </button>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3">
              {ritual.map((p, i) => (
                <Reveal key={p.slug} delay={i * 0.08}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related */}
      <section className="container-x pb-24 pt-16 md:pt-20" aria-label="Related products">
        <SplitHeading text="More to *fall for*" className="font-display text-[clamp(36px,5vw,72px)] font-medium leading-[0.95]" />
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {related.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Sticky mobile/desktop add bar */}
      <AnimatePresence>
        {!ctaInView && (
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[560px] sm:-translate-x-1/2"
          >
            <div className="flex items-center gap-3 rounded-full border border-ink/10 bg-white p-2 pl-2 text-ink">
              <span className="grid size-12 shrink-0 place-items-center rounded-full p-1" style={{ background: product.tint }}>
                <ProductImage product={product} size="thumb" className="h-full w-full object-contain" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{product.name}</p>
                <p className="truncate text-xs text-ink-mute">
                  {product.format} · {formatPrice(product.price)}
                </p>
              </div>
              <button type="button" onClick={() => add(product.slug, 1, { openDrawer: true, silent: true })} className="btn btn-rose shrink-0 px-5 py-3">
                <Plus className="size-4" /> Add
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Accordion({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between py-5 text-left font-bold">
        {title}
        <ChevronDown className={clsx('size-5 transition-transform duration-500', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-ink-soft">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
