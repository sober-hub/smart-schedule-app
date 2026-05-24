import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Files, Flag, ListChecks, Map, NotebookText, Sparkles, TriangleAlert, Wand2 } from 'lucide-react'
import ProgressRing from '../components/ProgressRing'
import ProjectCard from '../components/ProjectCard'

const stageStyle = {
  done: 'bg-ink text-surface border-ink',
  active: 'bg-accent/10 text-ink border-accent/35',
  todo: 'bg-surface text-muted border-border',
}

export default function ProjectHub({ activeProject, projects, onNavigate, onSelectProject, onDeleteProject, onGenerateAction }) {
  if (!projects.length) {
    return (
      <section className="paper-card p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-border bg-cream/45 text-accent">
          <Sparkles className="h-6 w-6" />
        </div>
        <h2 className="font-display mt-5 text-3xl font-semibold text-ink">还没有项目</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">先去工作台粘贴任务要求，PulsePlan 会为你生成项目舱、交付清单和时间轴。</p>
        <button type="button" onClick={() => onNavigate('workspace')} className="btn-primary mt-5">
          去工作台 <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    )
  }

  return (
    <div className="space-y-5">
      <section className="paper-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="soft-chip inline-flex items-center gap-2">
              <Map className="h-4 w-4" />
              项目舱
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold text-ink">{activeProject.name}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{activeProject.summary}</p>
          </div>
          <ProgressRing value={activeProject.progress} tone={activeProject.riskTone} label="完成度" />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <HubMetric icon={Flag} label="截止时间" value={activeProject.deadline} />
          <HubMetric icon={TriangleAlert} label="风险等级" value={activeProject.risk} />
          <HubMetric icon={ListChecks} label="交付物完成" value={`${activeProject.deliverablesDone}/${activeProject.deliverablesTotal}`} />
          <HubMetric icon={Files} label="关联资料" value={`${activeProject.files} 份`} />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => onNavigate('deliverables')} className="btn-primary">
            查看交付清单 <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={onGenerateAction} className="btn-secondary">
            <Wand2 className="h-4 w-4" />
            生成下一步行动
          </button>
        </div>
      </section>

      <section className="paper-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">项目阶段</h2>
            <p className="mt-1 text-sm text-muted">从要求解析到最终提交的推进路径。</p>
          </div>
          <button type="button" onClick={() => onNavigate('timeline')} className="btn-secondary">
            查看时间轴 <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="stage-route mt-7">
          {activeProject.stages.map((stage, index) => (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="stage-node"
            >
              <div className={`grid h-12 w-12 place-items-center rounded-xl border text-sm font-bold shadow-sm ${stageStyle[stage.status]}`}>
                {stage.status === 'done' ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
              </div>
              <div className="mt-3 min-w-[150px] rounded-xl border border-border bg-cream/40 p-3">
                <div className="font-ui text-sm font-bold text-ink">{stage.name}</div>
                <p className="mt-1 text-xs leading-5 text-muted">{stage.note}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {[
          ['下一步', activeProject.nextAction, 'text-muted'],
          ['当前风险', '原型结构仍是最大风险，描述文档依赖原型改动证据。', 'text-accent'],
          ['项目记录', '已保存要求、资料、交付清单和检查结果。', 'text-muted'],
        ].map(([title, text, tone]) => (
          <div key={title} className="paper-card p-5">
            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-cream/40 ${tone}`}>
              <NotebookText className="h-4 w-4" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="paper-card p-5">
        <h2 className="font-display text-lg font-semibold text-ink">项目列表</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {projects
            .map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                active={project.id === activeProject.id}
                onOpen={() => {
                  onSelectProject(project.id)
                  onNavigate('hub')
                }}
                onDelete={() => onDeleteProject(project.id)}
              />
            ))}
        </div>
      </section>
    </div>
  )
}

function HubMetric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-border bg-cream/35 p-4">
      <Icon className="h-4 w-4 text-muted" />
      <div className="mt-4 text-xs font-bold text-muted">{label}</div>
      <div className="font-display mt-1 text-lg font-semibold text-ink">{value}</div>
    </div>
  )
}
