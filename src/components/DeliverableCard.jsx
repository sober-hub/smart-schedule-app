import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronDown, FileText, Lightbulb, Paperclip, Pencil, Play, ShieldCheck, Trash2, TriangleAlert, Wand2 } from 'lucide-react'

const accentMap = {
  sky: 'bg-sky/12 text-sky ring-sky/18',
  sea: 'bg-sea/12 text-sea ring-sea/18',
  coral: 'bg-coral/12 text-coral ring-coral/18',
  lilac: 'bg-lilac/14 text-lilac ring-lilac/18',
  sun: 'bg-sun/24 text-ink/62 ring-sun/40',
}

const statusMap = {
  未开始: 'bg-ink/6 text-ink/48',
  进行中: 'bg-sky/12 text-sky',
  待检查: 'bg-sun/24 text-ink/62',
  需修改: 'bg-coral/12 text-coral',
  已完成: 'bg-sea/12 text-sea',
}

export default function DeliverableCard({
  item,
  actionTasks = [],
  expanded,
  projectFiles = [],
  onToggle,
  onMarkPending,
  onMarkDone,
  onGenerateAction,
  onEdit,
  onDelete,
  onOpenFileLink,
}) {
  const accent = accentMap[item.accent] || accentMap.sea
  const fileNames = item.files || []
  const nextActionTask = actionTasks[0]

  return (
    <motion.article
      layout
      whileHover={{ y: -3 }}
      className="relative overflow-hidden rounded-[1.25rem] border border-border bg-surface p-5 shadow-paper"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-border/80" />
      <button type="button" onClick={onToggle} className="relative w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-sea/18">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-ui rounded-full px-2.5 py-1 text-xs font-medium ${statusMap[item.status] || statusMap.进行中}`}>{item.status}</span>
              <span className={`font-ui rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${accent}`}>交付物</span>
              <span className="font-ui rounded-full border border-border bg-cream/45 px-2.5 py-1 text-xs font-medium text-muted">{item.source || 'AI 提炼'}</span>
              <span className="font-ui rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">{item.priority || 'P1'}</span>
            </div>
            <h3 className="font-display mt-4 text-3xl font-semibold text-ink">{item.name}</h3>
          </div>
          <motion.span animate={{ rotate: expanded ? 180 : 0 }} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-cream/45 text-muted">
            <ChevronDown className="h-5 w-5" />
          </motion.span>
        </div>

        <div className="mt-5">
          <div className="font-ui mb-2 flex items-center justify-between text-xs font-medium text-muted">
            <span>完成度</span>
            <span>{item.progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-border/70">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${item.progress}%` }}
              transition={{ duration: 0.7 }}
              className={`h-full rounded-full ${item.accent === 'coral' ? 'bg-coral' : item.accent === 'lilac' ? 'bg-lilac' : item.accent === 'sun' ? 'bg-sun' : item.accent === 'sky' ? 'bg-sky' : 'bg-sea'}`}
            />
          </div>
        </div>
      </button>

      <div className="relative mt-4 grid gap-3 sm:grid-cols-3">
        <InfoBlock icon={TriangleAlert} label="缺失项" value={(item.missing || []).join('、') || '暂无明显缺失'} tone="text-coral" />
        <InfoBlock icon={Paperclip} label={`关联资料 · ${fileNames.length} 份`} value={fileNames.length ? fileNames.join('、') : '暂未关联资料'} tone="text-lilac" />
        <InfoBlock icon={Play} label={`行动任务 · ${actionTasks.length} 个待处理`} value={nextActionTask?.title || '暂无待办行动任务'} tone="text-sea" />
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="relative overflow-hidden"
          >
            <div className="mt-4 grid gap-3">
              <InfoBlock icon={FileText} label="对应要求" value={item.requirement} tone="text-sky" large />
              <InfoBlock icon={Paperclip} label="关联文件" value={fileNames.length ? fileNames.join('、') : '暂未关联资料'} tone="text-lilac" large />
              <InfoBlock icon={Lightbulb} label="建议" value={item.suggestion} tone="text-sea" large />
              <InfoBlock
                icon={Play}
                label="最近行动任务"
                value={nextActionTask ? `${nextActionTask.title}｜${nextActionTask.priority}｜${nextActionTask.estimatedMinutes || 40} 分钟` : '还没有拆解为行动任务，可以点击下方按钮生成。'}
                tone="text-sea"
                large
              />
              <div className="rounded-xl border border-border bg-cream/40 p-4">
                <div className="font-ui flex items-center justify-between gap-3 text-xs font-medium text-muted">
                  <span>项目资料库</span>
                  <span>{projectFiles.length} 份可用资料</span>
                </div>
                <button type="button" onClick={onOpenFileLink} className="btn-secondary mt-3">
                  <Paperclip className="h-4 w-4" />
                  关联项目资料
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={onEdit} className="btn-secondary">
                <Pencil className="h-4 w-4" />
                编辑
              </button>
              <button type="button" onClick={onMarkPending} className="btn-secondary">
                <ShieldCheck className="h-4 w-4" />
                标记为待检查
              </button>
              <button type="button" onClick={onMarkDone} className="btn-secondary">
                <CheckCircle2 className="h-4 w-4" />
                标记为已完成
              </button>
              <button type="button" onClick={onGenerateAction} className="btn-primary">
                <Wand2 className="h-4 w-4" />
                生成行动任务
              </button>
              <button type="button" onClick={onDelete} className="btn-secondary text-coral">
                <Trash2 className="h-4 w-4" />
                删除
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}

function InfoBlock({ icon: Icon, label, value, tone, large = false }) {
  return (
    <div className={`rounded-xl border border-border bg-cream/40 p-4 ${large ? '' : 'min-h-[112px]'}`}>
      <div className={`font-ui flex items-center gap-2 text-xs font-medium ${tone}`}>
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <p className="font-body mt-2 text-sm leading-7 text-muted">{value}</p>
    </div>
  )
}
