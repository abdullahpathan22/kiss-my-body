import { AnimatePresence, motion } from 'framer-motion'
import type { Product } from '@/data/types'
import { ProductCard } from './ProductCard'

export function ProductGrid({ products, columns = 4 }: { products: Product[]; columns?: 3 | 4 }) {
  return (
    <motion.ul
      layout
      className={`grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 ${columns === 4 ? 'xl:grid-cols-4' : ''}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {products.map((p, i) => (
          <motion.li
            key={p.slug}
            layout
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: Math.min(i, 8) * 0.035 }}
          >
            <ProductCard product={p} priority={i < 4} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}
