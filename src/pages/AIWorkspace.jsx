import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, ClipboardList, FileUp, Loader2, ShieldCheck, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { workspaceBrief } from '../data/mockData'
import { appKeys, getItem, setItem } from '../services/storageService'
import { parseSteps } from '../utils/mockAI'

export default function AIWorkspace({
  parseResult,
  isParsing,
  parseStepIndex,
  onStartParse,
  onNavigate,
  onAssistantMessage,
  onUploadFile,
  activeProject,
  uploadedFiles = [],
}) {
  const fileInputRef = useRef(null)
  const [brief, setBrief] = useState(() => getItem(appKeys.workspaceBrief, ''))
  const guide = [
    { title: '粘贴要求', text: '放入作业说明、竞赛规则或课程任务。', icon: ClipboardList },
    { title: '生成交付清单', text: '识别需要提交的文档、原型和证据。', icon: CheckCircle2 },
    { title: '检查并推进', text: '把缺失项变成时间轴里的下一步。', icon: ShieldCheck },
  ]

  useEffect(() => {
    setItem(appKeys.workspaceBrief, brief)
  }, [brief])

  function handleExample() {
    setBrief(workspaceBrief)
    onAssistantMessage('示例项目已填入。点击开始解析，我会拆出交付物和风险。')
  }

  function handleWorkspaceFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!activeProject?.id) {
      onAssistantMessage('请先创建项目或体验示例项目，再把资料加入项目资料池。')
      event.target.value = ''
      return
    }
    onUploadFile(file, [])
    onAssistantMessage('资料已加入当前项目，可以继续点击开始解析生成交付清单。')
    event.target.value = ''
  }

  return (
    <div className="space-y-5">
      <section className="print-paper paper-card relative overflow-hidden p-5 sm:p-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
          <p className="font-ui text-xs font-bold uppercase text-accent">PulsePlan AI</p>
          <h2 className="font-display mt-2 max-w-3xl text-3xl font-semibold leading-[1.08] text-ink sm:text-4xl">
            把复杂任务变成可交付成果
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
            粘贴作业要求、竞赛说明或课程项目资料，AI 会把它整理成项目舱、交付清单、推进时间轴和提交前检查。
          </p>
        </motion.div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {guide.map(({ title, text, icon: Icon }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="rounded-[1rem] border border-border bg-surface/70 p-3"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-cream/45 text-accent">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="font-display text-lg font-semibold text-ink">
                  {index + 1}. {title}
                </div>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted">{text}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="mt-5 rounded-[1.25rem] border border-border bg-cream/42 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="brief" className="font-ui text-sm font-bold text-ink">
              项目要求
            </label>
            <button type="button" onClick={handleExample} className="btn-secondary">
              体验示例项目
            </button>
          </div>
          <textarea
            id="brief"
            value={brief}
            onChange={(event) => setBrief(event.target.value)}
            className="mt-3 min-h-[220px] w-full resize-none rounded-xl border border-border bg-paper p-5 text-base leading-8 text-ink outline-none shadow-inner-soft transition placeholder:text-muted/50 focus:border-accent/55 focus:ring-4 focus:ring-accent/10"
            placeholder="粘贴课程要求、竞赛说明、论文任务或作品集需求..."
          />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                if (!activeProject?.id) {
                  onAssistantMessage('请先创建项目或体验示例项目，再上传资料。')
                  return
                }
                fileInputRef.current?.click()
              }}
              className="btn-secondary"
            >
              <FileUp className="h-4 w-4" />
              上传资料
            </button>
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleWorkspaceFile} />
            <button
              type="button"
              data-action="parse-brief"
              onClick={() => onStartParse(brief)}
              disabled={isParsing || brief.trim().length === 0}
              className="btn-primary"
            >
              {isParsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              开始解析
            </button>
          </div>
          {uploadedFiles.length > 0 && (
            <div className="mt-4 rounded-xl border border-border bg-paper p-3">
              <div className="font-ui text-xs font-bold text-muted">已上传资料预览</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {uploadedFiles.slice(0, 4).map((file) => (
                  <span key={file.id} className="rounded-full border border-border bg-cream/45 px-3 py-1 text-xs font-medium text-muted">
                    {file.name}
                  </span>
                ))}
                {uploadedFiles.length > 4 && <span className="text-xs font-medium text-muted">+{uploadedFiles.length - 4}</span>}
              </div>
            </div>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
          {isParsing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 rounded-[1.25rem] border border-border bg-surface p-5"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream text-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">解析中</h3>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                {parseSteps.map((step, index) => (
                  <div key={step} className={`loading-step ${index <= parseStepIndex ? 'loading-step-active' : ''}`}>
                    {step}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {parseResult && !isParsing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 rounded-[1.25rem] border border-border bg-surface p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-sea">
                    <CheckCircle2 className="h-4 w-4" />
                    解析完成
                  </div>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-ink">{parseResult.projectName}</h3>
                  <p className="mt-1 text-sm text-muted">已识别 {parseResult.deliverables.length} 个交付物，截止：{parseResult.deadline}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => onNavigate('deliverables')} className="btn-secondary">
                    查看交付清单 <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => onNavigate('hub')} className="btn-primary">
                    进入项目舱 <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  )
}
