import { AnimatePresence, motion } from 'framer-motion'
import { FileText, X } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function FileLinkModal({ open, project, deliverable, files = [], selectedFileIds = [], onClose, onSave }) {
  const [checkedIds, setCheckedIds] = useState(selectedFileIds)

  useEffect(() => {
    setCheckedIds(selectedFileIds)
  }, [selectedFileIds, open])

  function toggle(fileId) {
    setCheckedIds((current) => (current.includes(fileId) ? current.filter((id) => id !== fileId) : [...current, fileId]))
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/10 px-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="file-link-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-[0_24px_80px_rgba(52,43,37,0.16)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="file-link-title" className="font-display text-2xl font-semibold text-ink">关联项目资料</h2>
                <p className="mt-2 text-sm leading-6 text-muted">当前项目：{project?.name || '暂无项目'} · 当前交付物：{deliverable?.name || deliverable?.title || '未选择'}</p>
              </div>
              <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-cream/45 text-muted">
                <X className="h-4 w-4" />
              </button>
            </div>

            {files.length ? (
              <div className="mt-5 max-h-[56vh] space-y-3 overflow-y-auto pr-1">
                {files.map((file) => {
                  const checked = checkedIds.includes(file.id)
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => toggle(file.id)}
                      className={`flex w-full items-start gap-3 rounded-[1rem] border p-4 text-left transition ${
                        checked ? 'border-accent/35 bg-accent/10' : 'border-border bg-cream/35 hover:bg-paper'
                      }`}
                    >
                      <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${checked ? 'border-accent bg-accent text-surface' : 'border-border bg-surface'}`}>
                        {checked ? '✓' : ''}
                      </span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted">
                        <FileText className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-display block truncate text-lg font-semibold text-ink">{file.name}</span>
                        <span className="font-ui mt-1 block text-xs font-medium text-muted">{file.type || '未知类型'}</span>
                        <span className="mt-2 block text-sm leading-6 text-muted">{file.summary}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-[1.1rem] border border-dashed border-border bg-cream/35 p-6 text-center">
                <h3 className="font-display text-xl font-semibold text-ink">当前项目还没有上传资料</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">请先到工作台或资料库上传项目要求、文档、截图或原型链接。</p>
              </div>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={onClose} className="btn-secondary">取消</button>
              <button type="button" onClick={() => onSave(checkedIds)} className="btn-primary">保存关联</button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
