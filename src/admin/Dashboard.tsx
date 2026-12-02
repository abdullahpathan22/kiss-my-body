import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { categoryBySlug } from '@/lib/catalog'
import { formatPrice } from '@/config'
import { useShop, type Order } from '@/store/shop'
import { AreaChart, BarList, type Point } from './charts'
import { btn, Card, Empty, PageHeader, Stat, StatusPill, fmtDateTime } from './ui'

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
] as const

const counted = (o: Order) => o.status !== 'cancelled'
const dayKey = (d: Date) => d.toISOString().slice(0, 10)

export function Dashboard() {
  const orders = useShop((s) => s.orders)
  const products = useShop((s) => s.products)
  const loadSample = useShop((s) => s.loadSampleOrders)
  const clearSample = useShop((s) => s.clearSampleOrders)
  const [days, setDays] = useState<number>(30)
  const hasSample = orders.some((o) => o.sample)

  const stats = useMemo(() => {
    const since = new Date()
    since.setHours(0, 0, 0, 0)
    since.setDate(since.getDate() - (days - 1))
    const inRange = orders.filter((o) => new Date(o.createdAt) >= since)
    const valid = inRange.filter(counted)
    const revenue = valid.reduce((s, o) => s + o.total, 0)
    const items = valid.reduce((s, o) => s + o.items.reduce((n, i) => n + i.qty, 0), 0)

    // revenue per day
    const byDay = new Map<string, { value: number; count: number }>()
    valid.forEach((o) => {
      const k = dayKey(new Date(o.createdAt))
      const cur = byDay.get(k) ?? { value: 0, count: 0 }
      byDay.set(k, { value: cur.value + o.total, count: cur.count + 1 })
    })
    const series: Point[] = []
    for (let i = 0; i < days; i++) {
      const d = new Date(since)
      d.setDate(since.getDate() + i)
      const v = byDay.get(dayKey(d))
      series.push({
        label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        value: v?.value ?? 0,
        note: `${v?.count ?? 0} order${v?.count === 1 ? '' : 's'}`,
      })
    }

    // revenue by category & top products
    const cat = new Map<string, { value: number; qty: number }>()
    const prod = new Map<string, { name: string; value: number; qty: number }>()
    valid.forEach((o) =>
      o.items.forEach((i) => {
        const c = cat.get(i.category) ?? { value: 0, qty: 0 }
        cat.set(i.category, { value: c.value + i.price * i.qty, qty: c.qty + i.qty })
        const p = prod.get(i.slug) ?? { name: i.name, value: 0, qty: 0 }
        prod.set(i.slug, { name: i.name, value: p.value + i.price * i.qty, qty: p.qty + i.qty })
      }),
    )
    const byCategory: Point[] = [...cat.entries()]
      .map(([k, v]) => ({ label: categoryBySlug[k as keyof typeof categoryBySlug]?.plural ?? k, value: v.value, note: `${v.qty} sold` }))
      .sort((a, b) => b.value - a.value)
    const top = [...prod.entries()].map(([slug, v]) => ({ slug, ...v })).sort((a, b) => b.value - a.value).slice(0, 5)

    return { revenue, count: valid.length, aov: valid.length ? revenue / valid.length : 0, items, series, byCategory, top, recent: orders.slice(0, 5), open: orders.filter((o) => o.status === 'pending' || o.status === 'processing').length }
  }, [orders, days])

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Dashboard"
        subtitle={`${products.length} products · ${orders.length} orders${hasSample ? ' (includes sample data)' : ''}`}
        actions={
          <>
            <div className="flex rounded-full border border-ink/15 p-0.5" role="group" aria-label="Date range">
              {RANGES.map((r) => (
                <button
                  key={r.days}
                  type="button"
                  onClick={() => setDays(r.days)}
                  className={clsx('rounded-full px-3 py-1.5 text-sm font-medium transition', days === r.days ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink')}
                >
                  {r.label}
                </button>
              ))}
            </div>
            {hasSample ? (
              <button type="button" className={btn.ghost} onClick={clearSample}>
                Remove sample orders
              </button>
            ) : (
              <button type="button" className={btn.ghost} onClick={loadSample}>
                Load sample orders
              </button>
            )}
          </>
        }
      />

      {orders.length === 0 && (
        <Empty>
          No orders yet. Orders placed at checkout show up here. To preview the charts, use <b>Load sample orders</b> (clearly marked, removable in one click).
        </Empty>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Revenue" value={formatPrice(stats.revenue)} hint={`Last ${days} days, excl. cancelled`} />
        <Stat label="Orders" value={String(stats.count)} hint={`${stats.open} open right now`} />
        <Stat label="Avg. order value" value={formatPrice(Math.round(stats.aov))} />
        <Stat label="Items sold" value={String(stats.items)} />
      </div>

      <Card title={`Revenue, last ${days} days`}>
        <AreaChart data={stats.series} format={(v) => formatPrice(v)} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Sales by category">
          {stats.byCategory.length ? <BarList data={stats.byCategory} format={(v) => formatPrice(v)} /> : <p className="text-sm text-ink-mute">No sales in this range.</p>}
        </Card>
        <Card title="Top products">
          {stats.top.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-mute">
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 text-right font-medium">Sold</th>
                  <th className="pb-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {stats.top.map((p) => (
                  <tr key={p.slug}>
                    <td className="py-2.5">{p.name}</td>
                    <td className="py-2.5 text-right tabular-nums">{p.qty}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">{formatPrice(p.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-ink-mute">No sales in this range.</p>
          )}
        </Card>
      </div>

      <Card
        title="Recent orders"
        actions={
          <Link to="/admin/orders" className="text-sm font-medium text-ink-mute hover:text-ink">
            View all
          </Link>
        }
      >
        {stats.recent.length ? (
          <ul className="divide-y divide-ink/8">
            {stats.recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="font-medium">{o.id}</span>
                <span className="text-ink-mute">{o.customer.name}</span>
                <span className="text-ink-mute">{fmtDateTime(o.createdAt)}</span>
                <StatusPill status={o.status} />
                <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-mute">No orders yet.</p>
        )}
      </Card>
    </div>
  )
}
