import { Link } from 'react-router-dom'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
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
/** duration = seconds per full turn (bigger wheels need longer so the tubes don't race past) */
export function ProductWheel({ slugs, reverse = false, duration }: { slugs: string[]; reverse?: boolean; duration?: number }) {
  const step = 360 / slugs.length
  const ref = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(true)
  // pause the turning while it's scrolled out of view (saves battery, nothing moves off-screen)
  useEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className="absolute left-1/2 size-0 animate-wheel motion-reduce:animate-none"
      style={{
        bottom: 'calc(var(--rim) - var(--wheel-r))',
        animationDirection: reverse ? 'reverse' : undefined,
        animationDuration: duration ? `${duration}s` : undefined,
        animationPlayState: onScreen ? 'running' : 'paused',
      }}
    >
      {/* inner layer: scrolling the page turns the wheel further (see ProductCarousel) */}
      <div data-wheel-scrub className="absolute left-0 top-0 size-0">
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
    </div>
  )
}
