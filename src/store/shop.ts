/**
 * The shop's "database": products, orders and coupons.
 *
 * Front-end only for now: everything is saved in the browser (localStorage), so
 * the admin panel at /admin and the storefront share it on the same device.
 * When a real backend exists, swap these actions for API calls.
 */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { products as seedProducts } from '@/data/products'
import type { Product } from '@/data/types'

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
export const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export interface OrderItem {
  slug: string
  name: string
  category: Product['category']
  price: number
  qty: number
}

export interface Order {
  id: string
  /** ISO timestamp */
  createdAt: string
  customer: { name: string; email: string; phone: string; address: string; city: string; state?: string; postcode: string }
  /** how the customer pays: cash on delivery or online (gateway) */
  payment?: 'cod' | 'online'
  items: OrderItem[]
  subtotal: number
  discount: number
  coupon?: string
  delivery: number
  total: number
  status: OrderStatus
  /** true for generated sample orders (Dashboard → "Load sample orders") */
  sample?: boolean
}

export interface Coupon {
  code: string
  type: 'percent' | 'flat'
  /** % off, or ₹ off */
  value: number
  /** minimum subtotal in ₹ (0 = none) */
  minOrder: number
  /** ISO date (yyyy-mm-dd) the coupon stops working, inclusive; empty = never */
  expires: string
  active: boolean
  uses: number
  createdAt: string
}

interface ShopState {
  products: Product[]
  orders: Order[]
  coupons: Coupon[]
  addProduct: (p: Product) => void
  updateProduct: (slug: string, p: Product) => void
  deleteProduct: (slug: string) => void
  resetProducts: () => void
  addOrder: (o: Order) => void
  setOrderStatus: (id: string, status: OrderStatus) => void
  deleteOrder: (id: string) => void
  loadSampleOrders: () => void
  clearSampleOrders: () => void
  saveCoupon: (c: Coupon, previousCode?: string) => void
  deleteCoupon: (code: string) => void
  redeemCoupon: (code: string) => void
}

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      products: seedProducts,
      orders: [],
      coupons: [],

      addProduct: (p) => set({ products: [p, ...get().products] }),
      updateProduct: (slug, p) => set({ products: get().products.map((x) => (x.slug === slug ? p : x)) }),
      deleteProduct: (slug) => set({ products: get().products.filter((x) => x.slug !== slug) }),
      resetProducts: () => set({ products: seedProducts }),

      addOrder: (o) => set({ orders: [o, ...get().orders] }),
      setOrderStatus: (id, status) => set({ orders: get().orders.map((o) => (o.id === id ? { ...o, status } : o)) }),
      deleteOrder: (id) => set({ orders: get().orders.filter((o) => o.id !== id) }),
      loadSampleOrders: () => set({ orders: [...get().orders.filter((o) => !o.sample), ...makeSampleOrders(get().products)].sort(byNewest) }),
      clearSampleOrders: () => set({ orders: get().orders.filter((o) => !o.sample) }),

      saveCoupon: (c, previousCode) => {
        const rest = get().coupons.filter((x) => x.code !== (previousCode ?? c.code))
        set({ coupons: [c, ...rest] })
      },
      deleteCoupon: (code) => set({ coupons: get().coupons.filter((c) => c.code !== code) }),
      redeemCoupon: (code) => set({ coupons: get().coupons.map((c) => (c.code === code ? { ...c, uses: c.uses + 1 } : c)) }),
    }),
    { name: 'kmb-shop', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)

const byNewest = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt)

/* ───────────────────────────── coupons ───────────────────────────── */

/** Checks a code against the current coupons for a given subtotal. */
export function checkCoupon(code: string, subtotal: number): { coupon: Coupon; discount: number } | { error: string } {
  const c = useShop.getState().coupons.find((x) => x.code === code.trim().toUpperCase())
  if (!c || !c.active) return { error: 'That code isn’t valid.' }
  if (c.expires && new Date(`${c.expires}T23:59:59`) < new Date()) return { error: 'That code has expired.' }
  if (subtotal < c.minOrder) return { error: `Spend ₹${c.minOrder} or more to use this code.` }
  const discount = c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal)
  return { coupon: c, discount }
}

export const randomCode = () => {
  const words = ['KISS', 'SWEET', 'CRUSH', 'LOVE', 'SPRITZ', 'BLUSH']
  return `${words[Math.floor(Math.random() * words.length)]}${Math.floor(10 + Math.random() * 90)}`
}

export const newOrderId = () => `KMB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

/* ─────────────────────────── sample orders ─────────────────────────── */

/**
 * Clearly-labelled SAMPLE orders so the dashboard charts have something to
 * show before real orders come in. Each one is flagged `sample: true` and can
 * be removed in one click.
 */
function makeSampleOrders(products: Product[]): Order[] {
  const names = ['Aanya', 'Riya', 'Meera', 'Ishita', 'Sara', 'Tanvi', 'Neha', 'Kavya', 'Diya', 'Pooja']
  const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Jaipur']
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
  const out: Order[] = []
  const now = Date.now()
  for (let i = 0; i < 70; i++) {
    const daysAgo = Math.floor(rnd() * rnd() * 90)
    const created = new Date(now - daysAgo * 86400000 - Math.floor(rnd() * 86400000))
    const items: OrderItem[] = []
    const n = 1 + Math.floor(rnd() * 3)
    for (let k = 0; k < n; k++) {
      const p = pick(products)
      if (items.some((x) => x.slug === p.slug)) continue
      items.push({ slug: p.slug, name: p.name, category: p.category, price: p.price, qty: 1 + Math.floor(rnd() * 2) })
    }
    const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0)
    const delivery = subtotal >= 999 ? 0 : 50
    const status: OrderStatus = daysAgo > 10 ? (rnd() < 0.08 ? 'cancelled' : 'delivered') : daysAgo > 4 ? 'shipped' : rnd() < 0.5 ? 'processing' : 'pending'
    const name = pick(names)
    out.push({
      id: `SAMPLE-${(1000 + i).toString(36).toUpperCase()}`,
      createdAt: created.toISOString(),
      customer: { name: `${name} (sample)`, email: `${name.toLowerCase()}@example.com`, phone: '+91 00000 00000', address: 'Sample address', city: pick(cities), postcode: '400001' },
      items,
      subtotal,
      discount: 0,
      delivery,
      total: subtotal + delivery,
      status,
      sample: true,
    })
  }
  return out
}
