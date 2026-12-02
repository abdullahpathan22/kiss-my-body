import { useState } from 'react'
import clsx from 'clsx'
import type { Product } from '@/data/types'

interface Props {
  product: Product
  index?: number
  size?: 'full' | 'thumb'
  className?: string
  alt?: string
  priority?: boolean
  draggable?: boolean
}

/**
 * Renders a packshot. JPG packshots have pure-white backgrounds, so they are
 * blended with `multiply` to melt into whatever tint sits behind them.
 */
export function ProductImage({ product, index = 0, size = 'full', className, alt, priority }: Props) {
  const [loaded, setLoaded] = useState(false)
  const set = size === 'full' ? product.images.full : product.images.thumb
  const src = set[Math.min(index, set.length - 1)]
  return (
    <img
      src={src}
      srcSet={size === 'full' ? `${product.images.thumb[index] ?? src} 520w, ${src} 1000w` : undefined}
      sizes={size === 'full' ? '(min-width: 1024px) 50vw, 100vw' : undefined}
      alt={alt ?? `${product.name} ${product.format} ${product.size}`}
      width={1000}
      height={1000}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true)
      }}
      onLoad={() => setLoaded(true)}
      className={clsx(
        'transition-opacity duration-700',
        !product.images.alpha && 'packshot-multiply',
        loaded ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  )
}
