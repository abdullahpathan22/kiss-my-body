/**
 * Customer reviews shown on each product page, keyed by product slug.
 *
 * Add your REAL reviews here (e.g. copied from Amazon, Flipkart or Google with
 * the customer's first name). Example:
 *
 *   'candy-lust': [
 *     { name: 'Priya', rating: 5, date: '2026-11-02', text: 'Smells like candy floss and lasts all day.' },
 *   ],
 */
export interface Review {
  name: string
  /** 1–5 */
  rating: number
  /** ISO date, e.g. '2026-11-02' */
  date: string
  text: string
}

export const REVIEWS: Record<string, Review[]> = {}
