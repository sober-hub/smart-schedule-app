import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function SkillCard({ skill, category, onSelect }) {
  return (
    <motion.button
      type="button"
      data-skill-id={skill.id}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className="group relative min-h-[220px] overflow-hidden rounded-[1.2rem] border border-border bg-surface p-5 text-left shadow-paper transition hover:border-accent/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
    >
      <div className="relative flex items-center justify-between gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-cream/45 text-accent">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className={`font-ui rounded-full px-2.5 py-1 text-xs font-medium ${skill.status === '可用' ? 'bg-accent/10 text-accent' : 'bg-ink/6 text-muted'}`}>
          {skill.status}
        </span>
      </div>
      <h3 className="font-display relative mt-5 text-2xl font-semibold leading-tight text-ink">{skill.name}</h3>
      <p className="font-body relative mt-3 line-clamp-2 text-sm leading-6 text-muted">{skill.capability}</p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="font-ui rounded-full border border-border bg-cream/35 px-2.5 py-1 text-xs font-bold text-muted">
          {category}
        </span>
      </div>
      <span className="font-ui relative mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-cream/35 px-3 py-2 text-sm font-medium text-muted transition group-hover:border-accent/25 group-hover:bg-paper group-hover:text-ink">
        查看详情 <ArrowRight className="h-4 w-4" />
      </span>
    </motion.button>
  )
}
