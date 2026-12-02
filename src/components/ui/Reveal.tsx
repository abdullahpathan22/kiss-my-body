import { Fragment, useRef, type ElementType, type ReactNode } from 'react'
import clsx from 'clsx'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/** Fade + rise into view once (GSAP ScrollTrigger). */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'section' | 'span' | 'p'
}) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (!ref.current || prefersReducedMotion()) return
      gsap.from(ref.current, {
        autoAlpha: 0,
        y,
        duration: 1.1,
        delay,
        scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true },
      })
    },
    { scope: ref },
  )
  const Comp = Tag as ElementType
  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  )
}

/**
 * Renders "*word*" segments as accent spans and "\n" as line breaks.
 * Shared by the text components below.
 */
function RichText({ text, accentClassName }: { text: string; accentClassName: string }) {
  return (
    <>
      {text.split('\n').map((line, li, lines) => (
        <Fragment key={li}>
          {line.split(/(\*[^*]+\*)/g).map((part, pi) =>
            part.startsWith('*') && part.endsWith('*') ? (
              <span key={pi} className={accentClassName}>
                {part.slice(1, -1)}
              </span>
            ) : (
              <Fragment key={pi}>{part}</Fragment>
            ),
          )}
          {li < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  )
}

/**
 * Section title: tall condensed capitals in solid ink, wiping up from behind a mask (GSAP). Use \n for line breaks;
 * *asterisks* are accepted for backwards-compatibility and simply removed.
 * `immediate` plays on mount instead of when scrolled into view.
 * (Animated as one piece — moving individual letters would break the
 * background-clip texture fill.)
 */
export function SplitHeading({
  text,
  as: Tag = 'h2',
  className,
  delay = 0,
  immediate = false,
}: {
  text: string
  as?: ElementType
  className?: string
  delay?: number
  /** @deprecated kept so existing callers compile; no longer used */
  stagger?: number
  /** @deprecated kept so existing callers compile; no longer used */
  accentClassName?: string
  immediate?: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const clean = text.replace(/\*/g, '')

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      gsap.set(el, { visibility: 'visible' })
      if (prefersReducedMotion()) return
      // each word rises out of its own mask with a little tilt, one after another
      const split = SplitText.create(el, { type: 'words', mask: 'words' })
      gsap.from(split.words, {
        yPercent: 115,
        rotate: 6,
        transformOrigin: '0% 100%',
        duration: 1.2,
        stagger: 0.06,
        delay,
        ease: 'expo.out',
        ...(immediate ? {} : { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
      })
      return () => split.revert()
    },
    { scope: ref, dependencies: [text] },
  )

  return (
    <Tag ref={ref} aria-label={clean.replace(/\n/g, ' ')} className={clsx('invisible', className, 'font-display text-ink')}>
      {text.split('\n').map((line, i, all) => (
        <Fragment key={i}>
          {/* *word* = brand-pink accent */}
          {line.split(/(\*[^*]+\*)/g).map((part, j) =>
            part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
              <span key={j} className="text-rose">
                {part.slice(1, -1)}
              </span>
            ) : (
              part
            ),
          )}
          {i < all.length - 1 && <br />}
        </Fragment>
      ))}
    </Tag>
  )
}

/** Paragraph whose words light up one by one as you scroll through it (scrubbed). */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      SplitText.create(el, {
        type: 'words',
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
            },
          ),
      })
    },
    { scope: ref, dependencies: [text] },
  )

  return (
    <p ref={ref} className={className}>
      <RichText text={text} accentClassName="text-rose" />
    </p>
  )
}
