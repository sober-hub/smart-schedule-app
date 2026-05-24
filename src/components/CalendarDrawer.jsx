import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, CheckCircle2, Clock3, X } from 'lucide-react'
import { useMemo, useState } from 'react'

function dateKey(date) {
  return date.toISOString().slice(0, 10)
}

function monthDays(anchor) {
  const year = anchor.getFullYear()
  const month = anchor.getMonth()
  const first = new Date(year, month, 1)
  const startOffset = first.getDay()
  const days = []
  for (let index = 0; index < startOffset; index += 1) days.push(null)
  const total = new Date(year, month + 1, 0).getDate()
  for (let day = 1; day <= total; day += 1) days.push(new Date(year, month, day))
  return days
}

function deadlineKey(value) {
  if (!value) return ''
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? '' : dateKey(parsed)
}

export default function CalendarDrawer({ open, onClose, tasks = [], deliverables = [] }) {
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()))
  const anchor = useMemo(() => new Date(), [])
  const days = useMemo(() => monthDays(anchor), [anchor])
  const stats = useMemo(() => {
    const map = {}
    days.filter(Boolean).forEach((day) => {
      map[dateKey(day)] = { pending: [], done: [], deadlines: [] }
    })
    tasks.forEach((task) => {
      const key = task.scheduledDate || dateKey(new Date())
      if (!map[key]) map[key] = { pending: [], done: [], deadlines: [] }
      if (task.status === '已完成') map[key].done.push(task)
      else map[key].pending.push(task)
    })
    deliverables.forEach((item) => {
      const key = deadlineKey(item.deadline)
      if (!key) return
      if (!map[key]) map[key] = { pending: [], done: [], deadlines: [] }
      map[key].deadlines.push(item)
    })
    return map
  }, [days, deliverables, tasks])
  const selected = stats[selectedDate] || { pending: [], done: [], deadlines: [] }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 bg-ink/10 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-title"
            onClick={(event) => event.stopPropagation()}
            initial={{ x: 32, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 32, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="ml-auto flex h-full w-full max-w-[440px] flex-col border-l border-border bg-surface p-5 shadow-[0_24px_80px_rgba(52,43,37,0.16)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="soft-chip inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  日历
                </div>
                <h2 id="calendar-title" className="font-display mt-3 text-2xl font-semibold text-ink">
                  {anchor.getFullYear()} 年 {anchor.getMonth() + 1} 月
                </h2>
              </div>
              <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-cream/45 text-muted">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted">
              {['日', '一', '二', '三', '四', '五', '六'].map((item) => (
                <div key={item} className="py-1">{item}</div>
              ))}
              {days.map((day, index) => {
                if (!day) return <div key={`empty-${index}`} />
                const key = dateKey(day)
                const dayStats = stats[key] || { pending: [], done: [], deadlines: [] }
                const active = key === selectedDate
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(key)}
                    className={`min-h-[64px] rounded-xl border p-1.5 text-left transition ${
                      active ? 'border-accent/35 bg-accent/10' : 'border-border bg-cream/35 hover:bg-paper'
                    }`}
                  >
                    <div className="font-ui text-xs font-bold text-ink">{day.getDate()}</div>
                    <div className="mt-1 space-y-0.5 text-[10px] leading-4 text-muted">
                      {dayStats.pending.length > 0 && <div>待 {dayStats.pending.length}</div>}
                      {dayStats.done.length > 0 && <div>完 {dayStats.done.length}</div>}
                      {dayStats.deadlines.length > 0 && <div className="text-accent">截止</div>}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-cream/35 p-4">
              <h3 className="font-display text-xl font-semibold text-ink">{selectedDate}</h3>
              <CalendarSection icon={Clock3} title="待处理事项" items={selected.pending} empty="当天暂无待处理事项" />
              <CalendarSection icon={CheckCircle2} title="已完成事项" items={selected.done} empty="当天暂无完成事项" />
              <CalendarSection icon={CalendarDays} title="截止交付物" items={selected.deadlines} empty="当天暂无截止项" nameKey="name" />
              <div className="mt-4 rounded-xl border border-border bg-surface p-3 text-sm leading-6 text-muted">
                建议：先处理 P0 / P1 任务，再补齐没有关联资料的交付物。
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CalendarSection({ icon: Icon, title, items, empty, nameKey = 'title' }) {
  return (
    <section className="mt-4">
      <div className="flex items-center gap-2 text-sm font-bold text-ink">
        <Icon className="h-4 w-4 text-muted" />
        {title}
      </div>
      {items.length ? (
        <div className="mt-2 space-y-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-muted">
              {item[nameKey] || item.title}
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      )}
    </section>
  )
}
