import { Pencil, Shuffle, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import clsx from 'clsx'
import { formatPrice } from '@/config'
import { randomCode, useShop, type Coupon } from '@/store/shop'
import { btn, Card, Empty, Label, PageHeader, field, fmtDate } from './ui'

const blank = (): Coupon => ({ code: randomCode(), type: 'percent', value: 10, minOrder: 0, expires: '', active: true, uses: 0, createdAt: new Date().toISOString() })

const describe = (c: Coupon) => `${c.type === 'percent' ? `${c.value}% off` : `${formatPrice(c.value)} off`}${c.minOrder ? ` over ${formatPrice(c.minOrder)}` : ''}`
const isExpired = (c: Coupon) => !!c.expires && new Date(`${c.expires}T23:59:59`) < new Date()

export function Coupons() {
  const coupons = useShop((s) => s.coupons)
  const saveCoupon = useShop((s) => s.saveCoupon)
  const deleteCoupon = useShop((s) => s.deleteCoupon)
  const [draft, setDraft] = useState<Coupon>(blank)
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState('')
  const set = <K extends keyof Coupon>(k: K, v: Coupon[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const code = draft.code.trim().toUpperCase().replace(/\s+/g, '')
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return setError('Code must be 3–20 letters or numbers.')
    if (!(draft.value > 0) || (draft.type === 'percent' && draft.value > 100)) return setError(draft.type === 'percent' ? 'Percent must be 1–100.' : 'Amount must be above ₹0.')
    if (coupons.some((c) => c.code === code && c.code !== editing)) return setError('That code already exists.')
    saveCoupon({ ...draft, code }, editing ?? undefined)
    setDraft(blank())
    setEditing(null)
    setError('')
  }

  return (
    <div className="grid gap-6">
      <PageHeader title="Coupons" subtitle="Create discount codes customers can enter at checkout." />

      <Card title={editing ? `Edit ${editing}` : 'New coupon'}>
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
          <label className="lg:col-span-2">
            <Label>Code</Label>
            <div className="flex gap-2">
              <input className={`${field} uppercase`} value={draft.code} onChange={(e) => set('code', e.target.value)} />
              <button type="button" onClick={() => set('code', randomCode())} className={btn.ghost} aria-label="Generate a random code" title="Generate">
                <Shuffle className="size-4" />
              </button>
            </div>
          </label>
          <label>
            <Label>Type</Label>
            <select className={field} value={draft.type} onChange={(e) => set('type', e.target.value as Coupon['type'])}>
              <option value="percent">% off</option>
              <option value="flat">₹ off</option>
            </select>
          </label>
          <label>
            <Label>{draft.type === 'percent' ? 'Percent' : 'Amount (₹)'}</Label>
            <input className={field} inputMode="numeric" value={draft.value || ''} onChange={(e) => set('value', Number(e.target.value.replace(/\D/g, '')))} />
          </label>
          <label>
            <Label>Min. order (₹)</Label>
            <input className={field} inputMode="numeric" value={draft.minOrder || ''} placeholder="0" onChange={(e) => set('minOrder', Number(e.target.value.replace(/\D/g, '')))} />
          </label>
          <label>
            <Label hint="optional">Expires</Label>
            <input type="date" className={field} value={draft.expires} onChange={(e) => set('expires', e.target.value)} />
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.active} onChange={(e) => set('active', e.target.checked)} className="size-4 accent-[#22091f]" /> Active
            </label>
            <span className="text-sm text-ink-mute">{describe(draft)}</span>
            <div className="ml-auto flex gap-2">
              {editing && (
                <button
                  type="button"
                  className={btn.ghost}
                  onClick={() => {
                    setEditing(null)
                    setDraft(blank())
                    setError('')
                  }}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className={btn.primary}>
                {editing ? 'Save coupon' : 'Create coupon'}
              </button>
            </div>
          </div>
          {error && (
            <p className="text-sm font-medium text-rose-deep sm:col-span-2 lg:col-span-6" role="alert">
              {error}
            </p>
          )}
        </form>
      </Card>

      {coupons.length === 0 ? (
        <Empty>No coupons yet. Create one above and share the code with customers.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-ink/10 text-left text-xs text-ink-mute">
              <tr>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Discount</th>
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 text-right font-medium">Uses</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {coupons.map((c) => {
                const expired = isExpired(c)
                return (
                  <tr key={c.code} className="hover:bg-ink/[0.02]">
                    <td className="px-4 py-3 font-mono font-semibold">{c.code}</td>
                    <td className="px-4 py-3 text-ink-soft">{describe(c)}</td>
                    <td className="px-4 py-3 text-ink-soft">{c.expires ? fmtDate(`${c.expires}T00:00:00`) : 'Never'}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{c.uses}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => saveCoupon({ ...c, active: !c.active })}
                        className={clsx(
                          'rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                          expired ? 'bg-ink/5 text-ink-soft ring-ink/15' : c.active ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-ink/5 text-ink-soft ring-ink/15',
                        )}
                        title="Click to switch on / off"
                      >
                        {expired ? 'Expired' : c.active ? 'Active' : 'Off'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className={btn.icon}
                          aria-label={`Edit ${c.code}`}
                          onClick={() => {
                            setDraft(c)
                            setEditing(c.code)
                            setError('')
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button type="button" className={btn.icon} aria-label={`Delete ${c.code}`} onClick={() => window.confirm(`Delete coupon ${c.code}?`) && deleteCoupon(c.code)}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
