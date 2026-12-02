import { MotionConfig } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import { ReactLenis, useLenis } from 'lenis/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { SearchOverlay } from './SearchOverlay'
import { MobileMenu } from './MobileMenu'
import { Toaster } from './Toaster'
import { ScrollEffects } from './ScrollEffects'

/**
 * Drives Lenis from GSAP's ticker so smooth scrolling and every ScrollTrigger
 * animation run on the same frame clock (no jitter between the two).
 */
function LenisGsapSync() {
  const lenis = useLenis()
  useEffect(() => {
    if (!lenis) return
    const onTick = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      lenis.off('scroll', ScrollTrigger.update)
      gsap.ticker.remove(onTick)
    }
  }, [lenis])
  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  const lenis = useLenis()
  useLayoutEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
  }, [pathname, lenis])
  return null
}

function useReducedMotionPref() {
  const [reduce, setReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fn = () => setReduce(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return reduce
}

export function RootLayout() {
  const { pathname } = useLocation()
  const reduce = useReducedMotionPref()

  return (
    <MotionConfig reducedMotion="user">
      {/* autoRaf off: GSAP's ticker drives Lenis (see LenisGsapSync) */}
      <ReactLenis root options={{ lerp: 0.075, smoothWheel: !reduce, wheelMultiplier: 1, touchMultiplier: 1.4, autoRaf: false }}>
        <LenisGsapSync />
        <a
          href="#main"
          className="fixed left-3 top-3 z-[300] -translate-y-24 rounded-full bg-ink px-5 py-3 text-sm font-bold text-cream transition focus:translate-y-0"
        >
          Skip to content
        </a>
        <Header />
        {/* keyed by path so each page mounts fresh and its GSAP animations are set up/cleaned up */}
        <main id="main" key={pathname} className="relative min-h-screen">
          <ScrollToTop />
          <Outlet />
          <ScrollEffects />
        </main>
        <Footer />
        <CartDrawer />
        <SearchOverlay />
        <MobileMenu />
        <Toaster />
      </ReactLenis>
    </MotionConfig>
  )
}
