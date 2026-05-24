import { deliverables as seedDeliverables } from '../data/mockData'
import { parseRequirement } from './aiService'
import { appKeys, getItem, setItem } from './storageService'

function seedItems() {
  return seedDeliverables.map((item) => normalizeDeliverable({ ...item, projectId: item.projectId || 'ui-course' }))
}

function makeId(prefix = 'deliverable') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function normalizeDeliverable(item) {
  const title = item.title || item.name || '未命名交付物'
  const requirements = item.requirements || item.requirement || ''
  const missingItems = item.missingItems || item.missing || []
  const nextAction = item.nextAction || item.nextStep || '明确下一步行动'
  return {
    id: item.id || makeId(),
    projectId: item.projectId,
    title,
    name: title,
    description: item.description || item.suggestion || '',
    status: item.status || '未开始',
    progress: Number(item.progress || 0),
    priority: item.priority || (item.status === '需修改' ? 'P0' : 'P1'),
    estimatedMinutes: Number(item.estimatedMinutes || item.estimateMinutes || 40),
    deadline: item.deadline || '',
    requirements,
    requirement: requirements,
    missingItems,
    missing: missingItems,
    relatedFileIds: item.relatedFileIds || [],
    files: item.files || [],
    source: item.source || 'AI 提炼',
    nextAction,
    nextStep: nextAction,
    suggestion: item.suggestion || item.description || '先补齐要求、资料和验收标准。',
    accent: item.accent || 'sea',
  }
}

function allDeliverables() {
  return getItem(appKeys.deliverables, seedItems()).map(normalizeDeliverable)
}

function saveAllDeliverables(items) {
  setItem(appKeys.deliverables, items.map(normalizeDeliverable))
}

export function getDeliverables(projectId) {
  return allDeliverables().filter((item) => item.projectId === projectId)
}

export function addDeliverable(projectId, data) {
  const deliverable = normalizeDeliverable({
    id: makeId('manual'),
    projectId,
    title: data.title,
    description: data.description,
    status: data.status || '未开始',
    progress: data.progress || 0,
    priority: data.priority || 'P1',
    estimatedMinutes: Number(data.estimatedMinutes || 40),
    deadline: data.deadline || '',
    requirements: data.requirements,
    missingItems: data.missingItems || ['待补充完成标准'],
    relatedFileIds: data.relatedFileIds || [],
    files: data.files || [],
    source: data.source || '用户创建',
    nextAction: data.nextAction || '补齐交付物说明',
    suggestion: data.suggestion || '把要求、关联资料和完成标准整理成可检查条目。',
    accent: data.accent || 'sea',
  })
  const next = [deliverable, ...allDeliverables()]
  saveAllDeliverables(next)
  return deliverable
}

export function updateDeliverable(deliverableId, updates) {
  let updated = null
  const next = allDeliverables().map((item) => {
    if (item.id !== deliverableId) return item
    updated = normalizeDeliverable({ ...item, ...updates })
    return updated
  })
  saveAllDeliverables(next)
  return updated
}

export function deleteDeliverable(deliverableId) {
  const next = allDeliverables().filter((item) => item.id !== deliverableId)
  saveAllDeliverables(next)
  const files = getItem(appKeys.files, []).map((file) => ({
    ...file,
    relatedDeliverableIds: (file.relatedDeliverableIds || []).filter((id) => id !== deliverableId),
  }))
  setItem(appKeys.files, files)
  return next
}

export function linkFileToDeliverable(deliverableId, fileId) {
  const files = getItem(appKeys.files, [])
  const file = files.find((item) => item.id === fileId)
  const deliverable = updateDeliverable(deliverableId, {
    relatedFileIds: [...new Set([...(allDeliverables().find((item) => item.id === deliverableId)?.relatedFileIds || []), fileId])],
    files: [...new Set([...(allDeliverables().find((item) => item.id === deliverableId)?.files || []), file?.name].filter(Boolean))],
  })
  setItem(
    appKeys.files,
    files.map((item) =>
      item.id === fileId
        ? {
            ...item,
            relatedDeliverableIds: [...new Set([...(item.relatedDeliverableIds || []), deliverableId])],
            linkedDeliverables: [...new Set([...(item.linkedDeliverables || []), deliverable?.name].filter(Boolean))],
          }
        : item
    )
  )
  return deliverable
}

export function setDeliverableFileLinks(deliverableId, fileIds = []) {
  const deliverables = allDeliverables()
  const target = deliverables.find((item) => item.id === deliverableId)
  if (!target) return null
  const fileIdSet = new Set(fileIds)
  const files = getItem(appKeys.files, [])
  const linkedFiles = files.filter((file) => fileIdSet.has(file.id) && file.projectId === target.projectId)
  const updatedDeliverable = updateDeliverable(deliverableId, {
    relatedFileIds: linkedFiles.map((file) => file.id),
    files: linkedFiles.map((file) => file.name),
  })
  const nextFiles = files.map((file) => {
    if (file.projectId !== target.projectId) return file
    const linked = fileIdSet.has(file.id)
    return {
      ...file,
      relatedDeliverableIds: linked
        ? [...new Set([...(file.relatedDeliverableIds || []), deliverableId])]
        : (file.relatedDeliverableIds || []).filter((id) => id !== deliverableId),
      linkedDeliverables: linked
        ? [...new Set([...(file.linkedDeliverables || []), target.name || target.title])]
        : (file.linkedDeliverables || []).filter((name) => name !== (target.name || target.title)),
    }
  })
  setItem(appKeys.files, nextFiles)
  return updatedDeliverable
}

export function generateDeliverablesFromRequirement(projectId) {
  const brief = getItem(appKeys.workspaceBrief, '')
  const files = getItem(appKeys.files, []).filter((file) => file.projectId === projectId)
  const fileContext = files.map((file) => `${file.name}：${file.summary}`).join('\n')
  const parsed = parseRequirement(`${brief}\n${fileContext}`)
  const generated = parsed.deliverables.map((item) =>
    normalizeDeliverable({
      ...item,
      id: makeId(item.id || 'ai'),
      projectId,
      source: 'AI 提炼',
    })
  )
  const existing = allDeliverables().filter((item) => item.projectId !== projectId)
  saveAllDeliverables([...generated, ...existing])
  return generated
}
