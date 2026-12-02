import { useEffect, useRef } from 'react'
import { useLenis } from 'lenis/react'

/**
 * Shared behaviour for drawers/overlays:
 *  - locks page scroll (Lenis + native)
 *  - closes on Escape
 *  - moves focus inside on open and restores it on close
 *  - keeps Tab focus inside the panel
 */
export function useOverlay<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const lenis = useLenis()
  const panelRef = useRef<T>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    lenis?.stop()
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'

    // Next frame: the panel has mounted, so focus lands before the user starts typing
    const focusFirst = window.requestAnimationFrame(() => {
      const el = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current
      el?.focus({ preventScroll: true })
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        )
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.cancelAnimationFrame(focusFirst)
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prevOverflow
      lenis?.start()
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [open, lenis])

  return panelRef
}
