import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Lock, ShoppingBag, Trash2 } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useCart, useCartTotals } from '@/store/cart'
import { ProductImage } from '@/components/ui/ProductImage'
import { QuantityStepper } from '@/components/product/QuantityStepper'
import { formatPrice, PAYMENTS } from '@/config'
import { INDIAN_STATES } from '@/data/indianStates'
import { checkCoupon, newOrderId, useShop } from '@/store/shop'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const EASE = [0.16, 1, 0.3, 1] as const

interface FormState {
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  postcode: string
  delivery: 'standard' | 'express'
  payment: 'cod' | 'online'
  note: string
}

type Errors = Partial<Record<keyof FormState, string>>

const EXPRESS_FEE = 80

function validate(f: FormState): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Please enter a valid email.'
  // Indian mobile: 10 digits starting 6–9, optionally with +91 / 0 in front
  if (!/^(\+?91|0)?[6-9]\d{9}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Please enter a 10-digit mobile number.'
  if (f.address.trim().length < 5) e.address = 'Please enter your street address.'
  if (f.city.trim().length < 2) e.city = 'Please enter your city.'
  if (!f.state) e.state = 'Please choose your state.'
  if (!/^\d{6}$/.test(f.postcode.trim())) e.postcode = 'PIN code should be 6 digits.'
  return e
}

/**
 * Checkout: contact, delivery address (with State, Indian PIN and mobile checks),
 * delivery method and payment. Cash on delivery places the order straight away;
 * online payment appears once PAYMENTS.online is switched on (src/config.ts).
 */
export function CheckoutPage() {
  useDocumentTitle('Checkout')
  const { items, subtotal, shipping, count } = useCartTotals()
  const setQty = useCart((s) => s.setQty)
  const remove = useCart((s) => s.remove)
  const clear = useCart((s) => s.clear)
  const [form, setForm] = useState<FormState>({ name: '', email: '', phone: '', address: '', city: '', state: '', postcode: '', delivery: 'standard', payment: 'cod', note: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState<{ id: string; total: number; email: string; payment: 'cod' | 'online' } | null>(null)
  const addOrder = useShop((s) => s.addOrder)
  const redeemCoupon = useShop((s) => s.redeemCoupon)
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState<string | null>(null)
  const [codeError, setCodeError] = useState('')

  // re-check the applied coupon whenever the bag changes (min order, expiry…)
  const couponCheck = applied ? checkCoupon(applied, subtotal) : null
  const discount = couponCheck && 'discount' in couponCheck ? couponCheck.discount : 0
  const deliveryFee = form.delivery === 'express' ? EXPRESS_FEE : shipping
  const total = subtotal - discount + deliveryFee

  const applyCode = () => {
    const r = checkCoupon(code, subtotal)
    if ('error' in r) {
      setCodeError(r.error)
      setApplied(null)
    } else {
      setCodeError('')
      setApplied(r.coupon.code)
    }
  }

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0]
      document.getElementById(`co-${first}`)?.focus()
      return
    }
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 1100))
    const id = newOrderId()
    const usedCoupon = discount > 0 ? applied ?? undefined : undefined
    // saved to the shop's orders, so it shows up in the admin panel (/admin/orders)
    addOrder({
      id,
      createdAt: new Date().toISOString(),
      customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim(), city: form.city.trim(), state: form.state, postcode: form.postcode.trim() },
      payment: form.payment,
      items: items.map(({ product, qty }) => ({ slug: product.slug, name: product.name, category: product.category, price: product.price, qty })),
      subtotal,
      discount,
      coupon: usedCoupon,
      delivery: deliveryFee,
      total,
      status: 'pending',
    })
    if (usedCoupon) redeemCoupon(usedCoupon)
    setOrder({ id, total, email: form.email, payment: form.payment })
    clear()
    setSubmitting(false)
    window.scrollTo({ top: 0 })
  }

  if (order) {
    return (
      <section className="container-x flex min-h-[90vh] items-center justify-center pb-20 pt-12">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="max-w-xl text-center">
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
            className="mx-auto grid size-24 place-items-center rounded-full bg-rose text-white"
          >
            <Check className="size-10" strokeWidth={3} />
          </motion.div>
          <p className="eyebrow mt-8 text-ink-mute">Order {order.id}</p>
          <h1 className="mt-3 font-display text-[clamp(44px,7vw,96px)] font-medium leading-[0.9]">
            Sealed with a <span className="text-rose">kiss.</span>
          </h1>
          <p className="mt-5 text-lg text-ink-soft">
            Thank you! We’ve received your order of <b>{formatPrice(order.total)}</b>.
            {order.payment === 'cod' ? ' Please keep the amount ready to pay in cash when it arrives.' : ''} We’ll email updates to <b>{order.email}</b>.
          </p>
          <Link to="/shop" className="btn btn-primary mt-8 px-8 py-4">
            Keep shopping <ArrowRight className="size-4" />
          </Link>
        </motion.div>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className="container-x flex min-h-[80vh] flex-col items-center justify-center pb-20 pt-12 text-center">
        <div className="grid size-24 place-items-center rounded-full border border-ink/10 bg-white">
          <ShoppingBag className="size-10 text-rose" />
        </div>
        <h1 className="mt-6 font-display text-5xl">Your bag is empty.</h1>
        <p className="mt-3 text-ink-soft">Add a scent or two and come back to check out.</p>
        <Link to="/shop" className="btn btn-primary mt-8 px-8 py-4">
          Shop now <ArrowRight className="size-4" />
        </Link>
      </section>
    )
  }

  return (
    <div className="container-x pb-24 pt-12 md:pt-16">
      <h1 className="font-display text-[clamp(48px,7vw,110px)] font-medium leading-[0.9]">Checkout</h1>
      <form onSubmit={placeOrder} noValidate className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          <Fieldset title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Full name" error={errors.name} className="sm:col-span-2">
                <input id="co-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input id="co-email" type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} />
              </Field>
              <Field id="phone" label="Mobile number" error={errors.phone}>
                <input id="co-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} />
              </Field>
            </div>
          </Fieldset>

          <Fieldset title="Delivery address">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="address" label="Street address" error={errors.address} className="sm:col-span-2">
                <input id="co-address" className="input" autoComplete="street-address" value={form.address} onChange={(e) => set('address', e.target.value)} aria-invalid={!!errors.address} />
              </Field>
              <Field id="city" label="City" error={errors.city}>
                <input id="co-city" className="input" autoComplete="address-level2" value={form.city} onChange={(e) => set('city', e.target.value)} aria-invalid={!!errors.city} />
              </Field>
              <Field id="state" label="State" error={errors.state}>
                <select id="co-state" className="input" autoComplete="address-level1" value={form.state} onChange={(e) => set('state', e.target.value)} aria-invalid={!!errors.state}>
                  <option value="">Choose state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="postcode" label="PIN code" error={errors.postcode}>
                <input id="co-postcode" inputMode="numeric" className="input" autoComplete="postal-code" value={form.postcode} onChange={(e) => set('postcode', e.target.value)} aria-invalid={!!errors.postcode} />
              </Field>
              <Field id="note" label="Delivery note (optional)" className="sm:col-span-2">
                <textarea id="co-note" rows={3} className="input resize-none" value={form.note} onChange={(e) => set('note', e.target.value)} />
              </Field>
            </div>
          </Fieldset>

          <Fieldset title="Delivery method">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
              {[
                { k: 'standard' as const, t: 'Standard', d: '2–4 business days', p: shipping === 0 ? 'Free' : formatPrice(shipping) },
                { k: 'express' as const, t: 'Express', d: 'Next business day', p: formatPrice(EXPRESS_FEE) },
              ].map((o) => (
                <label
                  key={o.k}
                  className={`relative flex cursor-pointer items-center justify-between rounded-2xl border-2 bg-white p-5 transition ${form.delivery === o.k ? 'border-ink' : 'border-transparent hover:border-ink/20'}`}
                >
                  <input type="radio" name="delivery" value={o.k} checked={form.delivery === o.k} onChange={() => set('delivery', o.k)} className="sr-only" />
                  <span>
                    <span className="block font-bold">{o.t}</span>
                    <span className="text-sm text-ink-mute">{o.d}</span>
                  </span>
                  <span className="font-bold">{o.p}</span>
                </label>
              ))}
            </div>
          </Fieldset>

          <Fieldset title="Payment">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {[
                { k: 'cod' as const, t: 'Cash on delivery', d: 'Pay in cash when your order arrives', on: PAYMENTS.cod },
                { k: 'online' as const, t: 'Pay online', d: PAYMENTS.online ? 'UPI, cards or net banking' : 'UPI, cards and net banking: coming soon', on: PAYMENTS.online },
              ].map((o) => (
                <label
                  key={o.k}
                  className={`relative flex items-center justify-between rounded-2xl border-2 bg-white p-5 transition ${
                    !o.on ? 'cursor-not-allowed border-ink/10 opacity-60' : form.payment === o.k ? 'cursor-pointer border-ink' : 'cursor-pointer border-ink/10 hover:border-ink/30'
                  }`}
                >
                  <input type="radio" name="payment" value={o.k} disabled={!o.on} checked={form.payment === o.k} onChange={() => set('payment', o.k)} className="sr-only" />
                  <span>
                    <span className="block font-bold">{o.t}</span>
                    <span className="text-sm text-ink-mute">{o.d}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 text-sm text-ink-mute">
              <Lock className="size-4" /> We never ask for card details on this page.
            </p>
          </Fieldset>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-[32px] bg-white p-6 lg:sticky lg:top-28">
            <p className="font-display text-2xl">
              Order summary <span className="font-sans text-sm text-ink-mute">({count})</span>
            </p>
            <ul className="mt-4 max-h-[42vh] divide-y divide-ink/8 overflow-y-auto pr-1" data-lenis-prevent>
              <AnimatePresence initial={false}>
                {items.map(({ product, qty, slug }) => (
                  <motion.li key={slug} layout exit={{ opacity: 0, height: 0 }} className="flex gap-3 overflow-hidden py-3">
                    <div className="grid size-16 shrink-0 place-items-center rounded-xl p-1" style={{ background: product.tint }}>
                      <ProductImage product={product} size="thumb" className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{product.name}</p>
                      <p className="truncate text-xs text-ink-mute">
                        {product.format} · {product.size}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <QuantityStepper size="sm" value={qty} onChange={(v) => setQty(slug, v)} />
                        <button type="button" onClick={() => remove(slug)} aria-label={`Remove ${product.name}`} className="text-ink-mute hover:text-rose">
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-bold tabular-nums">{formatPrice(product.price * qty)}</p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {/* coupon code */}
            <div className="mt-4 border-t border-ink/8 pt-4">
              <div className="flex gap-2">
                <label htmlFor="co-coupon" className="sr-only">
                  Coupon code
                </label>
                <input
                  id="co-coupon"
                  className="input flex-1 uppercase"
                  placeholder="Coupon code"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value)
                    setCodeError('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      applyCode()
                    }
                  }}
                />
                <button type="button" onClick={applyCode} disabled={!code.trim()} className="btn border border-ink/15 px-5 disabled:opacity-50">
                  Apply
                </button>
              </div>
              {codeError && <p className="mt-1.5 text-sm font-semibold text-rose" role="alert">{codeError}</p>}
              {couponCheck && 'error' in couponCheck && <p className="mt-1.5 text-sm font-semibold text-rose" role="alert">{couponCheck.error}</p>}
              {discount > 0 && (
                <p className="mt-1.5 flex items-center justify-between text-sm font-semibold text-rose-deep">
                  {applied} applied
                  <button type="button" onClick={() => setApplied(null)} className="text-xs text-ink-mute underline">
                    Remove
                  </button>
                </p>
              )}
            </div>
            <dl className="mt-4 space-y-2 border-t border-ink/8 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-semibold tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Discount ({applied})</dt>
                  <dd className="font-semibold tabular-nums text-rose-deep">−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-soft">Delivery</dt>
                <dd className="font-semibold tabular-nums">{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-ink/8 pt-3">
                <dt className="font-bold">Total</dt>
                <dd className="font-display text-3xl tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>
            <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full py-4 text-base disabled:opacity-70">
              {submitting ? (
                <>
                  <motion.span className="size-4 rounded-full border-2 border-white border-t-transparent" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
                  Placing order…
                </>
              ) : (
                <>
                  Place order — {formatPrice(total)} <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  )
}

function Fieldset({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="font-display text-3xl">{title}</legend>
      <div className="mt-5">{children}</div>
    </fieldset>
  )
}

function Field({ id, label, error, className, children }: { id: string; label: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={`co-${id}`} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-sm font-semibold text-rose" role="alert">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
