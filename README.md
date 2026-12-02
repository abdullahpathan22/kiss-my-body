# Kiss My Body — storefront

An animated storefront for the Kiss My Body range. It's frontend only, built with **React 19 + Vite + TypeScript**.

## Stack

| Concern | Library |
| --- | --- |
| UI | React 19, TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 + design tokens in `src/index.css` |
| Animation | Framer Motion (scroll-linked, layout, page transitions) |
| Smooth scroll | Lenis |
| Routing | React Router |
| State | Zustand (cart and wishlist are saved to localStorage) |
| Fonts | Fraunces + Manrope (self-hosted via Fontsource) |

## Scripts

```bash
npm install
npm run dev        # start dev server
npm run build      # type-check + production build to /dist
npm run preview    # serve the production build
npm run lint       # oxlint
npm run images     # re-generate optimised WebP images from /raw-assets
```

## Where things live

```
raw-assets/            original packshots (source for `npm run images`)
public/img/            generated WebP images (1000px + 520px thumbs)
scripts/build-images.mjs   image pipeline + product → image mapping
src/config.ts          store name, currency, free-shipping threshold
src/data/products.ts   product catalogue (names, notes, sizes, PRICES)
src/data/collections.ts    collections + categories
src/lib/catalog.ts     "API" layer — all data access goes through here
src/store/             cart, wishlist, toasts, UI state
src/components/        layout, home sections, product UI, primitives
src/pages/             Home, Shop, Product, Collection, About, Wishlist, Checkout, 404
```

## Before going live

- **Prices are placeholders.** Set the real ones in `src/data/products.ts`. The currency is set in `src/config.ts` (currently THB).
- **Badges** ("New", "Bestseller", "Limited") are placeholders too. Edit them in `src/data/products.ts`.
- The **Sexilicious** scent notes aren't printed on the packshots, so those products show a "vibe" line instead. Add `notes` if you have them.
- Update the delivery/returns copy on the product page and the shipping fees in `src/config.ts` and `src/pages/Checkout.tsx`.
- **Checkout** validates the form and shows a confirmation, but it does not take payment. Connect a payment provider in `placeOrder()` in `src/pages/Checkout.tsx`.
- **Newsletter** shows a success state only. Hook it up to your email provider in `src/components/ui/NewsletterForm.tsx`.

## Adding a backend (MERN)

Components never import the data files directly. They call the functions in `src/lib/catalog.ts`. To move to an Express + MongoDB API:

1. Put the product data in MongoDB and expose `GET /api/products`, `GET /api/products/:slug`, and so on.
2. Change the functions in `catalog.ts` to `fetch()` from your API (or wrap them with a data library like TanStack Query).
3. Point `placeOrder()` in the checkout and the newsletter form at your API.

## Adding a product

1. Drop the images into `raw-assets/` and add an entry to the `manifest` in `scripts/build-images.mjs`.
2. Run `npm run images`.
3. Add the product to `src/data/products.ts` with `make('<slug>', scent, format, collection)`.
