import { motion, AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'
import clsx from 'clsx'
import { useWishlist } from '@/store/wishlist'

export function WishlistButton({ slug, className, size = 'md' }: { slug: string; className?: string; size?: 'md' | 'lg' }) {
  const active = useWishlist((s) => s.slugs.includes(slug))
  const toggle = useWishlist((s) => s.toggle)
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={() => toggle(slug)}
      aria-pressed={active}
      aria-label={active ? 'Remove from wishlist' : 'Save to wishlist'}
      className={clsx(
        'relative grid place-items-center rounded-full bg-white text-ink transition-colors hover:bg-white',
        size === 'md' ? 'size-10' : 'size-14 border border-ink/10',
        className,
      )}
    >
      <Heart className={clsx(size === 'md' ? 'size-[18px]' : 'size-5', active && 'fill-rose text-rose')} strokeWidth={2} />
      <AnimatePresence>
        {active && (
          <motion.span
            key="burst"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose"
            initial={{ scale: 0.6, opacity: 1 }}
            animate={{ scale: 1.7, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  )
}
