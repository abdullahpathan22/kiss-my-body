import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, TicketPercent, ExternalLink } from 'lucide-react'
import { useEffect } from 'react'
import clsx from 'clsx'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
]

/**
 * Admin panel shell. Reached only by typing /admin (nothing on the site links
 * here) and has NO login yet; add authentication before going live.
 */
export function AdminLayout() {
  // keep the admin out of search engines
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    document.title = 'Admin — Kiss My Body'
    return () => meta.remove()
  }, [])

  return (
    <div className="min-h-screen bg-[#faf8f9] text-ink md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-b border-ink/10 bg-white md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-6">
          <Link to="/admin" className="block leading-none">
            <span className="text-lg font-semibold tracking-tight">Kiss My Body</span>
            <span className="mt-1 block text-xs text-ink-mute">Admin</span>
          </Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0" aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-ink text-white' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
                )
              }
            >
              <Icon className="size-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <a href="/" target="_blank" rel="noreferrer" className="mx-3 mt-6 hidden items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-mute hover:text-ink md:flex">
          <ExternalLink className="size-4" /> View store
        </a>
      </aside>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
