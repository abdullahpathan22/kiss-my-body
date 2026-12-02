import clsx from 'clsx'
import type { CSSProperties, ReactNode } from 'react'

/** Infinite CSS marquee. Content is duplicated so the loop is seamless. */
export function Marquee({
  children,
  duration = 30,
  reverse = false,
  className,
  pauseOnHover = true,
}: {
  children: ReactNode
  duration?: number
  reverse?: boolean
  className?: string
  pauseOnHover?: boolean
}) {
  return (
    <div className={clsx('group relative flex overflow-hidden', className)}>
      <div
        className={clsx(
          'flex w-max shrink-0 animate-marquee items-center',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{ '--marquee-duration': `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}
