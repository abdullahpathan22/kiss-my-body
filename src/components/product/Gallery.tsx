import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import clsx from 'clsx'
import type { Product } from '@/data/types'

const EASE = [0.16, 1, 0.3, 1] as const

/** Product gallery with swipe, arrow keys, thumbnails and hover zoom. */
export function Gallery({ product }: { product: Product }) {
  const [[index, dir], setIndex] = useState<[number, number]>([0, 0])
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const count = product.images.full.length

  const go = (d: number) => setIndex(([i]) => [(i + d + count) % count, d])

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {count > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" role="tablist" aria-label="Product images">
          {product.images.thumb.map((src, i) => (
            <button
              key={src}
              role="tab"
              aria-selected={i === index}
              aria-label={`Image ${i + 1} of ${count}`}
              onClick={() => setIndex([i, i > index ? 1 : -1])}
              className={clsx(
                'relative size-[72px] shrink-0 overflow-hidden rounded-2xl border border-ink/8 p-1.5 transition-all duration-300 lg:size-20',
                i === index ? 'ring-2 ring-ink ring-offset-2 ring-offset-cream' : 'opacity-60 hover:opacity-100',
              )}
              style={{ background: product.tint }}
            >
              <img src={src} alt="" className={clsx('h-full w-full object-contain', !product.images.alpha && 'mix-blend-multiply')} />
            </button>
          ))}
        </div>
      )}

      <div
        className="group relative aspect-square flex-1 overflow-hidden rounded-[36px] border border-ink/8 focus-visible:outline-none"
        style={{ background: product.tint }}
        onPointerMove={onMove}
        onPointerLeave={() => setZoom(null)}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${product.name} images`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.img
            key={index}
            src={product.images.full[index]}
            alt={`${product.name} ${product.format} — view ${index + 1}`}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d >= 0 ? '30%' : '-30%', opacity: 0, scale: 0.95 }),
              center: { x: 0, opacity: 1, scale: 1 },
              zoom: { x: 0, opacity: 1, scale: 1.8, transition: { duration: 0.35, ease: 'easeOut' } },
              exit: (d: number) => ({ x: d >= 0 ? '-30%' : '30%', opacity: 0, scale: 0.95 }),
            }}
            initial="enter"
            animate={zoom ? 'zoom' : 'center'}
            exit="exit"
            transition={{ duration: 0.6, ease: EASE }}
            drag={count > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1)
              else if (info.offset.x > 60) go(-1)
            }}
            draggable={false}
            className={clsx(
              'absolute inset-0 h-full w-full cursor-grab object-contain p-[6%] active:cursor-grabbing',
              !product.images.alpha && 'mix-blend-multiply',
            )}
            style={{ transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : '50% 50%' }}
          />
        </AnimatePresence>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white opacity-100 transition hover:bg-white lg:opacity-0 lg:group-hover:opacity-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-4 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white opacity-100 transition hover:bg-white lg:opacity-0 lg:group-hover:opacity-100"
            >
              <ChevronRight className="size-5" />
            </button>
            <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
              {product.images.full.map((_, i) => (
                <span key={i} className={clsx('h-1.5 rounded-full bg-ink transition-all duration-500', i === index ? 'w-6' : 'w-1.5 opacity-25')} />
              ))}
            </div>
          </>
        )}
        <span className="pointer-events-none absolute right-5 top-5 hidden rounded-full bg-white px-3 py-1 text-[11px] font-bold lg:block">
          Hover to zoom
        </span>
      </div>
    </div>
  )
}
