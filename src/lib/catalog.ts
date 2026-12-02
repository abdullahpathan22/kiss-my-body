/**
 * Catalogue service.
 *
 * Everything the UI needs from "the backend" goes through this module, so the
 * static data can later be swapped for an Express/MongoDB API without touching
 * any component — just replace these functions with fetch() calls.
 */
import { useShop } from '@/store/shop'
import { collections, collectionBySlug, categories, categoryBySlug, TYPE_LABEL } from '@/data/collections'
import type { Category, CollectionSlug, Product, ScentFamily } from '@/data/types'

export { collections, collectionBySlug, categories, categoryBySlug, TYPE_LABEL }

/**
 * Products come from the shop store (seeded from src/data/products.ts and
 * editable in the admin panel at /admin), so admin changes show on the site.
 */
const all = () => useShop.getState().products
let cache: { list: Product[]; map: Map<string, Product> } | undefined
const bySlug = () => {
  const list = all()
  if (cache?.list !== list) cache = { list, map: new Map(list.map((p) => [p.slug, p])) }
  return cache.map
}

export const getAllProducts = () => all()

export const getProduct = (slug: string | undefined) => (slug ? bySlug().get(slug) : undefined)

export const getProductsByCollection = (slug: CollectionSlug) => all().filter((p) => p.collection === slug)

export const getProductsByCategory = (slug: Category) => all().filter((p) => p.category === slug)

/** Same scent, other formats (e.g. the lotion + gel for an EDT) */
export const getScentSiblings = (product: Product) =>
  all().filter((p) => p.scent === product.scent && p.slug !== product.slug)

/** Ordered shower gel → lotion → fragrance for a scent */
export const getRitual = (scentKey: string) => {
  const order: Category[] = ['shower-gel', 'perfume-lotion', 'eau-de-toilette', 'eau-de-parfum']
  return all()
    .filter((p) => p.scent === scentKey)
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
}

export const getRelated = (product: Product, limit = 4) => {
  const scored = all()
    .filter((p) => p.slug !== product.slug && p.scent !== product.scent)
    .map((p) => {
      let score = 0
      if (p.collection === product.collection) score += 3
      if (p.category === product.category) score += 2
      score += p.families.filter((f) => product.families.includes(f)).length
      return { p, score }
    })
    .sort((a, b) => b.score - a.score)
  return scored.slice(0, limit).map((s) => s.p)
}

export const getFeatured = () => all().filter((p) => p.badge === 'Bestseller' || p.badge === 'New')

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

export interface ProductQuery {
  /** 'fragrance' = eau de parfum + eau de toilette together */
  category?: Category | 'all' | 'fragrance'
  collection?: CollectionSlug | 'all'
  family?: ScentFamily | 'all'
  search?: string
  sort?: SortKey
}

const normalise = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, '')

export function queryProducts({ category = 'all', collection = 'all', family = 'all', search = '', sort = 'featured' }: ProductQuery) {
  const q = normalise(search.trim())
  let list = all().filter(
    (p) =>
      (category === 'all' ||
        (category === 'fragrance' ? p.category === 'eau-de-parfum' || p.category === 'eau-de-toilette' : p.category === category)) &&
      (collection === 'all' || p.collection === collection) &&
      (family === 'all' || p.families.includes(family)) &&
      (!q ||
        normalise(
          [p.name, p.format, p.vibe, ...(p.notes ?? []), collectionBySlug[p.collection].name, categoryBySlug[p.category].name].join(' '),
        ).includes(q)),
  )
  switch (sort) {
    case 'price-asc':
      list = [...list].sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      list = [...list].sort((a, b) => b.price - a.price)
      break
    case 'name':
      list = [...list].sort((a, b) => a.name.localeCompare(b.name))
      break
  }
  return list
}

export const scentFamilies: { slug: ScentFamily; name: string }[] = [
  { slug: 'sweet', name: 'Sweet' },
  { slug: 'fruity', name: 'Fruity' },
  { slug: 'floral', name: 'Floral' },
  { slug: 'warm', name: 'Warm' },
  { slug: 'woody', name: 'Woody' },
  { slug: 'fresh', name: 'Fresh' },
  { slug: 'musky', name: 'Musky' },
]
