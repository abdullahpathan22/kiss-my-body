import { AnimatePresence, motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Search, X, ArrowUpRight, CornerDownLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useUI } from '@/store/ui'
import { useOverlay } from '@/hooks/useOverlay'
import { queryProducts } from '@/lib/catalog'
import { ProductImage } from '@/components/ui/ProductImage'
import { formatPrice } from '@/config'

const SUGGESTIONS = ['Vanilla', 'Rose', 'Caramel', 'Shower gel', 'Musk', 'Eau de Parfum']
const EASE = [0.16, 1, 0.3, 1] as const

export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen)
  const setOpen = useUI((s) => s.setSearchOpen)

  // ⌘K / Ctrl+K opens search from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useUI.getState().searchOpen)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  return <AnimatePresence>{open && <SearchPanel key="search" close={() => setOpen(false)} />}</AnimatePresence>
}

/** Mounted only while open, so its state resets every time search opens. */
function SearchPanel({ close }: { close: () => void }) {
  const [q, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const panelRef = useOverlay<HTMLDivElement>(true, close)
  const results = useMemo(() => (q.trim() ? queryProducts({ search: q }).slice(0, 8) : []), [q])
  const setQ = (v: string) => {
    setQuery(v)
    setActive(0)
  }
  const setOpen = (v: boolean) => {
    if (!v) close()
  }
  const go = (slug: string) => {
    close()
    navigate(`/product/${slug}`)
  }

  return (
    <div className="fixed inset-0 z-[80]">
      <motion.div
        className="absolute inset-0 bg-ink/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setOpen(false)}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        initial={{ opacity: 0, y: -30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="relative mx-auto mt-3 w-[calc(100%-24px)] max-w-3xl overflow-hidden rounded-[32px] bg-cream sm:mt-[10vh]"
      >
        <form
          className="flex items-center gap-3 border-b border-ink/8 px-5 py-4 sm:px-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (results[active]) go(results[active].slug)
            else if (q.trim()) {
              setOpen(false)
              navigate(`/shop?q=${encodeURIComponent(q.trim())}`)
            }
          }}
        >
          <Search className="size-5 shrink-0 text-ink-mute" />
          <input
            data-autofocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(results.length - 1, a + 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(0, a - 1))
              }
            }}
            placeholder="Search scents, notes, formats…"
            className="min-w-0 flex-1 bg-transparent font-display text-2xl outline-none placeholder:uppercase placeholder:text-ink-mute/60 sm:text-3xl"
            aria-label="Search"
            autoComplete="off"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `sr-${results[active].slug}` : undefined}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 hover:bg-ink hover:text-cream"
            aria-label="Close search"
          >
            <X className="size-4" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4" data-lenis-prevent>
          {!q.trim() && (
            <div className="p-2">
              <p className="eyebrow text-ink-mute">Popular searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => setQ(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {q.trim() && results.length === 0 && (
            <div className="px-2 py-10 text-center">
              <p className="font-display text-2xl">No matches for “{q}”</p>
              <p className="mt-2 text-sm text-ink-soft">Try a note like “vanilla”, “rose” or “musk”.</p>
            </div>
          )}

          <ul id="search-results" role="listbox" className="grid gap-1">
            {results.map((p, i) => (
              <motion.li
                key={p.slug}
                id={`sr-${p.slug}`}
                role="option"
                aria-selected={i === active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.35, ease: EASE }}
              >
                <Link
                  to={`/product/${p.slug}`}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-center gap-4 rounded-2xl p-2 pr-4 transition-colors ${i === active ? 'bg-white' : ''}`}
                >
                  <div className="grid size-16 shrink-0 place-items-center rounded-xl p-1" style={{ background: p.tint }}>
                    <ProductImage product={p} size="thumb" className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg leading-tight">{p.name}</p>
                    <p className="truncate text-xs text-ink-mute">
                      {p.format} · {p.size}
                      {p.notes ? ` · ${p.notes.join(', ')}` : ''}
                    </p>
                  </div>
                  <span className="hidden font-bold tabular-nums sm:block">{formatPrice(p.price)}</span>
                  {i === active ? <CornerDownLeft className="size-4 text-ink-mute" /> : <ArrowUpRight className="size-4 text-ink-mute" />}
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
        <div className="hidden items-center justify-between border-t border-ink/8 px-6 py-3 text-xs text-ink-mute sm:flex">
          <span>↑ ↓ to navigate · ↵ to open · esc to close</span>
          <span>⌘K anywhere</span>
        </div>
      </motion.div>
    </div>
  )
}
