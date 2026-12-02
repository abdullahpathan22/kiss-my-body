import { Minus, Plus } from 'lucide-react'
import clsx from 'clsx'

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  size = 'md',
  label = 'Quantity',
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  label?: string
}) {
  const btn = clsx(
    'grid place-items-center rounded-full transition-colors hover:bg-ink hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink',
    size === 'sm' ? 'size-7' : 'size-10',
  )
  return (
    <div
      role="group"
      aria-label={label}
      className={clsx('inline-flex items-center rounded-full border border-ink/12 bg-white', size === 'sm' ? 'gap-1 p-0.5' : 'gap-2 p-1')}
    >
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      </button>
      <span className={clsx('text-center font-bold tabular-nums', size === 'sm' ? 'w-5 text-sm' : 'w-7')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      </button>
    </div>
  )
}
