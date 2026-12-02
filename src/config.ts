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
 * Trust bar under the home hero: Kiss My Body is a verified seller on these
 * marketplaces and is reviewed on Google.
 * Add your store links to make each logo clickable. Add your real Google
 * rating + review count to show them (left out = no number is shown).
 */
export const TRUST = {
  marketplaces: {
    amazon: '', // e.g. 'https://www.amazon.in/stores/…'
    flipkart: '',
    nykaa: '',
  },
  google: {
    url: '', // your Google reviews link
    rating: null as number | null, // e.g. 4.8
    reviews: null as number | null, // e.g. 320
  },
}

/**
 * Contact details shown on the Contact us page. Leave a field empty ('') to hide it.
 * The contact form opens the customer's email app addressed to `email`, so it
 * only shows once an email is filled in.
 */
export const CONTACT = {
  email: '',
  phone: '',
  hours: '',
}

/**
 * Checkout payment options.
 * Cash on delivery works today. Online payment (UPI, cards, net banking) shows
 * as "coming soon" until a payment gateway such as Razorpay is connected; then
 * set `online: true` and hand the order to the gateway in Checkout's placeOrder.
 */
export const PAYMENTS = {
  cod: true,
  online: false,
} as const
