import type { CategoryInfo, Collection, CollectionSlug } from './types'

export const collections: Collection[] = [
  {
    slug: 'sexilicious',
    name: 'The Sexilicious Collection',
    kicker: 'Eau de Parfum · 50 ml',
    tagline: 'Dangerously delicious.',
    description:
      'Three candy-coated eaux de parfum in jewel-toned glass. Sweet on the surface, a little wicked underneath — made to be layered, gifted and worn loud.',
    accent: '#E5245E',
    tint: '#FFFFFF',
    hero: 'candy-lust',
  },
  {
    slug: 'back-to-the-future',
    name: 'Back to the Future',
    kicker: 'Eau de Parfum · 50 ml',
    tagline: 'Made of the past. Born for the future.',
    description:
      'Four holographic eaux de parfum built on woods, resins and skin musks. Grown-up, gender-fluid and unapologetically bold.',
    accent: '#1B1320',
    tint: '#FFFFFF',
    hero: 'dare-and-desire',
  },
  {
    slug: 'gourmand',
    name: 'The Gourmand Edit',
    kicker: 'EDT · Lotion · Shower Gel',
    tagline: 'Dessert, but make it skincare.',
    description:
      'Apple Sherbet, Caramel Creamy and Sundae Whip — edible-smelling scents with Bright & Shine body care packed with glutathione, hyaluron and collagen.',
    accent: '#E0434F',
    tint: '#FFFFFF',
    hero: 'apple-sherbet-edt',
  },
  {
    slug: 'signature',
    name: 'Signature Scents',
    kicker: 'EDT · Lotion · Shower Gel',
    tagline: 'Your scent, from shower to spritz.',
    description:
      'Crazy in Love, Sweet Vanilla Cotton, Lost in Paradise and Sweet Poison — each one in a perfume shower gel, a Bright & Dewy perfume lotion and an eau de toilette.',
    accent: '#E8197A',
    tint: '#FFFFFF',
    hero: 'crazy-in-love-edt',
  },
  {
    slug: 'mood',
    name: 'Mood Mists',
    kicker: 'Eau de Toilette · 88 ml',
    tagline: 'Pick a feeling. Spray it on.',
    description:
      'Boom Boom Girl, Kiss Me Harder and Love Me More — flirty, sparkly eaux de toilette for every kind of main-character energy.',
    accent: '#7B5CD6',
    tint: '#FFFFFF',
    hero: 'kiss-me-harder',
  },
]

export const collectionBySlug = Object.fromEntries(collections.map((c) => [c.slug, c])) as Record<
  CollectionSlug,
  Collection
>

/** One-word type label shown on product cards, so same-name products (EDT / lotion / gel) never get mixed up */
export const TYPE_LABEL: Record<CategoryInfo['slug'], string> = {
  'eau-de-parfum': 'Perfume',
  'eau-de-toilette': 'Perfume',
  'perfume-lotion': 'Lotion',
  'shower-gel': 'Shower gel',
}

export const categories: CategoryInfo[] = [
  {
    slug: 'eau-de-parfum',
    name: 'Eau de Parfum',
    plural: 'Eaux de Parfum',
    blurb: 'Our most concentrated scents. Long-wearing and made to linger.',
  },
  {
    slug: 'eau-de-toilette',
    name: 'Eau de Toilette',
    plural: 'Eaux de Toilette',
    blurb: 'Light, bright and easy to re-spritz all day.',
  },
  {
    slug: 'perfume-lotion',
    name: 'Perfume Lotion',
    plural: 'Perfume Lotions',
    blurb: 'Body lotion that smells like your favourite perfume and cares for skin.',
  },
  {
    slug: 'shower-gel',
    name: 'Perfume Shower Gel',
    plural: 'Shower Gels',
    blurb: 'Start the scent in the shower. Cleanses, brightens and moisturises.',
  },
]

export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c])) as Record<
  CategoryInfo['slug'],
  CategoryInfo
>
