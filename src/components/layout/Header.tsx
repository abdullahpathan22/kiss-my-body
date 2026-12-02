import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { Search, ShoppingBag, Heart, Menu } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/** the header's drop-in plays once per page load */
let headerIntroPlayed = false
import { Logo } from './Logo'
import { useCart, useCartTotals } from '@/store/cart'
import { useUI } from '@/store/ui'
import { useWishlist } from '@/store/wishlist'
import { getProduct } from '@/lib/catalog'

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Products' },
  { to: '/about', label: 'Our story' },
  { to: '/contact', label: 'Contact us' },
]

/** The three product categories shown in the Products menu */
const CATEGORIES = [
  { to: '/shop?category=fragrance', label: 'Perfumes', img: () => getProduct('candy-lust')!.images.thumb[0] },
  { to: '/shop?category=perfume-lotion', label: 'Perfume Lotions', img: () => '/img/cutout/crazy-in-love-lotion.webp' },
  { to: '/shop?category=shower-gel', label: 'Shower Gels', img: () => '/img/cutout/sweet-poison-shower-gel.webp' },
]

export function Header() {
  const [mega, setMega] = useState(false)
  const { count } = useCartTotals()
  const setCartOpen = useCart((s) => s.setOpen)
  const wishCount = useWishlist((s) => s.slugs.length)
  const { setSearchOpen, setMenuOpen } = useUI()
  const location = useLocation()
  const hidden = useHideOnScrollDown()
  const headerRef = useRef<HTMLElement>(null)

  // arrival: the bar drops in, then the links and icons cascade
  useGSAP(
    () => {
      if (headerIntroPlayed || prefersReducedMotion()) return
      const el = headerRef.current!
      gsap
        .timeline({
          delay: 0.05,
          // marked as played only when it has finished (survives React's dev double-run)
          onComplete: () => {
            headerIntroPlayed = true
          },
        })
        .from(el, { yPercent: -100, duration: 1, ease: 'expo.out', clearProps: 'transform' })
        .from(el.querySelectorAll('nav a, [data-header-item]'), { y: -18, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out' }, 0.35)
    },
    { scope: headerRef },
  )
  useEffect(() => {
    if (hidden) setMega(false)
  }, [hidden])

  const isActive = (to: string) => {
    const [path, qs] = to.split('?')
    if (path === '/') return location.pathname === '/'
    if (location.pathname !== path) return false
    return qs ? location.search.includes(qs) : true
  }

  return (
    // Solid white bar that sits at the top of the page and scrolls away with it (not fixed)
    // sits at the top of the page; slides away while you scroll down and comes back as soon as you scroll up
    <header
      ref={headerRef}
      className={clsx(
        'sticky top-0 z-50 border-b border-ink/10 bg-white transition-transform duration-300 ease-[var(--ease-out-expo)]',
        hidden && '-translate-y-full',
      )}
      onMouseLeave={() => setMega(false)}
    >
      <div className="container-x relative flex h-[var(--header-h)] items-center justify-between">
        {/* Left nav */}
        <nav className="hidden flex-1 items-center gap-8 lg:flex" aria-label="Primary">
          {NAV.map((n, i) => (
            <Link
              key={n.to}
              to={n.to}
              onMouseEnter={() => setMega(i === 1)}
              onFocus={() => setMega(i === 1)}
              aria-current={isActive(n.to) ? 'page' : undefined}
              // plain sentence case, regular weight; a solid underline marks hover and the current page
              className="relative py-1 text-[15px] font-normal text-ink after:absolute after:inset-x-0 after:-bottom-1.5 after:h-[2px] after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="-ml-2 grid size-11 place-items-center rounded-full lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <Link to="/" aria-label="Kiss My Body — home" className="absolute left-1/2 -translate-x-1/2">
          <span data-header-item className="block">
            <Logo />
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-end gap-1" data-header-item>
          <IconButton label="Search" onClick={() => setSearchOpen(true)}>
            <Search className="size-[19px]" />
          </IconButton>
          <Link
            to="/wishlist"
            className="relative hidden size-11 place-items-center rounded-full transition-colors hover:bg-ink/5 sm:grid"
            aria-label={`Wishlist, ${wishCount} items`}
          >
            <Heart className="size-[19px]" />
            <Badge count={wishCount} />
          </Link>
          <IconButton label={`Bag, ${count} items`} onClick={() => setCartOpen(true)}>
            <ShoppingBag className="size-[19px]" />
            <Badge count={count} />
          </IconButton>
        </div>
      </div>

      {/* Mega menu: solid white panel attached under the bar */}
      <AnimatePresence>
        {mega && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-full hidden border-b border-ink/10 bg-white lg:block"
          >
            <div className="container-x grid grid-cols-3 gap-4 py-5">
              {CATEGORIES.map((c, i) => (
                <motion.div
                  key={c.to}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to={c.to}
                    onClick={() => setMega(false)}
                    className="group/m flex h-56 items-center justify-between gap-4 overflow-hidden rounded-3xl border border-ink/8 bg-white px-7 transition-colors hover:border-ink/25"
                  >
                    <span className="font-display text-xl leading-tight text-ink">{c.label}</span>
                    <img
                      src={c.img()}
                      alt=""
                      loading="lazy"
                      className="h-[80%] w-auto object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/m:-translate-y-2 group-hover/m:scale-105"
                    />
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function IconButton({ children, label, onClick }: { children: ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative grid size-11 place-items-center rounded-full transition-colors hover:bg-ink/5"
    >
      {children}
    </button>
  )
}

function Badge({ count }: { count: number }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose px-1 text-[10px] font-extrabold text-white"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  )
}

/** true while the visitor is scrolling DOWN past the top of the page; false the moment they scroll up */
function useHideOnScrollDown() {
  const [hidden, setHidden] = useState(false)
  const last = useRef(0)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - last.current
      if (Math.abs(delta) < 6) return // ignore tiny jitters
      setHidden(delta > 0 && y > 120)
      last.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return hidden
}
