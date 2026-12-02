import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import clsx from 'clsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Front-end only: validates and shows a success state.
 * Hook `onSubscribe` up to your email provider / API when ready.
 */
export function NewsletterForm({ dark = false, className }: { dark?: boolean; className?: string }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setDone(true)
  }

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={clsx('flex items-center gap-3 rounded-full px-5 py-4 font-semibold', dark ? 'bg-white/10' : 'bg-white')}
            role="status"
          >
            <span className="grid size-7 place-items-center rounded-full bg-rose text-white">
              <Check className="size-4" strokeWidth={3} />
            </span>
            You’re on the list. Check your inbox for a little something 💌
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0, y: -10 }} onSubmit={submit} noValidate>
            <div
              className={clsx(
                'flex items-center gap-2 rounded-full p-1.5 pl-5 transition focus-within:ring-4',
                dark ? 'border border-white/60 bg-white/15 focus-within:ring-white/30' : 'border border-ink/10 bg-white focus-within:ring-rose/15',
              )}
            >
              <label htmlFor={dark ? 'nl-dark' : 'nl-light'} className="sr-only">
                Email address
              </label>
              <input
                id={dark ? 'nl-dark' : 'nl-light'}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="your@email.com"
                aria-invalid={!!error}
                aria-describedby={error ? 'nl-error' : undefined}
                className={clsx('min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none', dark ? 'text-white placeholder:text-white/85' : 'placeholder:text-ink-mute')}
              />
              <button type="submit" className={clsx('btn shrink-0 px-5 py-3', dark ? 'bg-white text-ink hover:bg-ink hover:text-white' : 'btn-primary')}>
                Subscribe <ArrowRight className="size-4" />
              </button>
            </div>
            {error && (
              <p id="nl-error" className={clsx('mt-2 pl-5 text-sm font-semibold', dark ? 'text-white' : 'text-rose')} role="alert">
                {error}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
