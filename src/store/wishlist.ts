import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getProduct } from '@/lib/catalog'
import { toast } from './toast'

interface WishlistState {
  slugs: string[]
  toggle: (slug: string) => void
  has: (slug: string) => boolean
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) => {
        const product = getProduct(slug)
        if (!product) return
        const exists = get().slugs.includes(slug)
        set({ slugs: exists ? get().slugs.filter((s) => s !== slug) : [slug, ...get().slugs] })
        toast({
          title: exists ? 'Removed from wishlist' : 'Saved to wishlist',
          body: product.name,
          image: product.images.thumb[0],
          tint: product.tint,
        })
      },
      has: (slug) => get().slugs.includes(slug),
    }),
    {
      name: 'kmb-wishlist',
      merge: (persisted, current) => {
        const p = persisted as Partial<WishlistState> | undefined
        return { ...current, slugs: (p?.slugs ?? []).filter((s) => getProduct(s)) }
      },
    },
  ),
)
