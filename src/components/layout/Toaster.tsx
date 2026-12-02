import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useToasts } from '@/store/toast'

export function Toaster() {
  const toasts = useToasts((s) => s.toasts)
  const dismiss = useToasts((s) => s.dismiss)
  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-3 z-[90] flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end"
      aria-live="polite"
      role="status"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-3xl bg-ink p-2.5 pr-4 text-cream"
          >
            {t.image && (
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl p-1" style={{ background: t.tint ?? '#fff' }}>
                <img src={t.image} alt="" className="h-full w-full object-contain mix-blend-multiply" />
              </div>
            )}
            <div className="min-w-0 flex-1 py-1 pl-1">
              <p className="text-sm font-bold">{t.title}</p>
              {t.body && <p className="truncate text-xs text-white/60">{t.body}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} className="grid size-8 place-items-center rounded-full hover:bg-white/10" aria-label="Dismiss">
              <X className="size-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
