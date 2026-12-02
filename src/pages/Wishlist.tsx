import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react'
import { useWishlist } from '@/store/wishlist'
import { useCart } from '@/store/cart'
import { getProduct } from '@/lib/catalog'
import { ProductGrid } from '@/components/product/ProductGrid'
import { SplitHeading } from '@/components/ui/Reveal'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function WishlistPage() {
  useDocumentTitle('Wishlist')
  const slugs = useWishlist((s) => s.slugs)
  const addMany = useCart((s) => s.addMany)
  const products = slugs.map((s) => getProduct(s)!).filter(Boolean)

  return (
    <div className="container-x min-h-[80vh] pb-24 pt-12 md:pt-16">
      <p className="eyebrow text-ink-mute">( {products.length} saved )</p>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SplitHeading as="h1" immediate text="Your *wishlist*" className="font-display mt-3 text-[clamp(52px,9vw,150px)] font-medium leading-[0.88]" />
        {products.length > 0 && (
          <button type="button" onClick={() => addMany(products.map((p) => p.slug))} className="btn btn-primary px-7 py-4">
            <ShoppingBag className="size-4" /> Add all to bag
          </button>
        )}
      </div>

      <div className="mt-12">
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center rounded-[40px] bg-white px-6 py-24 text-center">
            <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="grid size-24 place-items-center rounded-full border border-ink/10 bg-white">
              <Heart className="size-10 fill-rose text-rose" />
            </motion.div>
            <p className="mt-6 font-display text-3xl">Nothing saved yet.</p>
            <p className="mt-2 max-w-sm text-ink-soft">Tap the heart on any product to keep it here for later.</p>
            <Link to="/shop" className="btn btn-primary mt-8 px-7 py-4">
              Discover scents <ArrowRight className="size-4" />
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  )
}
