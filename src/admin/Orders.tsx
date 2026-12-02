import { ChevronDown, Search, Trash2 } from 'lucide-react'
import { Fragment, useMemo, useState } from 'react'
import clsx from 'clsx'
import { formatPrice } from '@/config'
import { ORDER_STATUSES, useShop, type OrderStatus } from '@/store/shop'
import { btn, Empty, PageHeader, StatusPill, field, fmtDateTime } from './ui'

export function Orders() {
  const orders = useShop((s) => s.orders)
  const setStatus = useShop((s) => s.setOrderStatus)
  const deleteOrder = useShop((s) => s.deleteOrder)
  const [filter, setFilter] = useState<'all' | OrderStatus>('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length }
    ORDER_STATUSES.forEach((s) => (c[s] = orders.filter((o) => o.status === s).length))
    return c
  }, [orders])

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return orders.filter(
      (o) => (filter === 'all' || o.status === filter) && (!t || `${o.id} ${o.customer.name} ${o.customer.email} ${o.customer.city}`.toLowerCase().includes(t)),
    )
  }, [orders, filter, q])

  return (
    <div className="grid gap-6">
      <PageHeader title="Orders" subtitle="Orders placed at checkout. Change a status to move it along." />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Filter by status">
          {(['all', ...ORDER_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={filter === s}
              onClick={() => setFilter(s)}
              className={clsx('rounded-full px-3 py-1.5 text-sm font-medium capitalize transition', filter === s ? 'bg-ink text-white' : 'text-ink-soft hover:bg-ink/5')}
            >
              {s} <span className="tabular-nums opacity-60">{counts[s]}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full md:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
          <span className="sr-only">Search orders</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order ID, name, email, city" className={`${field} pl-10`} />
        </label>
      </div>

      {list.length === 0 ? (
        <Empty>{orders.length === 0 ? 'No orders yet. They appear here as soon as someone checks out.' : 'No orders match this filter.'}</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-ink/10 text-left text-xs text-ink-mute">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 text-right font-medium">Items</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {list.map((o) => {
                const expanded = open === o.id
                return (
                  <Fragment key={o.id}>
                    <tr className="hover:bg-ink/[0.02]">
                      <td className="px-4 py-3 font-medium">
                        {o.id}
                        {o.sample && <span className="ml-2 rounded bg-ink/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink-mute">Sample</span>}
                      </td>
                      <td className="px-4 py-3 text-ink-soft">{fmtDateTime(o.createdAt)}</td>
                      <td className="px-4 py-3">
                        <p>{o.customer.name}</p>
                        <p className="text-xs text-ink-mute">{o.customer.city}</p>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatPrice(o.total)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StatusPill status={o.status} />
                          <label className="sr-only" htmlFor={`st-${o.id}`}>
                            Change status of {o.id}
                          </label>
                          <select
                            id={`st-${o.id}`}
                            value={o.status}
                            onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                            className="rounded-lg border border-ink/15 bg-white px-2 py-1 text-xs capitalize outline-none focus:border-ink/40"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setOpen(expanded ? null : o.id)} className={btn.icon} aria-expanded={expanded} aria-label={`Details of ${o.id}`}>
                            <ChevronDown className={clsx('size-4 transition-transform', expanded && 'rotate-180')} />
                          </button>
                          <button
                            type="button"
                            onClick={() => window.confirm(`Delete order ${o.id}? This can't be undone.`) && deleteOrder(o.id)}
                            className={btn.icon}
                            aria-label={`Delete ${o.id}`}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="bg-ink/[0.015]">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="grid gap-6 md:grid-cols-2">
                            <div className="text-sm">
                              <p className="font-semibold">Customer</p>
                              <p className="mt-1">{o.customer.name}</p>
                              <p className="text-ink-soft">{o.customer.email}</p>
                              <p className="text-ink-soft">{o.customer.phone}</p>
                              <p className="mt-2 text-ink-soft">
                                {o.customer.address}, {o.customer.city}
                                {o.customer.state ? `, ${o.customer.state}` : ''} {o.customer.postcode}
                              </p>
                              <p className="mt-2 text-ink-soft">Payment: {o.payment === 'online' ? 'Paid online' : 'Cash on delivery'}</p>
                            </div>
                            <div className="text-sm">
                              <p className="font-semibold">Items</p>
                              <ul className="mt-1 divide-y divide-ink/8">
                                {o.items.map((i) => (
                                  <li key={i.slug} className="flex justify-between gap-3 py-1.5">
                                    <span>
                                      {i.name} <span className="text-ink-mute">× {i.qty}</span>
                                    </span>
                                    <span className="tabular-nums">{formatPrice(i.price * i.qty)}</span>
                                  </li>
                                ))}
                              </ul>
                              <dl className="mt-2 grid gap-1 border-t border-ink/10 pt-2 text-ink-soft">
                                <div className="flex justify-between">
                                  <dt>Subtotal</dt>
                                  <dd className="tabular-nums">{formatPrice(o.subtotal)}</dd>
                                </div>
                                {o.discount > 0 && (
                                  <div className="flex justify-between">
                                    <dt>Discount {o.coupon && `(${o.coupon})`}</dt>
                                    <dd className="tabular-nums">−{formatPrice(o.discount)}</dd>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                  <dt>Delivery</dt>
                                  <dd className="tabular-nums">{o.delivery ? formatPrice(o.delivery) : 'Free'}</dd>
                                </div>
                                <div className="flex justify-between font-semibold text-ink">
                                  <dt>Total</dt>
                                  <dd className="tabular-nums">{formatPrice(o.total)}</dd>
                                </div>
                              </dl>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
