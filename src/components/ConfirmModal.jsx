import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'

export default function ConfirmModal({
  open,
  title = '确认操作',
  message,
  detail,
  confirmText = '确认',
  cancelText = '取消',
  onConfirm,
  onCancel,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/10 px-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="presentation"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-[0_24px_80px_rgba(52,43,37,0.16)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="confirm-modal-title" className="font-display text-xl font-semibold text-ink">
                    {title}
                  </h2>
                  {message && <p className="mt-2 text-sm leading-6 text-muted">{message}</p>}
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-cream/45 text-muted transition hover:bg-paper hover:text-ink active:scale-95"
                aria-label="关闭"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detail && (
              <div className="mt-4 rounded-xl border border-border bg-cream/42 p-4 text-sm leading-6 text-muted">
                {detail}
              </div>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={onCancel} className="btn-secondary">
                {cancelText}
              </button>
              <button type="button" onClick={onConfirm} className="btn-primary">
                {confirmText}
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
