import { motion } from 'framer-motion'
import { FileText, Image, Link2, Paperclip, Rows3, ScrollText, Trash2 } from 'lucide-react'
import CustomSelect from './CustomSelect'

const typeIcon = {
  截图: Image,
  文档: FileText,
  报告: ScrollText,
  表单: Rows3,
  链接: Link2,
  记录: Paperclip,
  资料: FileText,
}

export default function FileCard({ file, deliverables = [], projects = [], onDelete, onUpdateLinks, onUpdateProject }) {
  const Icon = typeIcon[file.type] || FileText
  const canDelete = file.manual || file.source === 'local' || file.id?.startsWith('upload-') || file.id?.startsWith('local-')
  const uploadedAt = file.uploadedAt || formatUploadTime(file.uploadTime)
  const linkedDeliverables = file.linkedDeliverables || []
  const primaryLinkedId = file.relatedDeliverableIds?.[0] || ''

  return (
    <motion.article
      whileHover={{ y: -4, rotate: -0.35 }}
      className="relative overflow-hidden rounded-[1.2rem] border border-border bg-surface p-5 shadow-paper"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-border/80" />
      <div className="relative flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-cream/45 text-muted">
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display truncate text-xl font-semibold text-ink">{file.name}</h3>
          <p className="font-ui mt-1 text-xs font-medium text-muted">
            {file.type || '未知类型'} · {formatFileSize(file.size)} · {uploadedAt}
          </p>
          {file.project && <p className="font-ui mt-1 truncate text-xs font-medium text-muted">所属项目：{file.project}</p>}
        </div>
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete?.(file.id)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-cream/45 text-muted transition hover:border-accent/30 hover:bg-paper hover:text-accent active:scale-95"
            aria-label={`删除 ${file.name}`}
            title="删除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="relative mt-4 rounded-xl border border-border bg-cream/40 p-4">
        <div className="font-ui flex items-center justify-between gap-3 text-xs font-medium text-muted">
          <span>模拟 AI 摘要</span>
          <span className="rounded-full border border-border bg-paper px-2 py-0.5">{file.status || '已收录'}</span>
        </div>
        <p className="font-body mt-2 text-sm leading-7 text-muted">{file.summary}</p>
      </div>

      <div className="relative mt-4">
        <div className="font-ui text-xs font-medium text-muted">关联交付物</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {linkedDeliverables.length ? (
            linkedDeliverables.map((item) => (
              <span key={item} className="font-ui rounded-full border border-border bg-cream/35 px-2.5 py-1 text-xs font-medium text-muted">
                {item}
              </span>
            ))
          ) : (
            <span className="font-ui text-xs font-medium text-muted">暂未关联交付物</span>
          )}
        </div>
        {onUpdateLinks && (
          <CustomSelect
            label="修改关联交付物"
            value={primaryLinkedId}
            onChange={(nextValue) => onUpdateLinks(file.id, nextValue ? [nextValue] : [])}
            options={[
              { value: '', label: deliverables.length ? '暂不关联' : '暂无交付物，可先暂不关联' },
              ...deliverables.map((item) => ({ value: item.id, label: item.name || item.title })),
            ]}
            className="mt-3"
          />
        )}
        {onUpdateProject && (
          <CustomSelect
            label="修改所属项目"
            value={file.projectId || ''}
            onChange={(projectId) => onUpdateProject(file.id, projectId)}
            options={projects.map((project) => ({ value: project.id, label: project.name }))}
            className="mt-3"
          />
        )}
      </div>
    </motion.article>
  )
}

function formatFileSize(size = 0) {
  if (!size) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

function formatUploadTime(uploadTime) {
  if (!uploadTime) return '刚刚'
  const date = new Date(uploadTime)
  if (Number.isNaN(date.getTime())) return uploadTime
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
