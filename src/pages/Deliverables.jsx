import { motion } from 'framer-motion'
import { ArrowRight, ListChecks, Plus, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import CustomSelect from '../components/CustomSelect'
import DeliverableCard from '../components/DeliverableCard'
import FileLinkModal from '../components/FileLinkModal'

const emptyDraft = {
  title: '',
  description: '',
  requirements: '',
  priority: 'P1',
  status: '未开始',
  progress: 0,
  estimatedMinutes: 40,
  deadline: '',
  relatedFileId: '',
}

export default function Deliverables({
  items,
  files = [],
  actionTasks = [],
  expandedDeliverableId,
  onToggleDeliverable,
  onMarkPending,
  onMarkDone,
  onGenerateAction,
  onNavigate,
  onAddDeliverable,
  onUpdateDeliverable,
  onDeleteDeliverable,
  onGenerateDeliverables,
  onLinkFiles,
  activeProject,
}) {
  const [editingId, setEditingId] = useState('')
  const [draft, setDraft] = useState(emptyDraft)
  const [linkingDeliverable, setLinkingDeliverable] = useState(null)

  useEffect(() => {
    if (!editingId) setDraft(emptyDraft)
  }, [editingId])

  function beginAdd() {
    setEditingId('new')
    setDraft(emptyDraft)
  }

  function beginEdit(item) {
    setEditingId(item.id)
    setDraft({
      title: item.name || item.title || '',
      description: item.description || item.suggestion || '',
      requirements: item.requirements || item.requirement || '',
      priority: item.priority || 'P1',
      status: item.status || '未开始',
      progress: item.progress || 0,
      estimatedMinutes: item.estimatedMinutes || 40,
      deadline: item.deadline || '',
      relatedFileId: item.relatedFileIds?.[0] || '',
    })
  }

  function submitDraft(event) {
    event.preventDefault()
    if (!draft.title.trim()) return
    const payload = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      requirements: draft.requirements.trim(),
      priority: draft.priority,
      status: draft.status,
      progress: Number(draft.progress || 0),
      estimatedMinutes: Number(draft.estimatedMinutes || 40),
      deadline: draft.deadline,
      relatedFileIds: draft.relatedFileId ? [draft.relatedFileId] : [],
      files: files.filter((file) => file.id === draft.relatedFileId).map((file) => file.name),
    }
    if (editingId === 'new') onAddDeliverable?.(payload)
    else onUpdateDeliverable?.(editingId, payload)
    setEditingId('')
  }

  if (!items.length) {
    return (
      <section className="paper-card p-8 text-center">
        <h2 className="font-display text-3xl font-semibold text-ink">还没有交付物</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">可以先运行 AI 解析，也可以手动新增交付物。</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => onNavigate?.('workspace')} className="btn-secondary">
            去工作台 <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={beginAdd} className="btn-primary">
            <Plus className="h-4 w-4" />
            新增交付物
          </button>
          <button type="button" onClick={onGenerateDeliverables} className="btn-secondary">
            <Sparkles className="h-4 w-4" />
            AI 提炼清单
          </button>
        </div>
        {editingId && <DeliverableForm draft={draft} setDraft={setDraft} files={files} onSubmit={submitDraft} onCancel={() => setEditingId('')} />}
      </section>
    )
  }

  return (
    <div className="space-y-5">
      <section className="paper-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="soft-chip inline-flex items-center gap-2">
              <ListChecks className="h-4 w-4" />
              交付清单
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold text-ink">管理当前项目需要提交的成果</h2>
            <p className="mt-2 text-sm leading-6 text-muted">点击卡片展开细节，或手动维护交付物状态、进度和资料关联。</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={beginAdd} className="btn-primary">
              <Plus className="h-4 w-4" />
              新增交付物
            </button>
            <button type="button" onClick={onGenerateDeliverables} className="btn-secondary">
              <Sparkles className="h-4 w-4" />
              AI 提炼清单
            </button>
          </div>
        </div>
      </section>

      {editingId && <DeliverableForm draft={draft} setDraft={setDraft} files={files} onSubmit={submitDraft} onCancel={() => setEditingId('')} />}

      <motion.section
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
        className="grid gap-4 2xl:grid-cols-2"
      >
        {items.map((item) => (
          <motion.div key={item.id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
            <DeliverableCard
              item={item}
              actionTasks={actionTasks.filter((task) => task.deliverableId === item.id && task.status !== '已完成')}
              expanded={expandedDeliverableId === item.id}
              onToggle={() => onToggleDeliverable(item.id)}
              onMarkPending={() => onMarkPending(item.id)}
              onMarkDone={() => onMarkDone(item.id)}
              onGenerateAction={() => onGenerateAction(item)}
              projectFiles={files}
              onEdit={() => beginEdit(item)}
              onDelete={() => onDeleteDeliverable?.(item.id)}
              onOpenFileLink={() => setLinkingDeliverable(item)}
            />
          </motion.div>
        ))}
      </motion.section>
      <FileLinkModal
        open={Boolean(linkingDeliverable)}
        project={activeProject}
        deliverable={linkingDeliverable}
        files={files}
        selectedFileIds={linkingDeliverable?.relatedFileIds || []}
        onClose={() => setLinkingDeliverable(null)}
        onSave={(fileIds) => {
          onLinkFiles?.(linkingDeliverable.id, fileIds)
          setLinkingDeliverable(null)
        }}
      />
    </div>
  )
}

function DeliverableForm({ draft, setDraft, files, onSubmit, onCancel }) {
  return (
    <form onSubmit={onSubmit} className="paper-card grid gap-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl font-semibold text-ink">交付物信息</h3>
        <button type="button" onClick={onCancel} className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-cream/45 text-muted">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <label className="grid gap-1">
          <span className="text-xs font-bold text-muted">名称</span>
          <input value={draft.title} onChange={(event) => setDraft((value) => ({ ...value, title: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
        </label>
        <CustomSelect
          label="优先级"
          value={draft.priority}
          onChange={(nextValue) => setDraft((value) => ({ ...value, priority: nextValue }))}
          options={['P0', 'P1', 'P2', 'P3'].map((priority) => ({ value: priority, label: priority }))}
        />
        <CustomSelect
          label="状态"
          value={draft.status}
          onChange={(nextValue) => setDraft((value) => ({ ...value, status: nextValue }))}
          options={['未开始', '进行中', '待检查', '需修改', '已完成'].map((status) => ({ value: status, label: status }))}
        />
        <label className="grid gap-1">
          <span className="text-xs font-bold text-muted">完成度</span>
          <input type="number" min="0" max="100" value={draft.progress} onChange={(event) => setDraft((value) => ({ ...value, progress: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-bold text-muted">预计耗时（分钟）</span>
          <input type="number" min="10" max="240" value={draft.estimatedMinutes} onChange={(event) => setDraft((value) => ({ ...value, estimatedMinutes: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-bold text-muted">截止时间</span>
          <input type="date" value={draft.deadline} onChange={(event) => setDraft((value) => ({ ...value, deadline: event.target.value }))} className="min-h-11 rounded-xl border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent/40" />
        </label>
        <CustomSelect
          label="关联资料"
          value={draft.relatedFileId}
          onChange={(nextValue) => setDraft((value) => ({ ...value, relatedFileId: nextValue }))}
          options={[
            { value: '', label: '暂不关联' },
            ...files.map((file) => ({ value: file.id, label: file.name })),
          ]}
        />
      </div>
      <label className="grid gap-1">
        <span className="text-xs font-bold text-muted">描述</span>
        <textarea value={draft.description} onChange={(event) => setDraft((value) => ({ ...value, description: event.target.value }))} className="min-h-20 rounded-xl border border-border bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent/40" />
      </label>
      <label className="grid gap-1">
        <span className="text-xs font-bold text-muted">对应要求</span>
        <textarea value={draft.requirements} onChange={(event) => setDraft((value) => ({ ...value, requirements: event.target.value }))} className="min-h-20 rounded-xl border border-border bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent/40" />
      </label>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-secondary">取消</button>
        <button type="submit" className="btn-primary">保存交付物</button>
      </div>
    </form>
  )
}
