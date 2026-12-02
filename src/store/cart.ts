import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { getProduct } from '@/lib/catalog'
import { STORE } from '@/config'
import { toast } from './toast'

export interface CartLine {
  slug: string
  qty: number
}

interface CartState {
  lines: CartLine[]
  open: boolean
  add: (slug: string, qty?: number, opts?: { silent?: boolean; openDrawer?: boolean }) => void
  addMany: (slugs: string[]) => void
  setQty: (slug: string, qty: number) => void
  remove: (slug: string) => void
  clear: () => void
  setOpen: (open: boolean) => void
}

const MAX_QTY = 10

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      add: (slug, qty = 1, opts = {}) => {
        const product = getProduct(slug)
        if (!product) return
        const lines = [...get().lines]
        const existing = lines.find((l) => l.slug === slug)
        if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty)
        else lines.unshift({ slug, qty: Math.min(MAX_QTY, qty) })
        set({ lines: lines.map((l) => ({ ...l })), open: opts.openDrawer ?? get().open })
        if (!opts.silent) toast({ title: 'Added to bag', body: `${product.name} · ${product.format}`, image: product.images.thumb[0], tint: product.tint })
      },
      addMany: (slugs) => {
        // The bag drawer opens, which is confirmation enough — no toast needed
        slugs.forEach((s) => get().add(s, 1, { silent: true }))
        set({ open: true })
      },
      setQty: (slug, qty) =>
        set({
          lines: get()
            .lines.map((l) => (l.slug === slug ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)),
        }),
      remove: (slug) => set({ lines: get().lines.filter((l) => l.slug !== slug) }),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: 'kmb-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      // Drop lines whose product no longer exists
      merge: (persisted, current) => {
        const p = persisted as Partial<CartState> | undefined
        return { ...current, lines: (p?.lines ?? []).filter((l) => getProduct(l.slug)) }
      },
    },
  ),
)

/** Derived totals */
export function useCartTotals() {
  const lines = useCart((s) => s.lines)
  const items = lines
    .map((l) => ({ ...l, product: getProduct(l.slug)! }))
    .filter((l) => l.product)
  const count = items.reduce((n, l) => n + l.qty, 0)
  const subtotal = items.reduce((n, l) => n + l.qty * l.product.price, 0)
  const freeShipping = subtotal >= STORE.freeShippingThreshold
  const shipping = subtotal === 0 || freeShipping ? 0 : STORE.shippingFee
  const remainingForFree = Math.max(0, STORE.freeShippingThreshold - subtotal)
  return { items, count, subtotal, shipping, total: subtotal + shipping, freeShipping, remainingForFree }
}
