import { appKeys, getItem, setItem } from './storageService'

function makeId(prefix = 'action') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function normalizePriority(value) {
  if (['P0', 'P1', 'P2', 'P3'].includes(value)) return value
  return 'P1'
}

export function normalizeTaskTitle(title = '') {
  return String(title)
    .trim()
    .replace(/\s+/g, '')
    .replace(/[。.!！、，,：:；;]+$/g, '')
    .toLowerCase()
}

function taskKey(task) {
  return `${task.projectId || ''}::${task.deliverableId || ''}::${normalizeTaskTitle(task.title)}`
}

function taskRank(task) {
  let rank = 0
  if (task.status === '已完成') rank += 100
  if (task.updatedAt) rank += 20
  if (task.source === '检查报告') rank += 10
  if (task.source === '用户添加') rank += 6
  return rank
}

export function normalizeActionTask(task) {
  return {
    id: task.id || makeId(),
    projectId: task.projectId,
    deliverableId: task.deliverableId || '',
    gapId: task.gapId || '',
    title: task.title || '未命名行动任务',
    description: task.description || '',
    priority: normalizePriority(task.priority),
    estimatedMinutes: Number(task.estimatedMinutes || 40),
    deadline: task.deadline || '',
    status: task.status || '未开始',
    source: task.source || '用户添加',
    reason: task.reason || '为推进当前交付物而创建。',
    createdAt: task.createdAt || new Date().toISOString(),
    updatedAt: task.updatedAt || task.createdAt || new Date().toISOString(),
  }
}

function allActionTasks() {
  return getItem(appKeys.actionTasks, []).map(normalizeActionTask)
}

function dedupeTasks(tasks) {
  const map = new Map()
  tasks.map(normalizeActionTask).forEach((task) => {
    const key = taskKey(task)
    const current = map.get(key)
    if (!current || taskRank(task) >= taskRank(current)) map.set(key, task)
  })
  return [...map.values()]
}

function saveAll(tasks) {
  setItem(appKeys.actionTasks, dedupeTasks(tasks))
}

export function getActionTasks(projectId) {
  return allActionTasks().filter((task) => task.projectId === projectId)
}

export function createActionTask(projectId, data) {
  const task = normalizeActionTask({
    ...data,
    id: data.id || makeId('action'),
    projectId,
  })
  const existing = allActionTasks()
  const duplicate = existing.find((item) => taskKey(item) === taskKey(task))
  if (duplicate) {
    const merged = normalizeActionTask({
      ...duplicate,
      ...Object.fromEntries(Object.entries(task).filter(([, value]) => value !== '' && value !== undefined)),
      id: duplicate.id,
      status: duplicate.status === '已完成' ? '已完成' : task.status,
      createdAt: duplicate.createdAt,
      updatedAt: new Date().toISOString(),
    })
    saveAll([merged, ...existing.filter((item) => item.id !== duplicate.id)])
    return merged
  }
  const tasks = [task, ...existing.filter((item) => item.id !== task.id)]
  saveAll(tasks)
  return task
}

export function updateActionTask(taskId, updates) {
  let updated = null
  const tasks = allActionTasks().map((task) => {
    if (task.id !== taskId) return task
    updated = normalizeActionTask({ ...task, ...updates, updatedAt: new Date().toISOString() })
    return updated
  })
  saveAll(tasks)
  return updated
}

export function deleteActionTask(taskId) {
  const tasks = allActionTasks().filter((task) => task.id !== taskId)
  saveAll(tasks)
  return tasks
}

export function dedupeActionTasks(projectId) {
  const tasks = allActionTasks()
  const scoped = projectId ? tasks.filter((task) => task.projectId === projectId) : tasks
  const dedupedScoped = dedupeTasks(scoped)
  const next = projectId ? [...dedupedScoped, ...tasks.filter((task) => task.projectId !== projectId)] : dedupedScoped
  saveAll(next)
  return {
    tasks: getActionTasks(projectId),
    removed: scoped.length - dedupedScoped.length,
  }
}

function inferTitle(text) {
  if (text.includes('竞品')) return '补写竞品分析表'
  if (text.includes('原型') && (text.includes('截图') || text.includes('链接') || text.includes('材料'))) return '上传中保真原型截图或链接'
  if (text.includes('原型') || text.includes('流程') || text.includes('架构')) return '补全中保真原型关键流程'
  if (text.includes('描述文档') || text.includes('三处')) return '撰写三处改动与可用性提升说明'
  if (text.includes('测试')) return '补写可用性测试记录'
  if (text.includes('研究') || text.includes('问卷')) return '整理用户研究证据'
  if (text.includes('资料')) return '补充并关联支撑资料'
  if (text.includes('交付清单')) return '从项目资料中提炼交付清单'
  return text.replace(/[。.!！]$/, '').slice(0, 28)
}

function inferMinutes(text) {
  if (text.includes('三处') || text.includes('说明')) return 60
  if (text.includes('截图') || text.includes('链接') || text.includes('资料')) return 30
  return 40
}

function inferPriority(text, index = 0) {
  if (text.includes('缺少') || text.includes('风险') || text.includes('P0')) return 'P0'
  if (index <= 1) return 'P1'
  return 'P2'
}

function findDeliverableForText(text, deliverables = []) {
  return deliverables.find((item) => text.includes(item.name || item.title)) || deliverables.find((item) => text.includes('原型') && (item.name || '').includes('原型')) || deliverables[0]
}

export function buildActionTasksFromReport(projectId, report, deliverables = []) {
  const items = [...(report?.missingItems || report?.missing || []), ...(report?.suggestions || [])]
  const created = []

  items.forEach((rawItem, index) => {
    const text = typeof rawItem === 'string' ? rawItem : `${rawItem.title || ''} ${rawItem.detail || ''}`.trim()
    if (!text) return
    const deliverable = findDeliverableForText(text, deliverables)
    const title = inferTitle(text)
    const duplicate = getActionTasks(projectId).find((task) => taskKey(task) === taskKey({ projectId, deliverableId: deliverable?.id || '', title }))
    if (duplicate) return
    created.push(
      createActionTask(projectId, {
        deliverableId: deliverable?.id || '',
        gapId: `gap-${report?.id || projectId}-${index}`,
        title,
        description: text,
        priority: inferPriority(text, index),
        estimatedMinutes: inferMinutes(text),
        deadline: deliverable?.deadline || '',
        status: '未开始',
        source: '检查报告',
        reason: `该缺失项会影响「${deliverable?.name || deliverable?.title || '当前项目'}」的完整性，建议优先补齐。`,
      })
    )
  })

  dedupeActionTasks(projectId)
  return created
}

export function createActionTaskFromText(projectId, text, deliverables = [], source = 'AI 推荐') {
  const deliverable = findDeliverableForText(text, deliverables)
  return createActionTask(projectId, {
    deliverableId: deliverable?.id || '',
    gapId: '',
    title: inferTitle(text),
    description: text,
    priority: inferPriority(text),
    estimatedMinutes: inferMinutes(text),
    deadline: deliverable?.deadline || '',
    status: '未开始',
    source,
    reason: '由检查建议转换为可安排的行动任务。',
  })
}

function deliverableName(deliverable) {
  return deliverable?.name || deliverable?.title || '交付物'
}

function firstText(deliverable) {
  const missing = deliverable.missingItems || deliverable.missing || []
  if (missing.length) return missing[0]
  return deliverable.nextAction || deliverable.nextStep || `完善「${deliverableName(deliverable)}」内容并补充支撑资料`
}

function taskFromDeliverable(projectId, deliverable, text, index = 0) {
  const name = deliverableName(deliverable)
  const title = inferTitle(`${name} ${text}`)
  return createActionTask(projectId, {
    deliverableId: deliverable.id || '',
    gapId: `gap-${deliverable.id || projectId}-${index}`,
    title: title || `完善「${name}」内容并补充支撑资料`,
    description: text,
    priority: inferPriority(`${name} ${text}`, index),
    estimatedMinutes: deliverable.estimatedMinutes || inferMinutes(`${name} ${text}`),
    deadline: deliverable.deadline || '',
    status: '未开始',
    source: '交付清单',
    reason: `来自「${name}」的缺失项或下一步要求，需要拆成可执行行动。`,
  })
}

export function ensureActionTasksForProject(projectId) {
  if (!projectId) return []
  dedupeActionTasks(projectId)
  const existing = getActionTasks(projectId)
  const unfinished = existing.filter((task) => task.status !== '已完成')
  if (unfinished.length) return existing
  if (existing.length) return existing

  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId === projectId)
  if (!deliverables.length) return []

  const created = []
  deliverables.forEach((deliverable) => {
    const missing = deliverable.missingItems || deliverable.missing || []
    const sourceItems = [...new Set((missing.length ? missing : [firstText(deliverable)]).map((text) => String(text).trim()).filter(Boolean))]
    sourceItems.forEach((text, index) => {
      const title = inferTitle(`${deliverableName(deliverable)} ${text}`)
      const duplicate = getActionTasks(projectId).find((task) => taskKey(task) === taskKey({ projectId, deliverableId: deliverable.id || '', title }))
      if (duplicate) return
      created.push(taskFromDeliverable(projectId, deliverable, text, index))
    })
  })
  dedupeActionTasks(projectId)
  return getActionTasks(projectId)
}
