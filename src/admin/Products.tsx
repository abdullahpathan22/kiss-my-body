import { Link } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { categoryBySlug, collectionBySlug } from '@/lib/catalog'
import { formatPrice } from '@/config'
import { useShop } from '@/store/shop'
import { btn, Empty, PageHeader, field } from './ui'

export function Products() {
  const products = useShop((s) => s.products)
  const deleteProduct = useShop((s) => s.deleteProduct)
  const resetProducts = useShop((s) => s.resetProducts)
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? products.filter((p) => `${p.name} ${p.format} ${p.slug}`.toLowerCase().includes(t)) : products
  }, [products, q])

  const remove = (slug: string, name: string) => {
    if (window.confirm(`Delete "${name}"? It will disappear from the store.`)) deleteProduct(slug)
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Products"
        subtitle={`${products.length} products in the store`}
        actions={
          <Link to="/admin/products/new" className={btn.primary}>
            <Plus className="size-4" /> Add product
          </Link>
        }
      />

      <label className="relative block max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
        <span className="sr-only">Search products</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className={`${field} pl-10`} />
      </label>

      {list.length === 0 ? (
        <Empty>No products match “{q}”.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-ink/10 text-left text-xs text-ink-mute">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Collection</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Badge</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {list.map((p) => (
                <tr key={p.slug} className="hover:bg-ink/[0.02]">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <img src={p.images.thumb[0]} alt="" className="size-11 shrink-0 rounded-lg border border-ink/8 object-contain" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="text-xs text-ink-mute">{p.size}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-ink-soft">{categoryBySlug[p.category].name}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{collectionBySlug[p.collection].name}</td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{formatPrice(p.price)}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{p.badge ?? '—'}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <Link to={`/admin/products/${p.slug}`} className={btn.icon} aria-label={`Edit ${p.name}`}>
                        <Pencil className="size-4" />
                      </Link>
                      <button type="button" onClick={() => remove(p.slug, p.name)} className={btn.icon} aria-label={`Delete ${p.name}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-ink-mute">
        Changes are saved in this browser.{' '}
        <button
          type="button"
          className="underline hover:text-ink"
          onClick={() => window.confirm('Reset the catalogue to the original 30 products? Your edits, new products and deletions will be lost.') && resetProducts()}
        >
          Reset to the original catalogue
        </button>
      </p>
    </div>
  )
}
