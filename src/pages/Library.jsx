import { motion } from 'framer-motion'
import { CheckCircle2, FileUp, FolderOpen, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import CustomSelect from '../components/CustomSelect'
import FileCard from '../components/FileCard'

export default function Library({
  files,
  deliverables = [],
  projects = [],
  activeProject,
  onSelectProject,
  onUploadFile,
  onDeleteFile,
  onUpdateFileLinks,
  onUpdateFileProject,
}) {
  const fileInputRef = useRef(null)
  const [selectedProjectId, setSelectedProjectId] = useState(activeProject?.id || '')
  const [selectedDeliverableId, setSelectedDeliverableId] = useState(deliverables[0]?.id || '')
  const [selectedFile, setSelectedFile] = useState(null)
  const selectedDeliverable = deliverables.find((item) => item.id === selectedDeliverableId)

  useEffect(() => {
    setSelectedProjectId(activeProject?.id || '')
  }, [activeProject?.id])

  useEffect(() => {
    if (!deliverables.length) setSelectedDeliverableId('')
  }, [deliverables, selectedDeliverableId])

  function handleChooseFile(event) {
    const file = event.target.files?.[0]
    if (file) setSelectedFile(file)
  }

  function handleConfirmUpload() {
    if (!selectedFile || !selectedProjectId) return
    onUploadFile(selectedFile, selectedDeliverable ? [selectedDeliverable.id] : [], selectedProjectId)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleProjectChange(projectId) {
    setSelectedProjectId(projectId)
    onSelectProject?.(projectId)
    setSelectedDeliverableId('')
  }

  return (
    <div className="space-y-5">
      <section className="paper-card p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_280px] lg:items-center">
          <div>
            <div className="soft-chip inline-flex items-center gap-2">
              <FolderOpen className="h-4 w-4" />
              项目资料库
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold text-ink">当前项目：{activeProject?.name || '暂无项目'}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {files.length} 份资料 · {files.filter((file) => file.relatedDeliverableIds?.length).length} 份已关联交付物
            </p>
          </div>
          <CustomSelect
            label="当前项目"
            value={activeProject?.id || ''}
            onChange={handleProjectChange}
            options={projects.map((project) => ({ value: project.id, label: project.name }))}
          />
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleChooseFile} />
        </div>
      </section>

      <section className="paper-card p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_280px_280px]">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-cream/35 px-4 py-3 text-left transition hover:border-accent/40 hover:bg-paper"
          >
            <FileUp className="h-4 w-4 text-muted" />
            <span className="text-sm font-bold text-muted">选择文件并加入项目资料库</span>
          </button>
          <CustomSelect
            label="所属项目"
            value={selectedProjectId}
            onChange={handleProjectChange}
            options={projects.map((project) => ({ value: project.id, label: project.name }))}
          />
          <CustomSelect
            label="可选关联交付物"
            value={selectedDeliverableId}
            onChange={setSelectedDeliverableId}
            options={[
              { value: '', label: deliverables.length ? '暂不关联' : '暂无交付物，可先暂不关联' },
              ...deliverables.map((item) => ({ value: item.id, label: item.name || item.title })),
            ]}
          />
        </div>

        {selectedFile && (
          <div className="mt-4 rounded-[1.15rem] border border-dashed border-accent/35 bg-paper p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="soft-chip">待导入</span>
                  <span className="font-ui text-xs font-medium text-muted">所属项目：{projects.find((project) => project.id === selectedProjectId)?.name || '未选择项目'}</span>
                  <span className="font-ui text-xs font-medium text-muted">{selectedDeliverable?.name || '暂不关联交付物'}</span>
                </div>
                <h3 className="font-display mt-2 truncate text-xl font-semibold text-ink">{selectedFile.name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {(selectedFile.type || '未知类型')} · {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setSelectedFile(null)} className="btn-secondary">
                  <X className="h-4 w-4" />
                  取消
                </button>
                <button type="button" onClick={handleConfirmUpload} disabled={!selectedProjectId} className="btn-primary disabled:opacity-50">
                  <CheckCircle2 className="h-4 w-4" />
                  确认导入
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <motion.section
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
        className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3"
      >
        {files.length ? (
          files.map((file) => (
            <motion.div key={file.id} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
              <FileCard
                file={file}
                deliverables={deliverables}
                projects={projects}
                onDelete={onDeleteFile}
                onUpdateLinks={onUpdateFileLinks}
                onUpdateProject={onUpdateFileProject}
              />
            </motion.div>
          ))
        ) : (
          <div className="paper-card p-8 text-center lg:col-span-2 2xl:col-span-3">
            <h3 className="font-display text-2xl font-semibold text-ink">资料库还空着</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">上传作业要求、文档或原型链接，检查报告就能用它们判断资料是否缺失。</p>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-primary mt-4">
              上传资料
            </button>
          </div>
        )}
      </motion.section>
    </div>
  )
}

function formatFileSize(size = 0) {
  if (!size) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}
