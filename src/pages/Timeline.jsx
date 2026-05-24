import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, CheckCircle2, Clock3, Inbox, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import CustomSelect from '../components/CustomSelect'

const HOURS = Array.from({ length: 14 }, (_, index) => index + 9)

const priorityTone = {
  P0: 'border-coral/30 bg-coral/10 text-coral',
  P1: 'border-accent/25 bg-accent/10 text-accent',
  P2: 'border-sun/40 bg-sun/20 text-ink/65',
  P3: 'border-border bg-cream/45 text-muted',
}

const statusTone = {
  未开始: 'border-border bg-cream/45 text-muted',
  进行中: 'border-sky/25 bg-sky/10 text-sky',
  已完成: 'border-sea/25 bg-sea/10 text-sea',
}

const emptyActionDraft = {
  title: '',
  deliverableId: '',
  priority: 'P1',
  estimatedMinutes: 40,
  deadline: '',
  reason: '',
}

function getStartTime(block) {
  return block.startTime || block.timeRange?.split(' - ')[0] || block.time?.split(' - ')[0] || '09:00'
}

function getEndTime(block) {
  return block.endTime || block.timeRange?.split(' - ')[1] || block.time?.split(' - ')[1] || '09:40'
}

function getHour(block) {
  return Number(getStartTime(block).split(':')[0] || 9)
}

function normalizeScheduleDraft(block) {
  return {
    id: block.id,
    actionTaskId: block.actionTaskId,
    title: block.title || '行动任务',
    startTime: getStartTime(block),
    endTime: getEndTime(block),
    status: block.status || '未开始',
    reason: block.reason || '',
  }
}

export default function Timeline({
  todaySchedule = [],
  actionTasks = [],
  deliverables = [],
  todayExecutionProgress = 0,
  highlightTaskId,
  isRegenerating,
  onTaskSelect,
  onRegenerate,
  onOpenCalendar,
  onAddActionTask,
  onScheduleActionTask,
  onSaveTimeBlock,
  onDeleteTimeBlock,
  onCompleteTimeBlock,
}) {
  const [editingBlock, setEditingBlock] = useState(null)
  const [addingAction, setAddingAction] = useState(false)
  const [taskPoolOpen, setTaskPoolOpen] = useState(false)

  const sortedSchedule = useMemo(
    () => [...todaySchedule].sort((a, b) => getStartTime(a).localeCompare(getStartTime(b))),
    [todaySchedule]
  )

  const scheduledActionIds = useMemo(() => new Set(sortedSchedule.map((block) => block.actionTaskId).filter(Boolean)), [sortedSchedule])
  const pendingPool = useMemo(
    () => actionTasks.filter((task) => task.status !== '已完成' && !scheduledActionIds.has(task.id)),
    [actionTasks, scheduledActionIds]
  )

  function deliverableName(id) {
    return deliverables.find((item) => item.id === id)?.name || deliverables.find((item) => item.id === id)?.title || '项目任务'
  }

  return (
    <div className="space-y-5">
      <section className="paper-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="soft-chip inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              执行计划
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold text-ink">今日行动安排器</h2>
            <p className="mt-2 text-sm leading-6 text-muted">按今天的可用时间安排当前项目行动任务。</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onRegenerate} disabled={isRegenerating} className="btn-secondary">
              {isRegenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock3 className="h-4 w-4" />}
              生成今日安排
            </button>
            <button type="button" onClick={() => setAddingAction(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              添加行动任务
            </button>
            <button type="button" onClick={() => setTaskPoolOpen(true)} className="btn-secondary">
              <Inbox className="h-4 w-4" />
              待排任务
            </button>
            <button type="button" onClick={onOpenCalendar} className="btn-secondary">
              <CalendarDays className="h-4 w-4" />
              查看日历
            </button>
          </div>
        </div>
      </section>

      <section className="paper-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-semibold text-ink">09:00 - 22:00</h3>
            <p className="mt-1 text-sm text-muted">时间块对应具体行动任务，优先级只作为排序和标签。</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="soft-chip">{sortedSchedule.length} 个时间块</span>
            <span className="soft-chip">今日执行 {todayExecutionProgress}%</span>
          </div>
        </div>

        <div className="mt-5 rounded-[1.2rem] border border-border bg-cream/30 p-3 sm:p-4">
          {HOURS.map((hour) => {
            const blocks = sortedSchedule.filter((block) => getHour(block) === hour)
            return (
              <div key={hour} className="grid grid-cols-[64px_24px_minmax(0,1fr)] gap-3 sm:grid-cols-[78px_28px_minmax(0,1fr)]">
                <div className="font-ui pt-3 text-sm font-bold text-muted">{String(hour).padStart(2, '0')}:00</div>
                <div className="relative flex justify-center">
                  <div className="h-full w-px bg-border" />
                  <div className="absolute top-4 h-2.5 w-2.5 rounded-full border border-border bg-surface" />
                </div>
                <div className="min-h-[88px] pb-3">
                  {blocks.length ? (
                    <div className="space-y-3">
                      {blocks.map((block) => (
                        <TimeBlock
                          key={block.id}
                          block={block}
                          highlighted={highlightTaskId === block.id || highlightTaskId === block.actionTaskId}
                          onSelect={() => onTaskSelect(block)}
                          onEdit={() => setEditingBlock(normalizeScheduleDraft(block))}
                          onDelete={() => onDeleteTimeBlock(block)}
                          onComplete={() => onCompleteTimeBlock(block)}
                        />
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setTaskPoolOpen(true)}
                      className="flex min-h-14 w-full items-center justify-center rounded-[1rem] border border-dashed border-border bg-surface/50 text-sm font-bold text-muted transition hover:border-accent/30 hover:bg-paper hover:text-ink"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      空闲 / 从待排任务加入
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <ScheduleBlockModal
        open={Boolean(editingBlock)}
        draft={editingBlock}
        onClose={() => setEditingBlock(null)}
        onSave={(draft) => {
          onSaveTimeBlock(draft)
          setEditingBlock(null)
        }}
      />
      <ActionTaskModal
        open={addingAction}
        deliverables={deliverables}
        onClose={() => setAddingAction(false)}
        onSave={(draft) => {
          onAddActionTask(draft)
          setAddingAction(false)
        }}
      />
      <TaskPoolDrawer
        open={taskPoolOpen}
        tasks={pendingPool}
        deliverableName={deliverableName}
        onClose={() => setTaskPoolOpen(false)}
        onSchedule={(task) => {
          onScheduleActionTask(task)
          setTaskPoolOpen(false)
        }}
      />
    </div>
  )
}

function TimeBlock({ block, highlighted, onSelect, onEdit, onDelete, onComplete }) {
  const completed = block.status === '已完成'
  return (
    <motion.article
      layout
      whileHover={{ y: -2 }}
      className={`relative overflow-hidden rounded-[1.1rem] border bg-surface p-4 shadow-paper transition ${
        highlighted ? 'border-accent/45 bg-accent/5' : 'border-border'
      } ${completed ? 'opacity-72' : ''}`}
    >
      <button type="button" onClick={onSelect} className="block w-full text-left">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-ui rounded-full border border-border bg-cream/45 px-2.5 py-1 text-xs font-bold text-muted">
            {getStartTime(block)} - {getEndTime(block)}
          </span>
          <span className={`font-ui rounded-full border px-2.5 py-1 text-xs font-bold ${priorityTone[block.priority] || priorityTone.P2}`}>
            {block.priority || 'P1'}
          </span>
          <span className="font-ui rounded-full border border-border bg-cream/45 px-2.5 py-1 text-xs font-bold text-muted">
            {block.source || '用户添加'}
          </span>
          <span className={`font-ui rounded-full border px-2.5 py-1 text-xs font-bold ${statusTone[block.status || '未开始'] || statusTone.未开始}`}>
            {block.status || '未开始'}
          </span>
          {highlighted && <span className="font-ui rounded-full bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent">推荐</span>}
        </div>
        <h3 className={`font-display mt-3 text-2xl font-semibold text-ink ${completed ? 'line-through decoration-muted/50' : ''}`}>{block.title}</h3>
        <p className="mt-1 text-sm font-bold text-muted">{block.deliverable || '项目任务'}</p>
        <p className="mt-2 text-sm leading-6 text-muted">{block.reason || '为推进交付物而安排的行动任务。'}</p>
      </button>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="btn-secondary">
          <Pencil className="h-4 w-4" />
          编辑
        </button>
        <button type="button" onClick={onDelete} className="btn-secondary text-coral">
          <Trash2 className="h-4 w-4" />
          删除
        </button>
        <button type="button" onClick={onComplete} className="btn-secondary" disabled={completed}>
          <CheckCircle2 className="h-4 w-4" />
          标记完成
        </button>
      </div>
    </motion.article>
  )
}

function ScheduleBlockModal({ open, draft, onClose, onSave }) {
  const [form, setForm] = useState(draft || {})

  useEffect(() => {
    setForm(draft || {})
  }, [draft])

  function submit(event) {
    event.preventDefault()
    onSave(form)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/10 px-4 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.form
            onSubmit={submit}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl rounded-2xl border border-border bg-surface p-5 shadow-[0_24px_80px_rgba(52,43,37,0.16)]"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">编辑时间块</h2>
                <p className="mt-1 text-sm text-muted">{form.title}</p>
              </div>
              <button type="button" onClick={onClose} className="btn-secondary">取消</button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="text-xs font-bold text-muted">开始时间</span>
                <input type="time" value={form.startTime || '09:00'} onChange={(event) => setForm((value) => ({ ...value, startTime: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-bold text-muted">结束时间</span>
                <input type="time" value={form.endTime || '09:40'} onChange={(event) => setForm((value) => ({ ...value, endTime: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
              <CustomSelect label="状态" value={form.status || '未开始'} options={['未开始', '进行中', '已完成'].map((item) => ({ value: item, label: item }))} onChange={(value) => setForm((current) => ({ ...current, status: value }))} />
              <label className="grid gap-1 sm:col-span-2">
                <span className="text-xs font-bold text-muted">备注</span>
                <textarea value={form.reason || ''} onChange={(event) => setForm((value) => ({ ...value, reason: event.target.value }))} className="min-h-20 rounded-xl border border-border bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="submit" className="btn-primary">保存时间块</button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ActionTaskModal({ open, deliverables, onClose, onSave }) {
  const [form, setForm] = useState(emptyActionDraft)

  useEffect(() => {
    if (open) setForm(emptyActionDraft)
  }, [open])

  const deliverableOptions = [
    { value: '', label: '暂不绑定交付物' },
    ...deliverables.map((item) => ({ value: item.id, label: item.name || item.title })),
  ]

  function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) return
    onSave({
      ...form,
      title: form.title.trim(),
      estimatedMinutes: Number(form.estimatedMinutes || 40),
      status: '未开始',
      source: '用户添加',
      description: form.reason,
    })
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/10 px-4 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.form
            onSubmit={submit}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="w-full max-w-2xl rounded-2xl border border-border bg-surface p-5 shadow-[0_24px_80px_rgba(52,43,37,0.16)]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-ink">添加行动任务</h2>
              <button type="button" onClick={onClose} className="btn-secondary">取消</button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 sm:col-span-2">
                <span className="text-xs font-bold text-muted">任务名称</span>
                <input value={form.title} onChange={(event) => setForm((value) => ({ ...value, title: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
              <CustomSelect label="所属交付物" value={form.deliverableId} options={deliverableOptions} onChange={(value) => setForm((current) => ({ ...current, deliverableId: value }))} />
              <CustomSelect label="优先级" value={form.priority} options={['P0', 'P1', 'P2', 'P3'].map((item) => ({ value: item, label: item }))} onChange={(value) => setForm((current) => ({ ...current, priority: value }))} />
              <label className="grid gap-1">
                <span className="text-xs font-bold text-muted">预计耗时（分钟）</span>
                <input type="number" min="10" max="240" value={form.estimatedMinutes} onChange={(event) => setForm((value) => ({ ...value, estimatedMinutes: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-bold text-muted">截止时间</span>
                <input type="date" value={form.deadline} onChange={(event) => setForm((value) => ({ ...value, deadline: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
              <label className="grid gap-1 sm:col-span-2">
                <span className="text-xs font-bold text-muted">推荐原因或备注</span>
                <textarea value={form.reason} onChange={(event) => setForm((value) => ({ ...value, reason: event.target.value }))} className="min-h-20 rounded-xl border border-border bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent/40" />
              </label>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="submit" className="btn-primary">加入待排任务池</button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function TaskPoolDrawer({ open, tasks, deliverableName, onClose, onSchedule }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-ink/10 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="ml-auto h-full w-full max-w-md overflow-y-auto border-l border-border bg-surface p-5 shadow-[0_24px_80px_rgba(52,43,37,0.16)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">待排任务池</h2>
                <p className="mt-1 text-sm text-muted">未安排到今日时间表的行动任务。</p>
              </div>
              <button type="button" onClick={onClose} className="btn-secondary">关闭</button>
            </div>
            <div className="mt-5 space-y-3">
              {tasks.length ? (
                tasks.map((task) => (
                  <article key={task.id} className="rounded-[1.1rem] border border-border bg-cream/35 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-ui rounded-full border px-2.5 py-1 text-xs font-bold ${priorityTone[task.priority] || priorityTone.P2}`}>{task.priority}</span>
                      <span className="font-ui rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-bold text-muted">{task.source || '用户添加'}</span>
                    </div>
                    <h3 className="font-display mt-3 text-xl font-semibold text-ink">{task.title}</h3>
                    <p className="mt-1 text-sm text-muted">{deliverableName(task.deliverableId)}</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{task.reason || task.description || '等待安排到今日时间表。'}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
                      <span>{task.estimatedMinutes || 40} 分钟</span>
                      <span>{task.deadline || '无明确截止'}</span>
                    </div>
                    <button type="button" onClick={() => onSchedule(task)} className="btn-primary mt-4 w-full">
                      加入今日时间表
                    </button>
                  </article>
                ))
              ) : (
                <div className="rounded-[1.1rem] border border-dashed border-border bg-cream/35 p-6 text-center">
                  <h3 className="font-display text-xl font-semibold text-ink">暂无待排任务</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">可以运行检查报告，或在交付清单中生成行动任务。</p>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
