import { motion } from 'framer-motion'
import { Bot, CalendarClock, CheckCircle2, Menu, TriangleAlert } from 'lucide-react'

export const pageTitles = {
  workspace: ['工作台', '把要求整理成可推进的项目结构'],
  hub: ['项目舱', '项目状态、阶段和下一步'],
  deliverables: ['交付清单', '每个交付物的状态与证据'],
  timeline: ['执行计划', '优先级清单和今日时间表'],
  library: ['资料库', '资料、摘要和关联交付物'],
  report: ['检查报告', '缺失项、风险和修改优先级'],
  skills: ['Skill 中心', '场景化工作流入口'],
  settings: ['设置', '偏好、格式和接入配置'],
}

export default function TopBar({ activePage, project, onOpenMobileNav, onOpenAssistant, onOpenCalendar }) {
  const [title, description] = pageTitles[activePage] || pageTitles.workspace

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-surface/92 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="font-ui grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-ink transition active:scale-95 md:hidden"
            aria-label="打开导航"
          >
            <Menu className="h-5 w-5" />
          </button>
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="min-w-0"
          >
            <h1 className="font-display truncate text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
            <p className="font-body mt-1 hidden truncate text-sm leading-6 text-muted lg:block">{description}</p>
          </motion.div>
        </div>

        <div className="font-ui flex shrink-0 items-center gap-2">
          <div className="hidden max-w-[320px] items-center gap-2 rounded-full border border-border bg-cream/45 px-3 py-2 text-sm font-medium text-muted xl:flex">
            <span className="truncate text-ink">{project.name}</span>
          </div>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="hidden items-center gap-2 rounded-full border border-border bg-cream/45 px-3 py-2 text-sm font-medium text-muted transition hover:border-accent/30 hover:bg-paper hover:text-ink lg:flex"
          >
            <CalendarClock className="h-4 w-4" />
            {project.deadline}
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-cream/45 px-3 py-2 text-sm font-medium text-muted md:flex">
            <CheckCircle2 className="h-4 w-4 text-sea" />
            {project.progress}%
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-cream/45 px-3 py-2 text-sm font-medium text-muted sm:flex">
            <TriangleAlert className="h-4 w-4 text-accent" />
            {project.risk}
          </div>
          <button
            type="button"
            data-action="open-ai-assistant"
            onClick={onOpenAssistant}
            className="relative grid h-11 w-11 place-items-center rounded-xl border border-border bg-paper text-ink transition hover:border-accent/30 hover:bg-cream active:scale-95"
            aria-label="打开 AI 助手"
          >
            <Bot className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-paper bg-sea" />
          </button>
        </div>
      </div>
    </header>
  )
}
