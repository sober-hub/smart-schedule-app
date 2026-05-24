import { files as seedFiles } from '../data/mockData'
import { appKeys, getItem, setItem } from './storageService'

function seedFileItems() {
  return seedFiles.map((file) => ({ ...file, projectId: file.projectId || 'ui-course' }))
}

function inferFileType(file) {
  if (file.type) return file.type
  const extension = file.name?.split('.').pop()?.toLowerCase()
  if (!extension || extension === file.name) return '未知类型'
  return `.${extension}`
}

function getDeliverablesByIds(ids = []) {
  const deliverables = getItem(appKeys.deliverables, [])
  return deliverables.filter((item) => ids.includes(item.id))
}

function getProjectName(projectId) {
  const project = getItem(appKeys.projects, []).find((item) => item.id === projectId)
  return project?.name || ''
}

export function getFiles(projectId) {
  if (!projectId) return []
  return getItem(appKeys.files, seedFileItems()).filter((file) => file.projectId === projectId)
}

export function generateMockFileSummary(file, relatedDeliverables = []) {
  const names = relatedDeliverables.map((item) => item.name).filter(Boolean)
  const scope = names.length ? `已关联到「${names.join('、')}」` : '尚未关联到具体交付物'
  const type = inferFileType(file)
  return `${file.name} 是一份本地导入资料，类型为 ${type}。${scope}，后续检查会把它作为需求、原型、说明或测试证据来判断交付完整度。`
}

export function addLocalFile(projectId, file, relatedDeliverableIds = []) {
  if (!projectId) return null
  const relatedDeliverables = getDeliverablesByIds(relatedDeliverableIds)
  const fileItem = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    projectId,
    name: file.name || '未命名资料',
    type: inferFileType(file),
    size: file.size || 0,
    uploadTime: new Date().toISOString(),
    uploadedAt: '刚刚',
    source: 'local',
    status: '已导入',
    project: getProjectName(projectId),
    summary: generateMockFileSummary(file, relatedDeliverables),
    linkedDeliverables: relatedDeliverables.map((item) => item.name),
    relatedDeliverableIds,
    manual: true,
  }
  const files = [fileItem, ...getItem(appKeys.files, seedFileItems())]
  setItem(appKeys.files, files)
  return fileItem
}

export function updateFileLinks(fileId, relatedDeliverableIds = []) {
  const relatedDeliverables = getDeliverablesByIds(relatedDeliverableIds)
  const files = getItem(appKeys.files, seedFileItems()).map((file) =>
    file.id === fileId
      ? {
          ...file,
          relatedDeliverableIds,
          linkedDeliverables: relatedDeliverables.map((item) => item.name || item.title),
          summary: generateMockFileSummary(file, relatedDeliverables),
        }
      : file
  )
  setItem(appKeys.files, files)

  const file = files.find((item) => item.id === fileId)
  const deliverables = getItem(appKeys.deliverables, []).map((item) => {
    const linked = relatedDeliverableIds.includes(item.id)
    return {
      ...item,
      relatedFileIds: linked ? [...new Set([...(item.relatedFileIds || []), fileId])] : (item.relatedFileIds || []).filter((id) => id !== fileId),
      files: linked ? [...new Set([...(item.files || []), file?.name].filter(Boolean))] : (item.files || []).filter((name) => name !== file?.name),
    }
  })
  setItem(appKeys.deliverables, deliverables)
  return file || null
}

export function updateFileProject(fileId, projectId) {
  const existing = getItem(appKeys.files, seedFileItems())
  const target = existing.find((file) => file.id === fileId)
  if (!target || !projectId) return null

  const files = existing.map((file) =>
    file.id === fileId
      ? {
          ...file,
          projectId,
          project: getProjectName(projectId),
          relatedDeliverableIds: [],
          linkedDeliverables: [],
          summary: generateMockFileSummary(file, []),
        }
      : file
  )
  setItem(appKeys.files, files)

  const deliverables = getItem(appKeys.deliverables, []).map((item) => ({
    ...item,
    relatedFileIds: (item.relatedFileIds || []).filter((id) => id !== fileId),
    files: (item.files || []).filter((name) => name !== target.name),
  }))
  setItem(appKeys.deliverables, deliverables)
  return files.find((file) => file.id === fileId) || null
}

export function addMockFile(projectId, fileData = {}) {
  const file = {
    id: `upload-${Date.now()}`,
    projectId,
    name: fileData.name || '新资料',
    type: fileData.type || '模拟上传',
    size: fileData.size || 0,
    uploadedAt: fileData.uploadedAt || '刚刚',
    uploadTime: fileData.uploadTime || new Date().toISOString(),
    source: fileData.source || 'local',
    status: fileData.status || '已导入',
    project: fileData.project || '',
    summary: fileData.summary || '模拟加入的课程资料，可作为 AI 检查和交付物关联的证据。',
    linkedDeliverables: fileData.linkedDeliverables || [],
    relatedDeliverableIds: fileData.relatedDeliverableIds || [],
    manual: true,
  }
  const files = [file, ...getItem(appKeys.files, seedFileItems())]
  setItem(appKeys.files, files)
  return file
}

export function linkFileToDeliverable(fileId, deliverableId) {
  const deliverables = getItem(appKeys.deliverables, [])
  const deliverable = deliverables.find((item) => item.id === deliverableId)
  const files = getItem(appKeys.files, seedFileItems()).map((file) =>
    file.id === fileId
      ? {
          ...file,
          linkedDeliverables: [...new Set([...(file.linkedDeliverables || []), deliverable?.name].filter(Boolean))],
          relatedDeliverableIds: [...new Set([...(file.relatedDeliverableIds || []), deliverableId])],
        }
      : file
  )
  setItem(appKeys.files, files)
  if (deliverable) {
    const nextDeliverables = deliverables.map((item) =>
      item.id === deliverableId
        ? {
            ...item,
            files: [...new Set([...(item.files || []), files.find((file) => file.id === fileId)?.name].filter(Boolean))],
            relatedFileIds: [...new Set([...(item.relatedFileIds || []), fileId])],
          }
        : item
    )
    setItem(appKeys.deliverables, nextDeliverables)
  }
  return files.find((file) => file.id === fileId) || null
}

export function deleteFile(fileId) {
  const existing = getItem(appKeys.files, seedFileItems())
  const removed = existing.find((file) => file.id === fileId)
  const files = existing.filter((file) => file.id !== fileId)
  setItem(appKeys.files, files)
  if (removed) {
    const deliverables = getItem(appKeys.deliverables, []).map((item) => ({
      ...item,
      files: (item.files || []).filter((name) => name !== removed.name),
      relatedFileIds: (item.relatedFileIds || []).filter((id) => id !== fileId),
    }))
    setItem(appKeys.deliverables, deliverables)
  }
  return files
}
