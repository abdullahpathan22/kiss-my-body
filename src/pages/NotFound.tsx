import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getProduct } from '@/lib/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  const p = getProduct('sweet-poison-edt')!
  return (
    <section className="relative flex min-h-[90vh] items-center overflow-hidden pt-8">
      <div className="container-x grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="eyebrow text-rose">Error 404</p>
          <h1 className="mt-4 font-display text-[clamp(56px,9vw,140px)] font-medium leading-[0.88]">
            Lost in <span className="text-rose">paradise?</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-ink-soft">This page has evaporated — like the last spritz of your favourite scent. Let’s get you back.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-primary px-7 py-4">
              Back home <ArrowRight className="size-4" />
            </Link>
            <Link to="/shop" className="btn btn-ghost px-7 py-4">
              Shop all
            </Link>
          </div>
        </div>
        <motion.div
          initial={{ rotate: -12, y: 30, opacity: 0 }}
          animate={{ rotate: -6, y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto aspect-square w-full max-w-md rounded-full p-10"
          style={{ background: p.tint }}
        >
          <img src={p.images.full[0]} alt="" className="h-full w-full object-contain mix-blend-multiply" />
        </motion.div>
      </div>
    </section>
  )
}
