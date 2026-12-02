import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { useMemo, useState, useDeferredValue, type ReactNode } from 'react'
import clsx from 'clsx'
import { categories, collections, queryProducts, scentFamilies, categoryBySlug, type SortKey } from '@/lib/catalog'
import type { Category, CollectionSlug, ScentFamily } from '@/data/types'
import { ProductGrid } from '@/components/product/ProductGrid'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'name', label: 'Name A–Z' },
]

const isCategory = (v: string | null): v is Category => !!v && categories.some((c) => c.slug === v)
const isCollection = (v: string | null): v is CollectionSlug => !!v && collections.some((c) => c.slug === v)
const isFamily = (v: string | null): v is ScentFamily => !!v && scentFamilies.some((f) => f.slug === v)
const isSort = (v: string | null): v is SortKey => !!v && SORTS.some((s) => s.key === v)

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const rawCategory = params.get('category')
  // 'fragrance' (from the Products menu) = eau de parfum + eau de toilette together
  const category: Category | 'all' | 'fragrance' = rawCategory === 'fragrance' ? 'fragrance' : isCategory(rawCategory) ? rawCategory : 'all'
  const collection = isCollection(params.get('collection')) ? (params.get('collection') as CollectionSlug) : 'all'
  const family = isFamily(params.get('family')) ? (params.get('family') as ScentFamily) : 'all'
  const sort = isSort(params.get('sort')) ? (params.get('sort') as SortKey) : 'featured'
  const q = params.get('q') ?? ''
  const deferredQ = useDeferredValue(q)

  const results = useMemo(
    () => queryProducts({ category, collection, family, sort, search: deferredQ }),
    [category, collection, family, sort, deferredQ],
  )

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all' || (key === 'sort' && value === 'featured')) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const clearAll = () => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
  const activeCount = [category !== 'all', collection !== 'all', family !== 'all', !!q].filter(Boolean).length

  const title = category === 'fragrance' ? 'Perfumes' : category !== 'all' ? categoryBySlug[category].plural : 'Shop all'
  useDocumentTitle(title)

  return (
    <div className="pb-24 pt-12 md:pt-16">
      {/* Category tabs */}
      <div className="container-x">
        <LayoutGroup id="shop-cats">
          <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Product type">
            {[{ slug: 'all', plural: 'All' } as const, ...categories].map((c) => {
              const active = category === c.slug
              return (
                <button
                  key={c.slug}
                  role="tab"
                  aria-selected={active}
                  onClick={() => update('category', c.slug)}
                  className={clsx('relative shrink-0 rounded-full px-5 py-3 text-sm font-bold transition-colors', active ? 'text-cream' : 'text-ink-soft hover:text-ink')}
                >
                  {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                  <span className="relative">{c.plural}</span>
                </button>
              )
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Toolbar */}
      <div className="relative z-30 mt-6">
        <div className="container-x">
          <div className="flex items-center gap-2 rounded-full border border-ink/15 bg-transparent p-1.5">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-transparent px-4 py-2.5">
              <Search className="size-4 shrink-0 text-ink-mute" />
              <span className="sr-only">Search products</span>
              <input
                value={q}
                onChange={(e) => update('q', e.target.value || null)}
                placeholder="Search by name or note…"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-mute"
              />
              {q && (
                <button type="button" onClick={() => update('q', null)} aria-label="Clear search" className="text-ink-mute hover:text-ink">
                  <X className="size-4" />
                </button>
              )}
            </label>
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-controls="shop-filters"
              className={clsx('btn shrink-0 px-4 py-2.5', filtersOpen ? 'bg-ink text-cream' : 'bg-transparent hover:bg-ink hover:text-cream')}
            >
              <SlidersHorizontal className="size-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-rose text-[10px] text-white">{activeCount}</span>}
            </button>
            <div className="relative hidden shrink-0 sm:block">
              <label htmlFor="sort" className="sr-only">
                Sort by
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => update('sort', e.target.value)}
                className="appearance-none rounded-full bg-transparent py-2.5 pl-4 pr-10 text-sm font-bold outline-none"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2" />
            </div>
          </div>

          <AnimatePresence initial={false}>
            {filtersOpen && (
              <motion.div
                id="shop-filters"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-2 grid gap-6 rounded-[28px] border border-ink/8 bg-white p-5 md:grid-cols-3 md:p-6">
                  <FilterGroup label="Collection">
                    <Chip active={collection === 'all'} onClick={() => update('collection', 'all')}>
                      All
                    </Chip>
                    {collections.map((c) => (
                      <Chip key={c.slug} active={collection === c.slug} onClick={() => update('collection', c.slug)}>
                        {c.name.replace('The ', '')}
                      </Chip>
                    ))}
                  </FilterGroup>
                  <FilterGroup label="Scent family">
                    <Chip active={family === 'all'} onClick={() => update('family', 'all')}>
                      All
                    </Chip>
                    {scentFamilies.map((f) => (
                      <Chip key={f.slug} active={family === f.slug} onClick={() => update('family', f.slug)}>
                        {f.name}
                      </Chip>
                    ))}
                  </FilterGroup>
                  <div className="sm:hidden">
                    <FilterGroup label="Sort by">
                      {SORTS.map((s) => (
                        <Chip key={s.key} active={sort === s.key} onClick={() => update('sort', s.key)}>
                          {s.label}
                        </Chip>
                      ))}
                    </FilterGroup>
                  </div>
                  <div className="flex items-end justify-between gap-3 md:flex-col md:items-end">
                    <button type="button" onClick={clearAll} className="text-sm font-bold text-ink-mute underline-offset-4 hover:text-rose hover:underline" disabled={activeCount === 0}>
                      Clear all
                    </button>
                    <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-primary px-6 py-3">
                      Show {results.length} results
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="container-x mt-10">
        {results.length > 0 ? (
          <ProductGrid products={results} />
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-[36px] bg-white px-6 py-20 text-center">
            <p className="text-5xl">🫧</p>
            <p className="mt-4 font-display text-3xl">Nothing matches that — yet.</p>
            <p className="mt-2 text-ink-soft">Try removing a filter or searching for a note like “vanilla”.</p>
            <button type="button" onClick={clearAll} className="btn btn-primary mt-6">
              Clear filters
            </button>
          </motion.div>
        )}
      </div>
    </div>
  )
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow text-ink-mute">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="chip" data-active={active} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  )
}
