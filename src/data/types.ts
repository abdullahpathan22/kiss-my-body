import type { ProductImageSet } from './images.generated'

export type Category = 'eau-de-parfum' | 'eau-de-toilette' | 'perfume-lotion' | 'shower-gel'

export type CollectionSlug = 'back-to-the-future' | 'sexilicious' | 'gourmand' | 'signature' | 'mood'

export type ScentFamily = 'sweet' | 'fruity' | 'floral' | 'woody' | 'fresh' | 'musky' | 'warm'

export type Badge = 'New' | 'Bestseller' | 'Limited'

export interface Product {
  slug: string
  /** Display name, e.g. "Crazy in Love" */
  name: string
  /** Shared scent key used to group a scent across formats (EDT + lotion + gel) */
  scent: string
  category: Category
  collection: CollectionSlug
  /** Short format label shown on cards, e.g. "Perfume Lotion" */
  format: string
  size: string
  /** Price in the store currency (see src/config.ts) */
  price: number
  notes?: string[]
  vibe: string
  description: string
  highlights: string[]
  actives?: string[]
  families: ScentFamily[]
  /** Brand accent for this scent */
  accent: string
  /** Soft tint used behind the packshot */
  tint: string
  badge?: Badge
  images: ProductImageSet
}

export interface Collection {
  slug: CollectionSlug
  name: string
  kicker: string
  tagline: string
  description: string
  accent: string
  tint: string
  /** Hero product used to represent the collection */
  hero: string
  dark?: boolean
}

export interface CategoryInfo {
  slug: Category
  name: string
  plural: string
  blurb: string
}
