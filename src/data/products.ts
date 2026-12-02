/**
 * Product catalogue.
 *
 * Names, scent notes, sizes and actives are taken from the packaging.
 * ⚠️ PRICES ARE PLACEHOLDERS — replace them with your real retail prices.
 */
import { productImages, type ImageSlug } from './images.generated'
import type { Badge, Category, CollectionSlug, Product, ScentFamily } from './types'

interface Scent {
  key: string
  name: string
  notes?: string[]
  vibe: string
  story: string
  families: ScentFamily[]
  accent: string
  tint: string
}

/* ───────────────────────────── Scents ───────────────────────────── */

const S = {
  crazyInLove: {
    key: 'crazy-in-love',
    name: 'Crazy in Love',
    notes: ['Red Berries', 'Rose', 'Amber'],
    vibe: 'Sparkling · Fruity · Sassy',
    story: 'A burst of juicy red berries over a velvety rose, settling into warm amber. Sparkling, fruity and full of sassy-girl energy.',
    families: ['fruity', 'floral', 'warm'],
    accent: '#E8197A',
    tint: '#FFE1EE',
  },
  sweetVanillaCotton: {
    key: 'sweet-vanilla-cotton',
    name: 'Sweet Vanilla Cotton',
    notes: ['Coconut', 'Caramel', 'Vanilla'],
    vibe: 'Creamy · Soft · Charming',
    story: 'Creamy coconut and golden caramel wrapped in a soft cloud of vanilla. Sweet, cosy and made for your charming-princess days.',
    families: ['sweet', 'warm'],
    accent: '#EE6A73',
    tint: '#FFEAE6',
  },
  lostInParadise: {
    key: 'lost-in-paradise',
    name: 'Lost in Paradise',
    notes: ['Apple', 'Rose', 'Vanilla'],
    vibe: 'Tropical · Dreamy · Free',
    story: 'Crisp apple and dewy rose drifting over a warm vanilla shore. A holiday-in-a-bottle scent for daydreamers.',
    families: ['fruity', 'floral', 'sweet'],
    accent: '#8B2BE2',
    tint: '#F1E5FF',
  },
  sweetPoison: {
    key: 'sweet-poison',
    name: 'Sweet Poison',
    notes: ['Peach', 'Rose', 'Musky'],
    vibe: 'Floral · Musky · Seductive',
    story: 'Ripe peach and lush rose sink into a skin-close musk. Floral, musky and quietly irresistible — a sexy-queen signature.',
    families: ['floral', 'musky', 'fruity'],
    accent: '#5B2BC9',
    tint: '#ECE6FF',
  },
  appleSherbet: {
    key: 'apple-sherbet',
    name: 'Apple Sherbet',
    notes: ['Candy Apple', 'Raspberry', 'Whip Cream'],
    vibe: 'Tangy · Sugary · Playful',
    story: 'Glossy candy apple and tart raspberry swirled with fluffy whipped cream. Like your favourite sherbet, minus the brain-freeze.',
    families: ['sweet', 'fruity'],
    accent: '#E0434F',
    tint: '#FFE8E6',
  },
  caramelCreamy: {
    key: 'caramel-creamy',
    name: 'Caramel Creamy',
    notes: ['Caramel', 'Amber', 'Woody'],
    vibe: 'Golden · Cosy · Indulgent',
    story: 'Buttery caramel melting into glowing amber and soft woods. Warm, golden and impossible not to lean in for.',
    families: ['sweet', 'warm', 'woody'],
    accent: '#C46A24',
    tint: '#FDEEDF',
  },
  sundaeWhip: {
    key: 'sundae-whip',
    name: 'Sundae Whip',
    notes: ['Tropical Fruit', 'Lavender', 'Vanilla'],
    vibe: 'Dreamy · Fruity · Fresh',
    story: 'Tropical fruit and a breath of lavender folded into creamy vanilla. A dreamy, pastel-purple treat.',
    families: ['sweet', 'fruity', 'fresh'],
    accent: '#7D5CCB',
    tint: '#EFE9FB',
  },
  boomBoomGirl: {
    key: 'boom-boom-girl',
    name: 'Boom Boom Girl',
    notes: ['Grapefruit', 'Hyacinth', 'Musk'],
    vibe: 'Zesty · Bubbly · Bold',
    story: 'Sparkling grapefruit pops against green hyacinth on a clean musk base. Loud, bubbly, unforgettable.',
    families: ['fresh', 'floral', 'musky'],
    accent: '#EC3F8E',
    tint: '#FFE5F0',
  },
  kissMeHarder: {
    key: 'kiss-me-harder',
    name: 'Kiss Me Harder',
    notes: ['Pink Pepper', 'Orange Blossom', 'Caramel'],
    vibe: 'Spicy · Sweet · Daring',
    story: 'A flick of pink pepper, a bouquet of orange blossom and a caramel finish that lingers like a stolen kiss.',
    families: ['floral', 'warm', 'sweet'],
    accent: '#7B5CD6',
    tint: '#ECE7FC',
  },
  loveMeMore: {
    key: 'love-me-more',
    name: 'Love Me More',
    notes: ['Geranium', 'Tuberose', 'Vanilla'],
    vibe: 'Romantic · Floral · Tender',
    story: 'Rosy geranium and creamy tuberose melt into soft vanilla. Romantic, tender and endlessly wearable.',
    families: ['floral', 'sweet'],
    accent: '#E93C93',
    tint: '#FFE4F1',
  },
  dareAndDesire: {
    key: 'dare-and-desire',
    name: 'Dare and Desire',
    notes: ['Sandalwood', 'Cedarwood', 'Leather'],
    vibe: 'Woody · Smoky · Magnetic',
    story: 'Challenge every doubt. Velvety sandalwood meets rich cedarwood and supple leather for a deep, magnetic trail that’s hard to resist.',
    families: ['woody', 'warm'],
    accent: '#2A1B2E',
    tint: '#ECE5F4',
  },
  nudeAndNaked: {
    key: 'nude-and-naked-intense',
    name: 'Nude and Naked Intense',
    notes: ['Citrus', 'Ambrette', 'Musk'],
    vibe: 'Clean · Skin-like · Alluring',
    story: 'Bare and unfiltered. Crisp citrus freshness entwined with ambrette and musk — a mysterious, effortless allure with nothing to hide.',
    families: ['musky', 'fresh'],
    accent: '#B4536F',
    tint: '#F7E6EC',
  },
  soulAndSun: {
    key: 'soul-and-sun',
    name: 'Soul and Sun',
    notes: ['Clementine', 'Star Anise', 'Vetiver'],
    vibe: 'Radiant · Spicy · Uplifting',
    story: 'A warm embrace of sunlight: vibrant clementine meets the depth of star anise and vetiver. Radiating positivity wherever you go.',
    families: ['fresh', 'woody'],
    accent: '#D07A1E',
    tint: '#FBEEDC',
  },
  wildAndFree: {
    key: 'wild-and-free',
    name: 'Wild and Free',
    notes: ['Bergamot', 'Incense', 'Sandalwood'],
    vibe: 'Untamed · Resinous · Free-spirited',
    story: 'Untamed and free-spirited. Fresh bergamot and juniper blend with the soft warmth of incense and sandalwood.',
    families: ['woody', 'fresh'],
    accent: '#3D5A4E',
    tint: '#E5EFEA',
  },
  candyLust: {
    key: 'candy-lust',
    name: 'Candy Lust',
    vibe: 'Sugary · Flirty · Irresistible',
    story: 'The pink one. A sugar-rush of a scent in rosy glass — sweet, flirty and dangerously moreish.',
    families: ['sweet', 'fruity'],
    accent: '#E5245E',
    tint: '#FFE3EB',
  },
  gelatoKiss: {
    key: 'gelato-kiss',
    name: 'Gelato Kiss',
    vibe: 'Cool · Creamy · Playful',
    story: 'The mint-green one. Cool, creamy and playful — like a scoop of gelato on the first warm day of the year.',
    families: ['sweet', 'fresh'],
    accent: '#16A07A',
    tint: '#DFF5EC',
  },
  vanillaDanger: {
    key: 'vanilla-danger',
    name: 'Vanilla Danger',
    vibe: 'Warm · Golden · Daring',
    story: 'The golden one. A warm, glowing vanilla with a daring edge — comfort scent turned up to trouble.',
    families: ['sweet', 'warm'],
    accent: '#E28A1E',
    tint: '#FFF0DB',
  },
} satisfies Record<string, Scent>

/* ───────────────────────────── Formats ──────────────────────────── */

interface Format {
  category: Category
  format: string
  size: string
  price: number
  highlights: string[]
  actives?: string[]
}

const F = {
  btf: {
    category: 'eau-de-parfum',
    format: 'Eau de Parfum',
    size: '50 ml',
    price: 890,
    highlights: ['Eau de Parfum concentration', 'Holographic gift box', 'Spray on pulse points morning & evening'],
  },
  sexilicious: {
    category: 'eau-de-parfum',
    format: 'Eau de Parfum',
    size: '50 ml',
    price: 790,
    highlights: ['Eau de Parfum concentration', 'Jewel-toned glass bottle', 'Gift-ready Sexilicious box'],
  },
  gourmandEdt: {
    category: 'eau-de-toilette',
    format: 'Eau de Toilette',
    size: '88 ml',
    price: 349,
    highlights: ['Generous 88 ml bottle', 'Light, re-sprayable all day', 'Layers with the matching lotion'],
  },
  moodEdt: {
    category: 'eau-de-toilette',
    format: 'Eau de Toilette',
    size: '88 ml',
    price: 349,
    highlights: ['Generous 88 ml bottle', 'Light, re-sprayable all day', 'Made in Thailand'],
  },
  signatureEdt: {
    category: 'eau-de-toilette',
    format: 'Eau de Toilette',
    size: '80 ml',
    price: 299,
    highlights: ['80 ml signature bottle', 'Matches the lotion & shower gel', 'Made in Thailand'],
  },
  brightShineLotion: {
    category: 'perfume-lotion',
    format: 'Bright & Shine Perfume Lotion',
    size: '200 g',
    price: 199,
    actives: ['Glutathione', '8X Hyaluron', 'Collagen', 'Vitamin Complex'],
    highlights: ['Perfume-grade scent on skin', 'Brightening & hydrating care', 'Fast-absorbing, non-sticky'],
  },
  brightDewyLotion: {
    category: 'perfume-lotion',
    format: 'Bright & Dewy Perfume Lotion',
    size: '200 g',
    price: 189,
    actives: ['Niacinamide', 'Glutathione', 'Collagen'],
    highlights: ['Perfume-grade scent on skin', 'Dewy, glowing finish', 'Fast-absorbing, non-sticky'],
  },
  gourmandGel: {
    category: 'shower-gel',
    format: 'Perfume Shower Gel',
    size: '380 ml',
    price: 229,
    actives: ['AHA Mix Fruits', '16X Hyaluron', 'Micellar Technology'],
    highlights: ['Brightening & moisturising', 'Rich, fragrant lather', 'Big 380 ml pump bottle'],
  },
  passionateGel: {
    category: 'shower-gel',
    format: 'Perfume Shower Gel',
    size: '380 ml',
    price: 219,
    actives: ['AHA', 'Niacinamide', '16X Hyaluron'],
    highlights: ['Leaves skin softly scented', 'Rich, fragrant lather', 'Big 380 ml pump bottle'],
  },
} satisfies Record<string, Format>

/* ───────────────────────────── Builder ──────────────────────────── */

function make(
  slug: ImageSlug,
  scent: Scent,
  format: Format,
  collection: CollectionSlug,
  badge?: Badge,
): Product {
  return {
    slug,
    name: scent.name,
    scent: scent.key,
    category: format.category,
    collection,
    format: format.format,
    size: format.size,
    price: format.price,
    notes: scent.notes,
    vibe: scent.vibe,
    description: scent.story,
    highlights: format.highlights,
    actives: format.actives,
    families: scent.families,
    accent: scent.accent,
    // All surfaces are white; scent.tint is kept in the data in case you want colour back
    tint: '#FFFFFF',
    badge,
    images: productImages[slug],
  }
}

export const products: Product[] = [
  // The Sexilicious Collection
  make('candy-lust', S.candyLust, F.sexilicious, 'sexilicious', 'New'),
  make('gelato-kiss', S.gelatoKiss, F.sexilicious, 'sexilicious', 'New'),
  make('vanilla-danger', S.vanillaDanger, F.sexilicious, 'sexilicious', 'New'),

  // Back to the Future
  make('dare-and-desire', S.dareAndDesire, F.btf, 'back-to-the-future', 'Limited'),
  make('nude-and-naked-intense', S.nudeAndNaked, F.btf, 'back-to-the-future'),
  make('soul-and-sun', S.soulAndSun, F.btf, 'back-to-the-future'),
  make('wild-and-free', S.wildAndFree, F.btf, 'back-to-the-future'),

  // Gourmand
  make('apple-sherbet-edt', S.appleSherbet, F.gourmandEdt, 'gourmand', 'Bestseller'),
  make('caramel-creamy-edt', S.caramelCreamy, F.gourmandEdt, 'gourmand'),
  make('sundae-whip-edt', S.sundaeWhip, F.gourmandEdt, 'gourmand'),
  make('apple-sherbet-lotion', S.appleSherbet, F.brightShineLotion, 'gourmand'),
  make('caramel-creamy-lotion', S.caramelCreamy, F.brightShineLotion, 'gourmand', 'Bestseller'),
  make('sundae-whip-lotion', S.sundaeWhip, F.brightShineLotion, 'gourmand'),
  make('apple-sherbet-shower-gel', S.appleSherbet, F.gourmandGel, 'gourmand'),
  make('caramel-creamy-shower-gel', S.caramelCreamy, F.gourmandGel, 'gourmand'),

  // Signature
  make('crazy-in-love-edt', S.crazyInLove, F.signatureEdt, 'signature', 'Bestseller'),
  make('sweet-vanilla-cotton-edt', S.sweetVanillaCotton, F.signatureEdt, 'signature'),
  make('lost-in-paradise-edt', S.lostInParadise, F.signatureEdt, 'signature'),
  make('sweet-poison-edt', S.sweetPoison, F.signatureEdt, 'signature', 'Bestseller'),
  make('crazy-in-love-lotion', S.crazyInLove, F.brightDewyLotion, 'signature'),
  make('sweet-vanilla-cotton-lotion', S.sweetVanillaCotton, F.brightDewyLotion, 'signature', 'Bestseller'),
  make('lost-in-paradise-lotion', S.lostInParadise, F.brightDewyLotion, 'signature'),
  make('sweet-poison-lotion', S.sweetPoison, F.brightDewyLotion, 'signature'),
  make('crazy-in-love-shower-gel', S.crazyInLove, F.passionateGel, 'signature'),
  make('sweet-vanilla-cotton-shower-gel', S.sweetVanillaCotton, F.passionateGel, 'signature'),
  make('lost-in-paradise-shower-gel', S.lostInParadise, F.passionateGel, 'signature'),
  make('sweet-poison-shower-gel', S.sweetPoison, F.passionateGel, 'signature'),

  // Mood Mists
  make('boom-boom-girl', S.boomBoomGirl, F.moodEdt, 'mood', 'New'),
  make('kiss-me-harder', S.kissMeHarder, F.moodEdt, 'mood'),
  make('love-me-more', S.loveMeMore, F.moodEdt, 'mood'),
]

export const scentLines = S
