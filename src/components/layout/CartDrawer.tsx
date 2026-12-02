import { AnimatePresence, motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { X, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react'
import { useCart, useCartTotals } from '@/store/cart'
import { useOverlay } from '@/hooks/useOverlay'
import { ProductImage } from '@/components/ui/ProductImage'
import { QuantityStepper } from '@/components/product/QuantityStepper'
import { formatPrice, STORE } from '@/config'
import { getAllProducts } from '@/lib/catalog'

const EASE = [0.16, 1, 0.3, 1] as const

export function CartDrawer() {
  const open = useCart((s) => s.open)
  const setOpen = useCart((s) => s.setOpen)
  const setQty = useCart((s) => s.setQty)
  const remove = useCart((s) => s.remove)
  const add = useCart((s) => s.add)
  const { items, count, subtotal, freeShipping, remainingForFree } = useCartTotals()
  const panelRef = useOverlay<HTMLDivElement>(open, () => setOpen(false))
  const navigate = useNavigate()
  const progress = Math.min(1, subtotal / STORE.freeShippingThreshold)

  // Suggest an affordable add-on that isn't already in the bag
  const inBag = new Set(items.map((i) => i.slug))
  const suggestions = getAllProducts()
    .filter((p) => !inBag.has(p.slug) && p.category !== 'eau-de-parfum')
    .slice(0, 12)
    .sort((a, b) => Math.abs(a.price - remainingForFree) - Math.abs(b.price - remainingForFree))
    .slice(0, 2)

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]" role="presentation">
          <motion.div
            className="absolute inset-0 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-cream outline-none sm:inset-y-3 sm:right-3 sm:rounded-[32px]"
          >
            <div className="flex items-center justify-between px-6 pb-4 pt-6">
              <h2 className="font-display text-3xl">
                Your bag <sup className="font-sans text-sm font-bold text-ink-mute">{count}</sup>
              </h2>
              <button
                type="button"
                data-autofocus
                onClick={() => setOpen(false)}
                className="grid size-11 place-items-center rounded-full border border-ink/10 transition hover:rotate-90 hover:bg-ink hover:text-cream"
                aria-label="Close bag"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Free shipping meter */}
            {items.length > 0 && (
              <div className="mx-6 rounded-2xl bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Truck className="size-4 text-rose" />
                  {freeShipping ? (
                    <span>You’ve unlocked free delivery 💋</span>
                  ) : (
                    <span>
                      Add <b>{formatPrice(remainingForFree)}</b> more for free delivery
                    </span>
                  )}
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <motion.div
                    className="h-full rounded-full bg-rose"
                    initial={false}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.8, ease: EASE }}
                  />
                </div>
              </div>
            )}

            <div className="mt-4 flex-1 overflow-y-auto overscroll-contain px-6" data-lenis-prevent>
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center pb-16 text-center">
                  <motion.div
                    initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.2 }}
                    className="grid size-24 place-items-center rounded-full border border-ink/10 bg-white"
                  >
                    <ShoppingBag className="size-9 text-rose" />
                  </motion.div>
                  <p className="mt-6 font-display text-2xl">Your bag is feeling light.</p>
                  <p className="mt-2 max-w-64 text-sm text-ink-soft">Find a scent that matches your mood and it’ll show up here.</p>
                  <button
                    type="button"
                    className="btn btn-primary mt-6"
                    onClick={() => {
                      setOpen(false)
                      navigate('/shop')
                    }}
                  >
                    Start shopping <ArrowRight className="size-4" />
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-ink/8">
                  <AnimatePresence initial={false}>
                    {items.map(({ product, qty, slug }) => (
                      <motion.li
                        key={slug}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30, height: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="flex gap-4 overflow-hidden py-4"
                      >
                        <Link
                          to={`/product/${slug}`}
                          onClick={() => setOpen(false)}
                          className="grid size-24 shrink-0 place-items-center rounded-2xl p-1.5"
                          style={{ background: product.tint }}
                        >
                          <ProductImage product={product} size="thumb" className="h-full w-full object-contain" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="eyebrow text-[10px] text-ink-mute">{product.format}</p>
                              <Link
                                to={`/product/${slug}`}
                                onClick={() => setOpen(false)}
                                className="mt-0.5 block truncate font-display text-lg leading-tight hover:text-rose"
                              >
                                {product.name}
                              </Link>
                              <p className="text-xs text-ink-mute">{product.size}</p>
                            </div>
                            <p className="font-bold tabular-nums">{formatPrice(product.price * qty)}</p>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <QuantityStepper size="sm" value={qty} onChange={(v) => setQty(slug, v)} />
                            <button
                              type="button"
                              onClick={() => remove(slug)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-mute transition hover:text-rose"
                              aria-label={`Remove ${product.name} from bag`}
                            >
                              <Trash2 className="size-3.5" /> Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              {items.length > 0 && suggestions.length > 0 && (
                <div className="mb-4 mt-2 rounded-3xl bg-white p-4">
                  <p className="eyebrow text-ink-mute">Pairs beautifully with</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {suggestions.map((p) => (
                      <div key={p.slug} className="flex items-center gap-2.5">
                        <div className="grid size-14 shrink-0 place-items-center rounded-xl p-1" style={{ background: p.tint }}>
                          <ProductImage product={p} size="thumb" className="h-full w-full object-contain" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold">{p.name}</p>
                          <button
                            type="button"
                            onClick={() => add(p.slug, 1, { silent: true })}
                            className="text-xs font-bold text-rose hover:underline"
                          >
                            + Add · {formatPrice(p.price)}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-ink/8 px-6 pb-6 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-ink-soft">Subtotal</span>
                  <span className="font-display text-2xl tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs text-ink-mute">Delivery calculated at checkout.</p>
                <button
                  type="button"
                  className="btn btn-primary mt-4 w-full py-4 text-base"
                  onClick={() => {
                    setOpen(false)
                    navigate('/checkout')
                  }}
                >
                  Checkout <ArrowRight className="size-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
