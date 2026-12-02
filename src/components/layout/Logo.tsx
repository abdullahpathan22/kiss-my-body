import clsx from 'clsx'

/** Wordmark — stacked "KISS / MY BODY" lockup in the style of the packaging. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={clsx('inline-flex flex-col items-center leading-none', inverted ? 'text-cream' : 'text-ink', className)}>
      <span className="font-display-sharp text-[26px] font-light tracking-[0.04em]">KISS</span>
      <span className="mt-[2px] text-[7.5px] font-extrabold tracking-[0.42em] pl-[0.42em]">MY BODY</span>
    </span>
  )
}
