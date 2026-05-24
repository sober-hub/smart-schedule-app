import { motion } from 'framer-motion'
import { Clock3, Timer, TriangleAlert } from 'lucide-react'

const priorityClass = {
  P0: 'bg-coral/12 text-coral ring-coral/18',
  P1: 'bg-accent/10 text-accent ring-accent/20',
  P2: 'bg-sun/24 text-ink/60 ring-sun/40',
  P3: 'bg-sea/12 text-sea ring-sea/18',
  高: 'bg-coral/12 text-coral ring-coral/18',
  中: 'bg-sun/24 text-ink/60 ring-sun/40',
  低: 'bg-sea/12 text-sea ring-sea/18',
}

const statusClass = {
  未开始: 'border-border bg-cream/40 text-muted',
  进行中: 'border-sky/25 bg-sky/10 text-sky',
  已完成: 'border-sea/25 bg-sea/10 text-sea',
}

export default function TimelineBlock({ block, highlighted = false, onClick, onToggleStatus }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ x: 3 }}
      className={`relative w-full overflow-hidden rounded-[1.15rem] border bg-surface p-4 text-left shadow-paper transition focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 ${
        highlighted ? 'border-accent/45 bg-accent/5' : 'border-border'
      }`}
    >
      <div className={`absolute left-0 top-0 h-full w-1 ${highlighted ? 'bg-accent' : 'bg-border'}`} />
      <button type="button" onClick={onClick} className="block w-full text-left focus:outline-none">
        <div className="grid gap-4 pl-2 lg:grid-cols-[132px_1fr_auto] lg:items-center">
        <div className="font-ui rounded-xl border border-border bg-cream/40 px-3 py-3 text-sm font-medium text-muted">
          <Clock3 className="mb-2 h-4 w-4" />
          {block.time}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-ui rounded-full border border-border bg-cream/40 px-2.5 py-1 text-xs font-medium text-muted">{block.deliverable}</span>
            <span className={`font-ui rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${priorityClass[block.priority] || priorityClass.中}`}>
              {block.priority} 优先级
            </span>
            {highlighted && (
              <span className="font-ui inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                推荐
              </span>
            )}
          </div>
          <h3 className="font-display mt-2 text-2xl font-semibold text-ink">{block.title}</h3>
          <p className="font-body mt-2 text-sm leading-7 text-muted">{block.reason}</p>
        </div>
        <div className="font-ui flex items-center gap-2 rounded-xl border border-border bg-cream/40 px-3 py-2 text-sm font-medium text-muted">
          <Timer className="h-4 w-4" />
          {block.duration}
        </div>
      </div>
      </button>
      <button
        type="button"
        onClick={onToggleStatus}
        className={`font-ui absolute bottom-4 right-4 rounded-full border px-2.5 py-1 text-xs font-bold transition hover:bg-paper active:scale-95 ${statusClass[block.status || '未开始'] || statusClass.未开始}`}
      >
        {block.status || '未开始'}
      </button>
      {(block.priority === '高' || block.priority === 'P0') && (
        <TriangleAlert className="absolute right-4 top-4 h-4 w-4 text-coral/70" aria-hidden="true" />
      )}
    </motion.article>
  )
}
