import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { getProduct } from '@/lib/catalog'

/**
 * The endless "wheel" carousel: a very large wheel whose centre sits far below
 * its container, so only a gentle arc of products shows. It spins forever and
 * never pauses.
 *
 * The parent sets the geometry with CSS variables:
 *   --wheel-r  radius of the wheel
 *   --wheel-h  height of each product
 *   --rim      how far above the container's bottom edge the wheel's top sits
 *
 * `slugs` are product slugs that have a transparent cut-out in /img/cutout.
 * Repeat the list (e.g. ×2–×4) so the slots stay tight and a product never
 * shows twice on screen at once.
 */
export function ProductWheel({ slugs, reverse = false }: { slugs: string[]; reverse?: boolean }) {
  const step = 360 / slugs.length
  return (
    <div
      className="absolute left-1/2 size-0 animate-wheel"
      style={{ bottom: 'calc(var(--rim) - var(--wheel-r))', animationDirection: reverse ? 'reverse' : undefined }}
    >
      {slugs.map((slug, i) => {
        const product = getProduct(slug)!
        const style: CSSProperties = {
          height: 'var(--wheel-h)',
          // stand on the wheel's centre, rotate to this slot, then push out to the rim
          transform: `translateX(-50%) rotate(${i * step}deg) translateY(calc(-1 * var(--wheel-r)))`,
          transformOrigin: '50% 100%',
        }
        return (
          <div key={`${slug}-${i}`} className="absolute bottom-0 left-0" style={style}>
            <Link
              to={`/product/${product.slug}`}
              aria-label={`${product.name} ${product.format}`}
              className="block h-full transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-6 hover:scale-110"
            >
              <img
                src={`/img/cutout/${product.slug}.webp`}
                alt={`${product.name} ${product.format}`}
                draggable={false}
                className="h-full w-auto max-w-none"
              />
            </Link>
          </div>
        )
      })}
    </div>
  )
}
