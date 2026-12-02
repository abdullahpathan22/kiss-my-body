import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ImagePlus } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { categories, collections } from '@/lib/catalog'
import { useShop } from '@/store/shop'
import type { Badge, Category, CollectionSlug, Product } from '@/data/types'
import { btn, Card, Label, PageHeader, field } from './ui'

const FORMAT: Record<Category, string> = {
  'eau-de-parfum': 'Eau de Parfum',
  'eau-de-toilette': 'Eau de Toilette',
  'perfume-lotion': 'Perfume Lotion',
  'shower-gel': 'Perfume Shower Gel',
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')

/** Shrinks an uploaded image to at most 900px and returns it as a WebP data URL */
function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/webp', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

interface FormState {
  name: string
  category: Category
  collection: CollectionSlug
  format: string
  size: string
  price: string
  badge: '' | Badge
  description: string
  notes: string
  image: string
}

export function ProductForm() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const products = useShop((s) => s.products)
  const addProduct = useShop((s) => s.addProduct)
  const updateProduct = useShop((s) => s.updateProduct)
  const existing = slug ? products.find((p) => p.slug === slug) : undefined
  const isNew = !existing

  const [f, setF] = useState<FormState>(() => ({
    name: existing?.name ?? '',
    category: existing?.category ?? 'eau-de-parfum',
    collection: existing?.collection ?? 'signature',
    format: existing?.format ?? FORMAT['eau-de-parfum'],
    size: existing?.size ?? '',
    price: existing ? String(existing.price) : '',
    badge: existing?.badge ?? '',
    description: existing?.description ?? '',
    notes: existing?.notes?.join(', ') ?? '',
    image: existing?.images.full[0] ?? '',
  }))
  const [error, setError] = useState('')
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }))

  if (slug && !existing) {
    return (
      <div className="grid gap-4">
        <p>That product doesn’t exist.</p>
        <Link to="/admin/products" className={btn.ghost}>
          Back to products
        </Link>
      </div>
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const price = Number(f.price)
    if (!f.name.trim()) return setError('Please add a product name.')
    if (!Number.isFinite(price) || price <= 0) return setError('Please add a price above ₹0.')
    if (!f.image) return setError('Please add a product image.')
    const newSlug = existing?.slug ?? slugify(`${f.name}-${f.category === 'eau-de-parfum' ? '' : f.category}`).replace(/-+$/, '')
    if (isNew && products.some((p) => p.slug === newSlug)) return setError('A product with this name and category already exists.')

    const notes = f.notes
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean)
    const imagesChanged = f.image !== existing?.images.full[0]
    const product: Product = {
      // keep fields the form doesn't edit (scent family, accent colour, highlights…)
      ...(existing ?? {
        scent: slugify(f.name),
        vibe: '',
        highlights: [],
        families: [],
        accent: '#E5245E',
        tint: '#FFFFFF',
      }),
      slug: newSlug,
      name: f.name.trim(),
      category: f.category,
      collection: f.collection,
      format: f.format.trim() || FORMAT[f.category],
      size: f.size.trim(),
      price: Math.round(price),
      badge: f.badge || undefined,
      description: f.description.trim(),
      notes: notes.length ? notes : undefined,
      images: imagesChanged || !existing ? { alpha: true, full: [f.image], thumb: [f.image] } : existing.images,
    } as Product

    if (existing) updateProduct(existing.slug, product)
    else addProduct(product)
    navigate('/admin/products')
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <Link to="/admin/products" className="inline-flex w-fit items-center gap-2 text-sm text-ink-mute hover:text-ink">
        <ArrowLeft className="size-4" /> Products
      </Link>
      <PageHeader title={isNew ? 'Add product' : `Edit ${existing.name}`} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <Row label="Name" className="sm:col-span-2">
              <input className={field} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Cherry Crush" />
            </Row>
            <Row label="Category">
              <select
                className={field}
                value={f.category}
                onChange={(e) => {
                  const c = e.target.value as Category
                  setF((s) => ({ ...s, category: c, format: s.format === FORMAT[s.category] ? FORMAT[c] : s.format }))
                }}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Row>
            <Row label="Collection">
              <select className={field} value={f.collection} onChange={(e) => set('collection', e.target.value as CollectionSlug)}>
                {collections.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Row>
            <Row label="Price (₹)">
              <input className={field} inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value.replace(/[^\d.]/g, ''))} placeholder="499" />
            </Row>
            <Row label="Size">
              <input className={field} value={f.size} onChange={(e) => set('size', e.target.value)} placeholder="50 ml" />
            </Row>
            <Row label="Format" hint="Shown on product pages">
              <input className={field} value={f.format} onChange={(e) => set('format', e.target.value)} />
            </Row>
            <Row label="Badge">
              <select className={field} value={f.badge} onChange={(e) => set('badge', e.target.value as FormState['badge'])}>
                <option value="">None</option>
                <option value="New">New</option>
                <option value="Bestseller">Bestseller</option>
                <option value="Limited">Limited</option>
              </select>
            </Row>
            <Row label="Scent notes" hint="Comma separated" className="sm:col-span-2">
              <input className={field} value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Cherry, Rose, Vanilla" />
            </Row>
            <Row label="Description" className="sm:col-span-2">
              <textarea rows={4} className={`${field} resize-none`} value={f.description} onChange={(e) => set('description', e.target.value)} />
            </Row>
          </div>
        </Card>

        <Card title="Image">
          <label className="grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-ink/20 transition hover:border-ink/40">
            {f.image ? (
              <img src={f.image} alt="" className="size-full object-contain p-3" />
            ) : (
              <span className="flex flex-col items-center gap-2 text-sm text-ink-mute">
                <ImagePlus className="size-6" /> Upload image
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) set('image', await readImage(file))
              }}
            />
          </label>
          <p className="mt-2 text-xs text-ink-mute">Click to upload. A PNG/WebP on a transparent or white background works best.</p>
          <Row label="…or image URL" className="mt-4">
            <input className={field} value={f.image.startsWith('data:') ? '' : f.image} onChange={(e) => set('image', e.target.value)} placeholder="https://…" />
          </Row>
        </Card>
      </div>

      {error && (
        <p className="text-sm font-medium text-rose-deep" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className={btn.primary}>
          {isNew ? 'Add product' : 'Save changes'}
        </button>
        <Link to="/admin/products" className={btn.ghost}>
          Cancel
        </Link>
      </div>
    </form>
  )
}

function Row({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={className}>
      <Label hint={hint}>{label}</Label>
      {children}
    </label>
  )
}
