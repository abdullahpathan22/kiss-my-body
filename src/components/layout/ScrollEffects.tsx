import { useRef } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/**
 * Declarative GSAP scroll effects for the current page. Add attributes in JSX:
 *
 *  data-reveal-lines        paragraph lines slide up from behind a mask
 *  data-reveal-fade         element fades + rises in
 *  data-parallax="0.15"     element drifts vertically while scrolling (speed, +/-)
 *  data-stagger             its children rise in one after another (cards, logos…)
 *  data-velocity-skew       leans with the scroll speed, then springs back upright
 *  data-img-parallax        the <img> inside drifts within its frame while scrolling
 *
 * Mounted inside <main key={pathname}>, so it re-runs for every page and all
 * triggers are reverted when the page unmounts.
 */
export function ScrollEffects() {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const root = ref.current?.closest('main')
      if (!root || prefersReducedMotion()) return

      root.querySelectorAll<HTMLElement>('[data-reveal-lines]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 100,
              duration: 1.1,
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }),
        })
      })

      root.querySelectorAll<HTMLElement>('[data-reveal-fade]').forEach((el) => {
        gsap.from(el, { autoAlpha: 0, y: 40, duration: 1.2, scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
      })

      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.15')
        gsap.fromTo(
          el,
          { yPercent: speed * 100 },
          {
            yPercent: -speed * 100,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

      root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => {
        gsap.from(el.children, {
          autoAlpha: 0,
          y: 60,
          scale: 0.96,
          duration: 1.1,
          stagger: { each: 0.08, from: 'start' },
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })

      // lean with the scroll speed: fast flicks tilt the grid a touch, it settles when you stop
      const skewers = root.querySelectorAll<HTMLElement>('[data-velocity-skew]')
      if (skewers.length) {
        const setters = [...skewers].map((el) => gsap.quickTo(el, 'skewY', { duration: 0.6, ease: 'power3.out' }))
        ScrollTrigger.create({
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const skew = gsap.utils.clamp(-4, 4, self.getVelocity() / -400)
            setters.forEach((set) => set(skew))
          },
        })
      }

      root.querySelectorAll<HTMLElement>('[data-img-parallax]').forEach((el) => {
        const img = el.querySelector('img')
        if (!img) return
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.08 },
          { yPercent: 6, scale: 1.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })

      // Layout shifts once images and fonts finish loading — re-measure triggers
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener('load', refresh)
      document.fonts?.ready.then(refresh)
      const t = window.setTimeout(refresh, 600)
      return () => {
        window.removeEventListener('load', refresh)
        window.clearTimeout(t)
      }
    },
    { scope: ref },
  )

  return <span ref={ref} hidden />
}
