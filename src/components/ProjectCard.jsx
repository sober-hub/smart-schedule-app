import { motion } from 'framer-motion'
import { ArrowRight, Files, Flag, ListChecks, Trash2, TriangleAlert } from 'lucide-react'

const riskClass = {
  偏高: 'text-accent',
  中: 'text-muted',
  低: 'text-sea',
}

export default function ProjectCard({ project, active = false, onOpen, onDelete }) {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`rounded-[1.25rem] border bg-surface p-5 shadow-paper ${
        active ? 'border-accent/35' : 'border-border'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-ui text-sm font-medium text-muted">{project.alias}</p>
          <h3 className="font-display mt-3 text-3xl font-semibold text-ink">{project.name}</h3>
          <p className="font-body mt-3 line-clamp-3 text-sm leading-7 text-muted">{project.summary}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-4xl font-semibold text-ink">{project.progress}%</div>
          <div className={`font-ui mt-1 text-xs font-medium ${riskClass[project.risk] || 'text-muted'}`}>风险 {project.risk}</div>
        </div>
      </div>

      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-border/70">
        <div className="h-full rounded-full bg-ink" style={{ width: `${project.progress}%` }} />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <MiniStat icon={Flag} label="截止" value={project.deadline} />
        <MiniStat icon={ListChecks} label="交付" value={`${project.deliverablesDone}/${project.deliverablesTotal}`} />
        <MiniStat icon={Files} label="资料" value={`${project.files} 份`} />
      </div>

      <div className="mt-5 rounded-xl border border-border bg-cream/45 p-4">
        <div className="flex items-start gap-2">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="font-body text-sm leading-6 text-muted">{project.nextAction}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="font-ui inline-flex min-h-10 items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-surface transition hover:bg-clay active:scale-[0.99]"
        >
          {active ? '当前项目' : '打开'} <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="font-ui inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-cream/35 px-4 py-2 text-sm font-medium text-muted transition hover:border-accent/30 hover:bg-paper hover:text-accent active:scale-[0.99]"
        >
          <Trash2 className="h-4 w-4" />
          删除
        </button>
      </div>
    </motion.article>
  )
}

function MiniStat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-border bg-cream/35 p-3">
      <Icon className="h-4 w-4 text-muted" />
      <div className="font-ui mt-2 text-[11px] font-medium text-muted">{label}</div>
      <div className="font-ui mt-1 line-clamp-2 text-xs font-medium leading-5 text-ink">{value}</div>
    </div>
  )
}
