import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Play, Sparkles, X } from 'lucide-react'

export default function SkillDetailDrawer({ skill, open, onClose, onJoin, onRunAction }) {
  if (!skill) return null

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="关闭 Skill 详情遮罩"
            onClick={onClose}
            className="fixed inset-0 z-50 bg-ink/10 backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="skill-detail-title"
            initial={{ x: 36, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 28, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-3 right-3 top-3 z-[60] flex w-[min(430px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.45rem] border border-border bg-surface shadow-shell"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border/70 bg-paper/75 p-5">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-cream/45 px-3 py-1 text-xs font-bold text-accent">
                  <Sparkles className="h-3.5 w-3.5" />
                  {skill.status}
                </div>
                <h2 id="skill-detail-title" className="font-display mt-3 text-3xl font-semibold leading-tight text-ink">
                  {skill.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted transition hover:bg-cream hover:text-ink active:scale-95"
                aria-label="关闭 Skill 详情"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <InfoBlock title="适用场景">{skill.scene}</InfoBlock>
              <InfoBlock title="能做什么">{skill.capability}</InfoBlock>

              <section className="rounded-[1.15rem] border border-border bg-cream/35 p-4">
                <h3 className="font-ui text-sm font-bold text-muted">可执行动作</h3>
                <div className="mt-3 space-y-2.5">
                  {skill.actions.map((action) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => onRunAction(skill, action)}
                      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left text-sm font-bold text-muted transition hover:border-accent/25 hover:bg-paper hover:text-ink active:scale-[0.99]"
                    >
                      <span>{action}</span>
                      <Play className="h-4 w-4 shrink-0 text-accent" />
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="border-t border-border/70 bg-paper/70 p-5">
              <button type="button" onClick={() => onJoin(skill)} className="btn-primary w-full">
                <CheckCircle2 className="h-4 w-4" />
                加入当前项目流程
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function InfoBlock({ title, children }) {
  return (
    <section className="rounded-[1.15rem] border border-border bg-paper/70 p-4">
      <h3 className="font-ui text-sm font-bold text-muted">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-ink/70">{children}</p>
    </section>
  )
}
