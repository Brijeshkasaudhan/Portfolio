import { AnimatePresence, motion } from 'framer-motion'
import { EDITORIAL_EASE } from './motion'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 px-4"
    >
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="inline-flex max-w-[calc(100vw-2rem)] items-center gap-2.5 whitespace-nowrap border border-ink bg-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-canvas"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
