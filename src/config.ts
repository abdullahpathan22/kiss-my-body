/**
 * Store-wide settings. Change these in one place.
 * Prices in src/data/products.ts are PLACEHOLDERS — replace them with your real prices.
 */
export const STORE = {
  name: 'Kiss My Body',
  currency: 'INR',
  locale: 'en-IN',
  /** Free shipping kicks in at this subtotal */
  freeShippingThreshold: 999,
  shippingFee: 50,
  /** Handle printed on the packaging (@KissmybodyTH) */
  instagram: 'https://www.instagram.com/kissmybodyth/',
} as const

const formatter = new Intl.NumberFormat(STORE.locale, {
  style: 'currency',
  currency: STORE.currency,
  maximumFractionDigits: 0,
})

export const formatPrice = (value: number) => formatter.format(value)

/**
 * Marketplaces & reviews shown in the "Shop every scent" section on the home page.
 * PLACEHOLDERS — put in your real store links, Google rating and review count.
 */
export const TRUST = {
  google: { rating: 4.8, reviews: 500, url: '#' },
  amazon: { url: '#' },
  flipkart: { url: '#' },
  nykaa: { url: '#' },
} as const

/**
 * Contact details shown on the Contact us page.
 * PLACEHOLDERS — replace with your real email, phone / WhatsApp and hours.
 */
export const CONTACT = {
  email: 'hello@example.com',
  phone: '+91 00000 00000',
  hours: 'Mon–Sat, 10am–7pm IST',
} as const
