import { useLayoutEffect, useRef, useState } from 'react'

/**
 * Two small, dependency-free SVG charts for the admin dashboard.
 * Single series each, in the brand rose (validated: contrast ≥ 3:1 on white),
 * thin marks, recessive grid, and a hover tooltip on every mark.
 */
const SERIES = '#d6125b'
const GRID = 'rgba(34,9,31,0.08)'
const AXIS_TEXT = '#73606f'

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(600)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** nice round axis maximum + 4 ticks */
function niceMax(v: number) {
  if (v <= 0) return 4
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p
}

export interface Point {
  label: string
  value: number
  /** extra line in the tooltip, e.g. "3 orders" */
  note?: string
}

/** Line + soft area over time, with a crosshair tooltip. */
export function AreaChart({ data, format, height = 240 }: { data: Point[]; format: (v: number) => string; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { l: 56, r: 12, t: 12, b: 28 }
  const iw = width - pad.l - pad.r
  const ih = height - pad.t - pad.b
  const max = niceMax(Math.max(...data.map((d) => d.value), 0))
  const x = (i: number) => pad.l + (data.length <= 1 ? iw / 2 : (i / (data.length - 1)) * iw)
  const y = (v: number) => pad.t + ih - (v / max) * ih
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ')
  const area = data.length ? `${line} L${x(data.length - 1)},${pad.t + ih} L${x(0)},${pad.t + ih} Z` : ''
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const every = Math.max(1, Math.ceil(data.length / 6))

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left) / r.width) * (data.length - 1))
    setHover(Math.max(0, Math.min(data.length - 1, i)))
  }
  const h = hover !== null ? data[hover] : null

  return (
    <div ref={ref} className="relative">
      <svg width={width} height={height} role="img" aria-label="Revenue over time">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={pad.l - 8} y={y(t)} dy="0.35em" textAnchor="end" fontSize="11" fill={AXIS_TEXT}>
              {format(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i % every === 0 || i === data.length - 1 ? (
            <text key={i} x={x(i)} y={height - 8} textAnchor="middle" fontSize="11" fill={AXIS_TEXT}>
              {d.label}
            </text>
          ) : null,
        )}
        <path d={area} fill={SERIES} fillOpacity={0.1} />
        <path d={line} fill="none" stroke={SERIES} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {h && hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="rgba(34,9,31,0.25)" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(h.value)} r={5} fill={SERIES} stroke="#fff" strokeWidth={2} />
          </g>
        )}
        <rect x={pad.l} y={pad.t} width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>
      {h && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-ink/10 bg-white px-3 py-2 text-xs"
          style={{ left: Math.min(width - 70, Math.max(70, x(hover))) }}
        >
          <p className="text-ink-mute">{h.label}</p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums">{format(h.value)}</p>
          {h.note && <p className="text-ink-mute">{h.note}</p>}
        </div>
      )}
    </div>
  )
}

/** Horizontal bars, one per category, value labels in ink, hover detail. */
export function BarList({ data, format }: { data: Point[]; format: (v: number) => string }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <ul className="grid gap-3" role="list">
      {data.map((d, i) => (
        <li key={d.label} className="relative" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span>{d.label}</span>
            <span className="font-semibold tabular-nums">{format(d.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-ink/5">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{ width: `${(d.value / max) * 100}%`, background: SERIES, opacity: hover === null || hover === i ? 1 : 0.45 }}
            />
          </div>
          {hover === i && d.note && <p className="mt-1 text-xs text-ink-mute">{d.note}</p>}
        </li>
      ))}
    </ul>
  )
}
