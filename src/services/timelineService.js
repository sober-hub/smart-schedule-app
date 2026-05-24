import { appKeys, getItem, setItem } from './storageService'
import { ensureActionTasksForProject } from './actionTaskService'

function seedTasks() {
  return []
}

export function getTimelineTasks(projectId) {
  return getItem(appKeys.timelineTasks, seedTasks()).filter((task) => task.projectId === projectId)
}

function priorityWeight(priority) {
  return { P0: 0, P1: 1, P2: 2, P3: 3, 高: 0, 中: 1, 低: 2 }[priority] ?? 2
}

function deadlineValue(deadline) {
  if (!deadline) return Number.MAX_SAFE_INTEGER
  const parsed = Date.parse(deadline)
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER - 1 : parsed
}

function normalizePriority(priority) {
  if (['P0', 'P1', 'P2', 'P3'].includes(priority)) return priority
  if (priority === '高') return 'P0'
  if (priority === '中') return 'P1'
  return 'P2'
}

export function sortActionTasks(actionTasks = [], deliverables = []) {
  const deliverableMap = new Map(deliverables.map((item) => [item.id, item]))
  return [...actionTasks]
    .filter((task) => task.status !== '已完成')
    .sort((a, b) => {
      const byPriority = priorityWeight(a.priority) - priorityWeight(b.priority)
      if (byPriority !== 0) return byPriority
      const byDeadline = deadlineValue(a.deadline) - deadlineValue(b.deadline)
      if (byDeadline !== 0) return byDeadline
      const bySource = (a.source === '检查报告' ? 0 : 1) - (b.source === '检查报告' ? 0 : 1)
      if (bySource !== 0) return bySource
      const aProgress = deliverableMap.get(a.deliverableId)?.progress ?? 100
      const bProgress = deliverableMap.get(b.deliverableId)?.progress ?? 100
      if (aProgress !== bProgress) return aProgress - bProgress
      return Number(a.estimatedMinutes || 40) - Number(b.estimatedMinutes || 40)
    })
}

export function generateTimeline(projectId) {
  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId === projectId)
  const generated = deliverables.slice(0, 4).map((item, index) => ({
    id: `task-${projectId}-${index + 1}`,
    projectId,
    deliverableId: item.id,
    time: ['20:00 - 20:40', '20:40 - 21:20', '21:20 - 22:00', '22:00 - 22:30'][index] || '明日继续',
    title: item.nextStep,
    deliverable: item.name,
    priority: index === 0 ? '高' : '中',
    duration: index === 3 ? '30 分钟' : '40 分钟',
    reason: item.suggestion,
    status: '未开始',
  }))
  const tasks = getItem(appKeys.timelineTasks, []).filter((task) => task.projectId !== projectId)
  setItem(appKeys.timelineTasks, [...generated, ...tasks])
  return generated
}

function toTimeLabel(minutes) {
  const hour = Math.floor(minutes / 60)
  const minute = minutes % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

function blockDate(block) {
  return block.date || block.scheduledDate || new Date().toISOString().slice(0, 10)
}

function scheduleKey(block) {
  return `${block.projectId || ''}::${blockDate(block)}::${block.actionTaskId || block.id}`
}

function blockRank(block) {
  let rank = 0
  if (block.status === '已完成') rank += 100
  if (block.source === '用户添加') rank += 50
  if (block.updatedAt) rank += 10
  return rank
}

function dedupeBlocks(blocks) {
  const map = new Map()
  blocks.forEach((block) => {
    const key = scheduleKey(block)
    const current = map.get(key)
    if (!current || blockRank(block) >= blockRank(current)) map.set(key, block)
  })
  return [...map.values()]
}

export function dedupeScheduleBlocks(projectId, date = new Date().toISOString().slice(0, 10)) {
  const schedules = getItem(appKeys.dailySchedules, {})
  const projectBlocks = schedules[projectId] || []
  const scoped = projectBlocks.filter((block) => blockDate(block) === date)
  const otherDays = projectBlocks.filter((block) => blockDate(block) !== date)
  const dedupedScoped = dedupeBlocks(scoped)
  setItem(appKeys.dailySchedules, { ...schedules, [projectId]: [...otherDays, ...dedupedScoped] })

  const timelineTasks = getItem(appKeys.timelineTasks, seedTasks())
  const scopedTimeline = timelineTasks.filter((block) => block.projectId === projectId && blockDate(block) === date)
  const dedupedTimeline = dedupeBlocks(scopedTimeline)
  const nextTimeline = [
    ...dedupedTimeline,
    ...timelineTasks.filter((block) => !(block.projectId === projectId && blockDate(block) === date)),
  ]
  setItem(appKeys.timelineTasks, nextTimeline)
  return {
    blocks: [...otherDays, ...dedupedScoped],
    removed: scoped.length - dedupedScoped.length + scopedTimeline.length - dedupedTimeline.length,
  }
}

export function getDailySchedule(projectId) {
  return getItem(appKeys.dailySchedules, {})[projectId] || []
}

export function generateTodaySchedule(projectId, date = new Date().toISOString().slice(0, 10)) {
  const dedupedBefore = dedupeScheduleBlocks(projectId, date)
  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId === projectId)
  const actionTasks = ensureActionTasksForProject(projectId).filter((task) => task.projectId === projectId && task.status !== '已完成')
  const schedules = getItem(appKeys.dailySchedules, {})
  const existingBlocks = schedules[projectId] || []
  const preservedBlocks = existingBlocks.filter((block) => blockDate(block) !== date || block.source === '用户添加')
  const preservedTodayActionIds = new Set(
    preservedBlocks
      .filter((block) => blockDate(block) === date)
      .map((block) => block.actionTaskId)
      .filter(Boolean)
  )
  const scheduled = []
  let cursor = 9 * 60
  const end = 22 * 60

  sortActionTasks(actionTasks, deliverables)
    .filter((task) => !preservedTodayActionIds.has(task.id))
    .forEach((task, index) => {
      const minutes = Math.max(20, Math.min(120, Number(task.estimatedMinutes || 40)))
      if (cursor + minutes > end) return
      const start = cursor
      const finish = cursor + minutes
      scheduled.push({
        id: `schedule-${projectId}-${date}-${index}`,
        projectId,
        actionTaskId: task.id,
        date,
        scheduledDate: date,
        status: '未开始',
        source: '系统生成',
        startTime: toTimeLabel(start),
        endTime: toTimeLabel(finish),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      cursor = finish + 10
    })

  const nextProjectBlocks = dedupeBlocks([...preservedBlocks, ...scheduled])
  setItem(appKeys.dailySchedules, { ...schedules, [projectId]: nextProjectBlocks })
  const tasks = getItem(appKeys.timelineTasks, seedTasks()).filter(
    (task) => !(task.projectId === projectId && blockDate(task) === date && task.source !== '用户添加')
  )
  setItem(appKeys.timelineTasks, dedupeBlocks([...scheduled, ...tasks]))
  const result = nextProjectBlocks.filter((block) => blockDate(block) === date)
  result.meta = {
    removed: dedupedBefore.removed,
    preservedUserBlocks: preservedBlocks.filter((block) => blockDate(block) === date).length,
    generated: scheduled.length,
  }
  return result
}

export function generateDailySchedule(projectId, actionTasks = [], deliverables = []) {
  if (!actionTasks.length) return generateTodaySchedule(projectId)

  const scheduled = []
  let cursor = 9 * 60
  const end = 22 * 60
  const today = new Date().toISOString().slice(0, 10)

  sortActionTasks(actionTasks, deliverables)
    .filter((task) => task.projectId === projectId && task.status !== '已完成')
    .forEach((task, index) => {
      const minutes = Math.max(20, Math.min(120, Number(task.estimatedMinutes || 40)))
      if (cursor + minutes > end) return
      const start = cursor
      const finish = cursor + minutes
      scheduled.push({
        id: `schedule-${projectId}-${today}-${index}`,
        projectId,
        actionTaskId: task.id,
        date: today,
        scheduledDate: today,
        status: '未开始',
        source: '系统生成',
        startTime: toTimeLabel(start),
        endTime: toTimeLabel(finish),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      cursor = finish + 10
    })

  const schedules = getItem(appKeys.dailySchedules, {})
  setItem(appKeys.dailySchedules, { ...schedules, [projectId]: scheduled })
  const tasks = getItem(appKeys.timelineTasks, seedTasks()).filter((task) => task.projectId !== projectId)
  setItem(appKeys.timelineTasks, [...scheduled, ...tasks])
  return scheduled
}

export function updateTimelineTask(taskId, updates) {
  const tasks = getItem(appKeys.timelineTasks, seedTasks()).map((task) => (task.id === taskId ? { ...task, ...updates } : task))
  setItem(appKeys.timelineTasks, tasks)
  return tasks.find((task) => task.id === taskId) || null
}

export function highlightTask(taskId) {
  setItem(appKeys.highlightedTaskId, taskId)
  return taskId
}
