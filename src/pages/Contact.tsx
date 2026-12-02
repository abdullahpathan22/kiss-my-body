import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Clock, Mail, Phone } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import { SplitHeading } from '@/components/ui/Reveal'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { CONTACT, STORE } from '@/config'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Contact us. Only details filled in under CONTACT (src/config.ts) are shown.
 * The form opens the customer's own email app with the message ready to send
 * to CONTACT.email (nothing is pretended to be sent), so it only appears once
 * an email address is set.
 */
export function ContactPage() {
  useDocumentTitle('Contact us')
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({})
  const [sent, setSent] = useState(false)

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!form.name.trim()) next.name = 'Please tell us your name.'
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Please enter a valid email address.'
    if (form.message.trim().length < 5) next.message = 'Please write a short message.'
    setErrors(next)
    if (Object.keys(next).length) return
    const subject = encodeURIComponent(`Message from ${form.name.trim()}`)
    const body = encodeURIComponent(`${form.message.trim()}\n\n${form.name.trim()} · ${form.email.trim()}`)
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <div className="container-x grid gap-14 pb-24 pt-12 md:grid-cols-[1fr_1.1fr] md:gap-20 md:pt-16">
      {/* left: heading + details */}
      <div>
        <SplitHeading as="h1" immediate text="Contact *us*" className="font-display text-[clamp(48px,8vw,120px)] font-medium leading-[0.9]" />
        <motion.p
          className="mt-6 max-w-md text-lg text-ink-soft"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
        >
          Questions about a scent, an order or a gift? Get in touch and we'll get back to you.
        </motion.p>

        <motion.ul
          className="mt-10 grid gap-3"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } } }}
        >
          {CONTACT.email && (
            <Detail icon={<Mail className="size-5" />} label="Email" href={`mailto:${CONTACT.email}`}>
              {CONTACT.email}
            </Detail>
          )}
          {CONTACT.phone && (
            <Detail icon={<Phone className="size-5" />} label="Phone / WhatsApp" href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>
              {CONTACT.phone}
            </Detail>
          )}
          <Detail icon={<InstagramIcon className="size-5" />} label="Instagram" href={STORE.instagram}>
            @kissmybodyth
          </Detail>
          {CONTACT.hours && (
            <Detail icon={<Clock className="size-5" />} label="Hours">
              {CONTACT.hours}
            </Detail>
          )}
        </motion.ul>
      </div>

      {/* right: form (only when there's an email to send to) */}
      {CONTACT.email && (
      <motion.div
        className="rounded-[28px] border border-ink/10 bg-white p-6 md:p-10"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex min-h-[380px] flex-col items-center justify-center text-center"
              role="status"
            >
              <span className="grid size-14 place-items-center rounded-full bg-rose text-white">
                <Check className="size-7" strokeWidth={3} />
              </span>
              <p className="mt-6 font-display text-3xl">Almost there.</p>
              <p className="mt-2 max-w-xs text-ink-soft">Your email app opened with your message. Hit send there and we'll reply to {form.email}.</p>
            </motion.div>
          ) : (
            <motion.form key="form" exit={{ opacity: 0, y: -12 }} onSubmit={submit} noValidate className="grid gap-5">
              <Field label="Your name" error={errors.name}>
                <input value={form.name} onChange={set('name')} autoComplete="name" className={inputCls(!!errors.name)} />
              </Field>
              <Field label="Email" error={errors.email}>
                <input type="email" inputMode="email" value={form.email} onChange={set('email')} autoComplete="email" className={inputCls(!!errors.email)} />
              </Field>
              <Field label="Message" error={errors.message}>
                <textarea rows={5} value={form.message} onChange={set('message')} className={`${inputCls(!!errors.message)} resize-none`} />
              </Field>
              <button type="submit" className="btn btn-primary group mt-2 w-full py-4 sm:w-fit sm:px-8">
                Write email <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
      )}
    </div>
  )
}

const inputCls = (bad: boolean) =>
  `w-full rounded-2xl border bg-white px-4 py-3.5 text-[15px] outline-none transition focus:ring-4 ${
    bad ? 'border-rose focus:ring-rose/15' : 'border-ink/15 focus:border-ink/40 focus:ring-ink/5'
  }`

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error && (
        <span className="text-sm font-medium text-rose" role="alert">
          {error}
        </span>
      )}
    </label>
  )
}

function Detail({ icon, label, href, children }: { icon: ReactNode; label: string; href?: string; children: ReactNode }) {
  const body = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white">{icon}</span>
      <span>
        <span className="block text-[13px] font-semibold text-ink-soft">{label}</span>
        <span className="mt-0.5 block font-medium">{children}</span>
      </span>
    </>
  )
  return (
    <motion.li variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>
      {href ? (
        <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-ink/10 p-3 pr-5 transition-colors hover:border-ink/25">
          {body}
        </a>
      ) : (
        <div className="flex items-center gap-4 rounded-2xl border border-ink/10 p-3 pr-5">{body}</div>
      )}
    </motion.li>
  )
}
