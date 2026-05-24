import { AnimatePresence, motion } from 'framer-motion'
import { Bot, CheckSquare, FileText, ListTodo, Sparkles, X } from 'lucide-react'

const quickActions = [
  { id: 'next', label: '生成下一步行动', icon: ListTodo },
  { id: 'check', label: '检查缺失项', icon: CheckSquare },
  { id: 'timeline', label: '加入时间轴', icon: Sparkles },
  { id: 'outline', label: '生成文档提纲', icon: FileText },
]

export default function AIAssistantFloating({ open, pageTitle, assistantMessage, activeProject, onClose, onQuickAction }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="关闭 AI 助手遮罩"
            className="fixed inset-0 z-50 bg-ink/18 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            data-panel="ai-assistant"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-assistant-title"
            initial={{ opacity: 0, x: 28, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 right-4 z-[60] w-[min(420px,calc(100vw-2rem))] overflow-hidden rounded-[1.4rem] border border-border bg-surface shadow-shell"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border/70 bg-paper/70 p-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-border bg-cream/55 text-accent">
                  <Bot className="h-5 w-5" />
                  <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-sea" />
                </div>
                <div className="min-w-0">
                  <h2 id="ai-assistant-title" className="font-display text-xl font-semibold text-ink">
                    AI 助手
                  </h2>
                  <p className="font-ui mt-0.5 truncate text-xs font-medium text-muted">
                    当前上下文：{pageTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted transition hover:bg-cream hover:text-ink active:scale-95"
                aria-label="关闭 AI 助手"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-[1.15rem] border border-border bg-cream/38 p-4">
                <div className="font-ui text-xs font-bold text-muted">当前建议</div>
                <p className="mt-2 text-sm leading-7 text-ink/74" aria-live="polite">
                  {assistantMessage}
                </p>
              </div>

              <div>
                <div className="font-ui text-xs font-bold text-muted">快捷操作</div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {quickActions.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onQuickAction(id, label)}
                      className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-paper px-3 py-2 text-left text-sm font-bold text-muted transition hover:border-accent/30 hover:bg-cream/70 hover:text-ink active:scale-[0.99]"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-accent" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-[1rem] border border-border bg-surface p-3">
                <div className="h-12 w-12 shrink-0 rounded-[44%_56%_48%_52%] border border-accent/20 bg-paper">
                  <div className="mx-auto mt-5 h-1.5 w-6 rounded-full bg-accent/45" />
                </div>
                <p className="text-xs leading-5 text-muted">
                  {activeProject.name} 正在推进中，我会优先围绕交付物、时间轴和检查结果给建议。
                </p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
