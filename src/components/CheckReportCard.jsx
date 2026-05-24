import { motion } from 'framer-motion'
import { CheckCircle2, CircleAlert, Plus, TriangleAlert } from 'lucide-react'

const iconMap = {
  missing: CircleAlert,
  risk: TriangleAlert,
  suggestion: CheckCircle2,
}

export default function CheckReportCard({ title, items, type = 'missing', onCreateAction }) {
  const Icon = iconMap[type] || CircleAlert
  const tone = type === 'risk' ? 'text-coral bg-coral/10' : type === 'suggestion' ? 'text-sea bg-sea/10' : 'text-sky bg-sky/10'

  return (
    <section className="rounded-[1.25rem] border border-border bg-surface p-5 shadow-paper">
      <div className="flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      </div>
      <div className="mt-5 space-y-3">
        {items.map((item, index) => {
          const content = typeof item === 'string' ? item : `${item.title}：${item.detail}`
          const badge = typeof item === 'string' ? index + 1 : item.level
          return (
            <motion.div
              key={content}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04 }}
              className="flex gap-3 rounded-xl border border-border bg-cream/40 p-4"
            >
              <span className={`grid h-7 min-w-7 place-items-center rounded-full text-xs font-medium ${tone}`}>{badge}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-6 text-muted">{content}</p>
                {(type === 'suggestion' || type === 'missing') && onCreateAction && (
                  <button type="button" onClick={() => onCreateAction(content)} className="btn-secondary mt-3">
                    <Plus className="h-4 w-4" />
                    生成行动任务
                  </button>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
