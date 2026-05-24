import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, Play, ShieldCheck, Wand2 } from 'lucide-react'
import CheckReportCard from '../components/CheckReportCard'
import ProgressRing from '../components/ProgressRing'
import { checkSteps } from '../utils/mockAI'

export default function CheckReport({ report, isChecking, checkStepIndex, onRunCheck, onGenerateAction, onCreateActionFromSuggestion }) {
  const visibleReport = report

  return (
    <div className="space-y-5">
      <section className="paper-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="soft-chip inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              检查报告
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold text-ink">对照项目要求检查缺失项和风险</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">检查会读取当前项目的交付物、资料和时间轴状态。</p>
          </div>
          <ProgressRing value={visibleReport?.score || 0} tone="sea" label="可验收度" />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onRunCheck} disabled={isChecking} className="btn-secondary">
            {isChecking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            运行检查
          </button>
          <button type="button" onClick={onGenerateAction} className="btn-primary">
            <Wand2 className="h-4 w-4" />
            一键生成下一步行动
          </button>
        </div>

        <AnimatePresence>
          {isChecking && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 grid gap-2 sm:grid-cols-4"
            >
              {checkSteps.map((step, index) => (
                <div key={step} className={`loading-step ${index <= checkStepIndex ? 'loading-step-active' : ''}`}>
                  {step}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {visibleReport ? (
        <>
          <div className="grid gap-4 lg:grid-cols-4">
            {visibleReport.completeness.map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="paper-card p-4"
              >
                <div className="text-sm font-bold text-muted">{item.label}</div>
                <div className="font-display mt-3 text-3xl font-semibold text-ink">{item.value}%</div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border/70">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${item.value}%` }} transition={{ duration: 0.65 }} className="h-full rounded-full bg-ink" />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <CheckReportCard title="发现问题" items={visibleReport.missing || visibleReport.missingItems || []} type="missing" onCreateAction={onCreateActionFromSuggestion} />
            <CheckReportCard title="风险项" items={visibleReport.risks || []} type="risk" />
            <CheckReportCard title="优先修改" items={visibleReport.suggestions || []} type="suggestion" onCreateAction={onCreateActionFromSuggestion} />
          </div>
        </>
      ) : (
        <section className="paper-card p-8 text-center">
          <h2 className="font-display text-3xl font-semibold text-ink">还没有检查报告</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">点击“运行检查”，系统会基于当前交付物状态和资料关联生成评分、缺失项和修改建议。</p>
          <button type="button" onClick={onRunCheck} className="btn-primary mt-5">
            运行检查
          </button>
        </section>
      )}
    </div>
  )
}
