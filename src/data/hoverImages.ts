/**
 * Products with an "in hand" shot that shows when you hover their card.
 * Files live in public/img/hover/<slug>.webp (sources in raw-assets/hover/).
 * To add one: drop the image in both places and add the slug here.
 */
const HOVER_SLUGS = new Set([
  'candy-lust',
  'crazy-in-love-edt',
  'caramel-creamy-lotion',
  'dare-and-desire',
  'sweet-poison-shower-gel',
  'apple-sherbet-edt',
  'sweet-vanilla-cotton-lotion',
  'kiss-me-harder',
])

export const hoverImage = (slug: string) => (HOVER_SLUGS.has(slug) ? `/img/hover/${slug}.webp` : undefined)
