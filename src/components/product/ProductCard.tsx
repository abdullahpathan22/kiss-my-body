import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import clsx from 'clsx'
import type { Product } from '@/data/types'
import { ProductImage } from '@/components/ui/ProductImage'
import { WishlistButton } from './WishlistButton'
import { useCart } from '@/store/cart'
import { formatPrice } from '@/config'
import { TYPE_LABEL } from '@/lib/catalog'
import { hoverImage } from '@/data/hoverImages'

export function ProductCard({ product, className, priority }: { product: Product; className?: string; priority?: boolean }) {
  const add = useCart((s) => s.add)
  // hover shows the "in hand" shot if there is one, else the second packshot
  const handShot = hoverImage(product.slug)
  const hasAlt = !!handShot || product.images.full.length > 1

  return (
    <article
      className={clsx(
        'group/card relative flex h-full flex-col rounded-[24px] border border-ink/10 bg-white p-2.5 pb-4 transition-colors duration-300 hover:border-ink/25',
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px]" style={{ backgroundColor: product.tint }}>
        <Link to={`/product/${product.slug}`} className="absolute inset-0 z-10" aria-label={`${product.name} ${product.format}`} />

        <div className="absolute inset-0 flex items-center justify-center p-[8%]" data-img-parallax>
          <ProductImage
            product={product}
            size="thumb"
            priority={priority}
            className={clsx(
              'h-full w-full object-contain transition-[transform,opacity] duration-[900ms] ease-[var(--ease-out-expo)] group-hover/card:scale-[1.06]',
              hasAlt && 'group-hover/card:opacity-0',
            )}
          />
          {handShot && (
            <img
              src={handShot}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 size-full scale-105 object-contain opacity-0 transition-[transform,opacity] duration-[900ms] ease-[var(--ease-out-expo)] group-hover/card:scale-100 group-hover/card:opacity-100"
            />
          )}
          {!handShot && hasAlt && (
            <ProductImage
              product={product}
              index={1}
              size="thumb"
              alt=""
              className="absolute inset-0 m-auto h-full w-full scale-95 object-contain p-[8%] opacity-0! transition-[transform,opacity] duration-[900ms] ease-[var(--ease-out-expo)] group-hover/card:scale-100 group-hover/card:opacity-100!"
            />
          )}
        </div>

        <div className="absolute inset-x-3 top-3 z-20 flex items-start justify-between">
          {product.badge ? (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">
              {product.badge}
            </span>
          ) : (
            <span />
          )}
          <WishlistButton slug={product.slug} />
        </div>

        <button
          type="button"
          onClick={() => add(product.slug)}
          className="absolute bottom-3 right-3 z-20 flex h-11 items-center gap-2 overflow-hidden rounded-full bg-ink pl-3.5 pr-3.5 text-sm font-bold text-cream transition-all duration-500 ease-[var(--ease-out-expo)] hover:bg-rose md:translate-y-16 md:opacity-0 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
          aria-label={`Add ${product.name} ${product.format} to bag`}
        >
          <Plus className="size-4" strokeWidth={2.5} />
          <span className="hidden pr-1 sm:inline">Add</span>
        </button>
      </div>

      {/* minimal: name + size, price in a soft pink pill */}
      <div className="mt-3 flex flex-col items-start gap-2 px-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="w-full min-w-0 sm:w-auto">
          <h3 className="line-clamp-2 font-display text-base leading-tight font-medium sm:truncate sm:text-lg">
            <Link to={`/product/${product.slug}`} className="link-underline">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-xs text-ink-mute">
            <span className="font-semibold text-ink-soft">{TYPE_LABEL[product.category]}</span> · {product.size}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blush px-3 py-1.5 text-sm font-bold tabular-nums text-rose-deep">
          {formatPrice(product.price)}
        </span>
      </div>
    </article>
  )
}
