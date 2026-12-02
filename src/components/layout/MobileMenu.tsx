import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, ArrowUpRight, Heart, Search } from 'lucide-react'
import { useUI } from '@/store/ui'
import { useOverlay } from '@/hooks/useOverlay'
import { collections } from '@/lib/catalog'
import { Logo } from './Logo'
import { STORE } from '@/config'

const EASE = [0.76, 0, 0.24, 1] as const

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Products' },
  { to: '/shop?category=fragrance', label: 'Perfumes' },
  { to: '/shop?category=perfume-lotion', label: 'Perfume Lotions' },
  { to: '/shop?category=shower-gel', label: 'Shower Gels' },
  { to: '/about', label: 'Our story' },
  { to: '/contact', label: 'Contact us' },
]

export function MobileMenu() {
  const open = useUI((s) => s.menuOpen)
  const setOpen = useUI((s) => s.setMenuOpen)
  const setSearchOpen = useUI((s) => s.setSearchOpen)
  const panelRef = useOverlay<HTMLDivElement>(open, () => setOpen(false))
  const close = () => setOpen(false)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: EASE }}
          className="fixed inset-0 z-[75] flex flex-col overflow-y-auto bg-white text-ink"
          data-lenis-prevent
        >
          <div className="relative flex h-[76px] items-center justify-between px-5">
            <Logo />
            <button
              type="button"
              data-autofocus
              onClick={close}
              className="grid size-11 place-items-center rounded-full border border-ink/15"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="relative mt-4 px-5" aria-label="Mobile">
            <ul>
              {LINKS.map((l, i) => (
                <li key={l.to} className="overflow-hidden border-b border-ink/10">
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.25 + i * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link to={l.to} onClick={close} className="flex items-center justify-between py-4 font-display text-[34px] leading-none">
                      {l.label}
                      <ArrowUpRight className="size-6 opacity-40" />
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="relative mt-8 px-5"
          >
            <p className="eyebrow text-ink-mute">Collections</p>
            <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2">
              {collections.map((c) => (
                <Link
                  key={c.slug}
                  to={`/collections/${c.slug}`}
                  onClick={close}
                  className="shrink-0 rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </motion.div>

          <div className="relative mt-auto flex items-center gap-2 px-5 pb-8 pt-10">
            <button
              type="button"
              onClick={() => {
                close()
                setSearchOpen(true)
              }}
              className="btn border border-ink/15 px-4 text-ink"
            >
              <Search className="size-4" /> Search
            </button>
            <Link to="/wishlist" onClick={close} className="btn border border-ink/15 px-4 text-ink">
              <Heart className="size-4" /> Wishlist
            </Link>
            <a href={STORE.instagram} target="_blank" rel="noreferrer" className="ml-auto whitespace-nowrap text-sm font-semibold text-ink-mute">
              Instagram ↗
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
