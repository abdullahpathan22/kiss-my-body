import { Link } from 'react-router-dom'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import type { ReactNode } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLenis } from 'lenis/react'
import { collections } from '@/lib/catalog'
import { STORE } from '@/config'
import { NewsletterForm } from '@/components/ui/NewsletterForm'

const YEAR = new Date().getFullYear()

const SHOP = [
  { to: '/shop', label: 'Shop all' },
  { to: '/shop?category=fragrance', label: 'Perfumes' },
  { to: '/shop?category=perfume-lotion', label: 'Perfume Lotions' },
  { to: '/shop?category=shower-gel', label: 'Shower Gels' },
]

export function Footer() {
  const lenis = useLenis()

  return (
    <footer className="relative mt-16 bg-blush-soft text-ink md:mt-24">
      {/* wavy top edge: a soft, irregular curve instead of a straight line between the page and the footer */}
      <svg
        aria-hidden
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-full block h-12 w-full fill-blush-soft md:h-20"
      >
        <path d="M0 58 C 120 20 240 12 380 36 C 520 60 600 84 760 70 C 920 56 990 16 1140 22 C 1270 28 1360 54 1440 44 L 1440 90 L 0 90 Z" />
      </svg>
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="font-display text-4xl leading-[1.05] md:text-5xl">Love letters, scented.</p>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-soft">
            New drops, restocks and members-only treats, straight to your inbox. No spam, just sweetness.
          </p>
          <NewsletterForm className="mt-6 max-w-md" />
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-6 md:col-start-7">
          <FooterCol title="Shop">
            {SHOP.map((l) => (
              <FooterLink key={l.to} to={l.to}>
                {l.label}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Collections">
            {collections.map((c) => (
              <FooterLink key={c.slug} to={`/collections/${c.slug}`}>
                {c.name.replace('The ', '')}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Kiss My Body">
            <FooterLink to="/about">Our story</FooterLink>
            <FooterLink to="/contact">Contact us</FooterLink>
            <FooterLink to="/wishlist">Wishlist</FooterLink>
            <a href={STORE.instagram} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 text-ink-soft transition hover:text-ink">
              <InstagramIcon className="size-4" /> Instagram
            </a>
          </FooterCol>
        </div>
      </div>

      <div className="container-x flex flex-col items-center justify-between gap-3 border-t border-ink/15 py-6 text-sm text-ink-soft md:flex-row">
        <p>© {YEAR} Kiss My Body. All rights reserved.</p>
        <p>
          Designed and developed by{' '}
          <a href="https://www.kynthos.co/" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline-offset-4 hover:underline">
            Kynthos
          </a>
        </p>
        <button
          type="button"
          onClick={() => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))}
          className="inline-flex items-center gap-2 font-semibold text-ink transition hover:opacity-70"
        >
          Back to top <ArrowUp className="size-3.5" />
        </button>
      </div>
    </footer>
  )
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="eyebrow text-ink">{title}</p>
      <div className="mt-4 flex flex-col gap-2.5 text-[15px]">{children}</div>
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="w-fit text-ink-soft transition hover:translate-x-1 hover:text-ink">
      {children}
    </Link>
  )
}
