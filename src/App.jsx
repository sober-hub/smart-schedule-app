import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import AIAssistantFloating from './components/AIAssistantFloating'
import CalendarDrawer from './components/CalendarDrawer'
import ConfirmModal from './components/ConfirmModal'
import Sidebar from './components/Sidebar'
import TopBar, { pageTitles } from './components/TopBar'
import {
  deliverables as mockDeliverables,
  files as mockFiles,
  skills,
  timeline,
} from './data/mockData'
import AIWorkspace from './pages/AIWorkspace'
import CheckReport from './pages/CheckReport'
import Deliverables from './pages/Deliverables'
import Library from './pages/Library'
import ProjectHub from './pages/ProjectHub'
import Settings from './pages/Settings'
import SkillCenter from './pages/SkillCenter'
import Timeline from './pages/Timeline'
import { checkSteps, parseSteps, wait } from './utils/mockAI'
import {
  buildActionTasksFromReport,
  createActionTask,
  createActionTaskFromText,
  updateActionTask,
} from './services/actionTaskService'
import { generateNextAction } from './services/aiService'
import { getCheckReport, runProjectCheck } from './services/checkService'
import {
  addDeliverable,
  deleteDeliverable as deleteStoredDeliverable,
  generateDeliverablesFromRequirement,
  linkFileToDeliverable,
  setDeliverableFileLinks,
  updateDeliverable,
} from './services/deliverableService'
import { addLocalFile, deleteFile as deleteStoredFile, updateFileLinks, updateFileProject } from './services/fileService'
import {
  createProjectFromRequirement,
  deleteProject,
  getActiveProject,
  getProjects,
  setActiveProject as setStoredActiveProject,
} from './services/projectService'
import { generateTodaySchedule, highlightTask, sortActionTasks } from './services/timelineService'
import { appKeys, getItem, setItem } from './services/storageService'

function readStoredState(key, fallback) {
  return getItem(key, fallback)
}

function taskForDeliverable(id) {
  if (id === 'description') return 't3'
  if (id === 'prototype') return 't2'
  return 't1'
}

function seedDeliverables() {
  return mockDeliverables.map((item) => ({ ...item, projectId: item.projectId || 'ui-course' }))
}

function seedTimelineTasks() {
  return timeline.today.map((item) => ({ ...item, projectId: item.projectId || 'ui-course', status: item.status || '未开始' }))
}

function seedFiles() {
  return mockFiles.map((item) => ({ ...item, projectId: item.projectId || 'ui-course' }))
}

function belongsToProject(item, projectId) {
  return item.projectId === projectId || (!item.projectId && projectId === 'ui-course')
}

function minutesFromTime(value = '09:00') {
  const [hour = 9, minute = 0] = value.split(':').map(Number)
  return hour * 60 + minute
}

function timeRangeFromBlock(block) {
  const startTime = block.startTime || block.timeRange?.split(' - ')[0] || block.time?.split(' - ')[0] || '09:00'
  const endTime = block.endTime || block.timeRange?.split(' - ')[1] || block.time?.split(' - ')[1] || '09:40'
  return { startTime, endTime }
}

function hasScheduleConflict(blocks, draft) {
  const start = minutesFromTime(draft.startTime)
  const end = minutesFromTime(draft.endTime)
  return blocks.some((block) => {
    if (block.id === draft.id) return false
    const range = timeRangeFromBlock(block)
    const blockStart = minutesFromTime(range.startTime)
    const blockEnd = minutesFromTime(range.endTime)
    return start < blockEnd && end > blockStart
  })
}

function sortSchedule(blocks) {
  return [...blocks].sort((a, b) => timeRangeFromBlock(a).startTime.localeCompare(timeRangeFromBlock(b).startTime))
}

function enrichScheduleBlocks(blocks, actionTasks, deliverables) {
  const actionMap = new Map(actionTasks.map((task) => [task.id, task]))
  const deliverableMap = new Map(deliverables.map((item) => [item.id, item]))
  return blocks.map((block) => {
    const actionTask = actionMap.get(block.actionTaskId) || block
    const deliverable = deliverableMap.get(actionTask.deliverableId)
    return {
      ...block,
      title: actionTask.title || block.title || '未命名行动任务',
      deliverable: deliverable?.name || deliverable?.title || block.deliverable || '项目任务',
      deliverableId: actionTask.deliverableId || block.deliverableId || '',
      priority: actionTask.priority || block.priority || 'P1',
      source: actionTask.source || block.source || '用户添加',
      reason: actionTask.reason || block.reason || '',
      estimatedMinutes: actionTask.estimatedMinutes || block.estimatedMinutes || 40,
    }
  })
}

const emptyProject = {
  id: '',
  name: '暂无项目',
  alias: 'Empty',
  deadline: '待创建',
  countdown: '待创建',
  progress: 0,
  risk: '低',
  riskTone: 'sea',
  deliverablesDone: 0,
  deliverablesTotal: 0,
  files: 0,
  nextAction: '先去工作台粘贴任务要求。',
  summary: '还没有项目。创建项目后，这里会显示项目总览。',
  stages: [],
}

export default function App() {
  const [projectItems, setProjectItems] = useState(() => getProjects())
  const [activePage, setActivePage] = useState(() => readStoredState(appKeys.activePage, 'workspace'))
  const [activeProjectId, setActiveProjectId] = useState(() => {
    const storedProject = getActiveProject()
    return storedProject?.id || readStoredState(appKeys.activeProjectId, 'ui-course')
  })
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState(null)

  const [parsedResult, setParsedResult] = useState(() => readStoredState(appKeys.parsedResult, null))
  const [isParsing, setIsParsing] = useState(false)
  const [parseStepIndex, setParseStepIndex] = useState(-1)
  const [assistantMessage, setAssistantMessage] = useState(
    () => readStoredState(appKeys.assistantMessage, '我会在右侧陪你推进项目。先体验示例项目，或直接粘贴作业要求。')
  )

  const [deliverableItems, setDeliverableItems] = useState(() => getItem(appKeys.deliverables, seedDeliverables()))
  const [expandedDeliverableId, setExpandedDeliverableId] = useState(() => readStoredState(appKeys.expandedDeliverableId, 'prototype'))
  const [highlightTaskId, setHighlightTaskId] = useState(() => readStoredState(appKeys.highlightedTaskId, timeline.recommendedTaskId))
  const [actionTaskItems, setActionTaskItems] = useState(() => getItem(appKeys.actionTasks, []))
  const [timelineTasks, setTimelineTasks] = useState(() => getItem(appKeys.timelineTasks, seedTimelineTasks()))
  const [dailySchedules, setDailySchedules] = useState(() => getItem(appKeys.dailySchedules, {}))
  const [isRegeneratingTimeline, setIsRegeneratingTimeline] = useState(false)

  const [isChecking, setIsChecking] = useState(false)
  const [checkStepIndex, setCheckStepIndex] = useState(-1)
  const [checkReport, setCheckReport] = useState(() => getCheckReport(activeProjectId))

  const [selectedSkill, setSelectedSkill] = useState(() => readStoredState(appKeys.selectedSkill, 'prototype-skill'))
  const [showSkillDetail, setShowSkillDetail] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState(() => getItem(appKeys.files, seedFiles()))

  const activeProject = useMemo(
    () => projectItems.find((project) => project.id === activeProjectId) || projectItems[0] || emptyProject,
    [activeProjectId, projectItems]
  )
  const activeDeliverables = useMemo(
    () => deliverableItems.filter((item) => belongsToProject(item, activeProject.id)),
    [deliverableItems, activeProject.id]
  )
  const activeTimelineTasks = useMemo(
    () => timelineTasks.filter((item) => belongsToProject(item, activeProject.id)),
    [timelineTasks, activeProject.id]
  )
  const activeActionTasks = useMemo(
    () => actionTaskItems.filter((item) => belongsToProject(item, activeProject.id)),
    [actionTaskItems, activeProject.id]
  )
  const activeFiles = useMemo(
    () => uploadedFiles.filter((file) => belongsToProject(file, activeProject.id)),
    [uploadedFiles, activeProject.id]
  )
  const activeDailySchedule = useMemo(() => dailySchedules[activeProject.id] || [], [dailySchedules, activeProject.id])
  const enrichedDailySchedule = useMemo(
    () => enrichScheduleBlocks(activeDailySchedule, activeActionTasks, activeDeliverables),
    [activeDailySchedule, activeActionTasks, activeDeliverables]
  )
  const pendingActionTasks = useMemo(() => sortActionTasks(activeActionTasks, activeDeliverables), [activeActionTasks, activeDeliverables])
  const todayExecutionProgress = useMemo(() => {
    if (!activeDailySchedule.length) return 0
    return Math.round((activeDailySchedule.filter((block) => block.status === '已完成').length / activeDailySchedule.length) * 100)
  }, [activeDailySchedule])
  const currentPageTitle = pageTitles[activePage]?.[0] || '工作台'

  useEffect(() => {
    if (window.innerWidth < 960) setSidebarCollapsed(true)
  }, [])

  useEffect(() => {
    setItem(appKeys.activePage, activePage)
  }, [activePage])

  useEffect(() => {
    setItem(appKeys.projects, projectItems)
  }, [projectItems])

  useEffect(() => {
    setItem(appKeys.activeProjectId, activeProjectId)
    setCheckReport(getCheckReport(activeProjectId))
  }, [activeProjectId])

  useEffect(() => {
    if (activeProject?.id) setItem(appKeys.activeProject, activeProject)
  }, [activeProject])

  useEffect(() => {
    setItem(appKeys.assistantMessage, assistantMessage)
  }, [assistantMessage])

  useEffect(() => {
    setItem(appKeys.deliverables, deliverableItems)
  }, [deliverableItems])

  useEffect(() => {
    setItem(appKeys.actionTasks, actionTaskItems)
  }, [actionTaskItems])

  useEffect(() => {
    setItem(appKeys.expandedDeliverableId, expandedDeliverableId)
  }, [expandedDeliverableId])

  useEffect(() => {
    setItem(appKeys.highlightedTaskId, highlightTaskId)
  }, [highlightTaskId])

  useEffect(() => {
    setItem(appKeys.timelineTasks, timelineTasks)
  }, [timelineTasks])

  useEffect(() => {
    setItem(appKeys.dailySchedules, dailySchedules)
  }, [dailySchedules])

  useEffect(() => {
    setItem(appKeys.selectedSkill, selectedSkill)
    setItem(appKeys.showSkillDetail, showSkillDetail)
  }, [selectedSkill, showSkillDetail])

  useEffect(() => {
    const normalized = uploadedFiles.map((file) => ({ ...file, projectId: file.projectId || 'ui-course' }))
    if (JSON.stringify(normalized) !== JSON.stringify(uploadedFiles)) {
      setUploadedFiles(normalized)
      return
    }
    setItem(appKeys.files, normalized)
  }, [uploadedFiles])

  useEffect(() => {
    if (parsedResult) setItem(appKeys.parsedResult, parsedResult)
  }, [parsedResult])

  useEffect(() => {
    const reports = getItem(appKeys.checkReports, {})
    if (checkReport?.projectId) setItem(appKeys.checkReports, { ...reports, [checkReport.projectId]: checkReport })
    setItem(appKeys.checkReport, checkReport)
  }, [checkReport])

  useEffect(() => {
    const done = activeDeliverables.filter((item) => item.status === '已完成').length
    const progress = activeDeliverables.length
      ? Math.round(activeDeliverables.reduce((sum, item) => sum + item.progress, 0) / activeDeliverables.length)
      : 0
    const highRisk = activeDeliverables.some((item) => item.status === '需修改')
    const projectFiles = activeFiles
    setProjectItems((items) => {
      let changed = false
      const nextItems = items.map((project) => {
        if (project.id !== activeProjectId) return project
        const nextProject = {
          ...project,
          progress,
          deliverablesDone: done,
          deliverablesTotal: activeDeliverables.length,
          files: projectFiles.length,
          risk: highRisk ? '偏高' : done === activeDeliverables.length ? '低' : '中',
          riskTone: highRisk ? 'coral' : done === activeDeliverables.length ? 'sea' : 'sun',
        }
        changed = JSON.stringify(project) !== JSON.stringify(nextProject)
        return nextProject
      })
      return changed ? nextItems : items
    })
  }, [activeDeliverables, activeFiles, activeProjectId])

  function navigate(page) {
    setActivePage(page)
    setMobileNavOpen(false)
  }

  async function handleStartParse(inputText) {
    if (isParsing) return
    setIsParsing(true)
    setParsedResult(null)
    for (let index = 0; index < parseSteps.length; index += 1) {
      setParseStepIndex(index)
      setAssistantMessage(parseSteps[index])
      await wait(index === parseSteps.length - 1 ? 260 : 520)
    }
    const parsed = createProjectFromRequirement(inputText)
    setParsedResult({
      projectName: parsed.projectName,
      deadline: parsed.deadline,
      deliverables: parsed.deliverables.map((item) => item.name),
      risks: parsed.risks,
      nextAction: parsed.nextAction,
    })
    setProjectItems(getProjects())
    setActiveProjectId(parsed.project.id)
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setTimelineTasks(getItem(appKeys.timelineTasks, seedTimelineTasks()))
    setExpandedDeliverableId(parsed.deliverables[0]?.id || '')
    setHighlightTaskId(parsed.timelineTasks[0]?.id || '')
    setCheckReport(null)
    setIsParsing(false)
    setAssistantMessage(`我已经根据你的输入生成「${parsed.project.name}」，识别出 ${parsed.deliverables.length} 个交付物。先进入项目舱确认风险。`)
  }

  function handleProjectAction() {
    if (!activeProject.id) {
      setAssistantMessage('还没有项目。先去工作台粘贴任务要求，我再帮你生成下一步行动。')
      return
    }
    const action = generateNextAction(activeProject.id)
    setHighlightTaskId(action.taskId)
    highlightTask(action.taskId)
    setExpandedDeliverableId('prototype')
    setAssistantMessage(action.detail)
  }

  function handleSelectProject(projectId) {
    const project = setStoredActiveProject(projectId)
    setActiveProjectId(projectId)
    setCheckReport(getCheckReport(projectId))
    setAssistantMessage(project ? `已切换到「${project.name}」。我会按这个项目更新风险和下一步。` : '已切换项目。')
  }

  function handleDeleteProject(projectId) {
    const project = projectItems.find((item) => item.id === projectId)
    if (!project) return
    setConfirmDialog({
      type: 'project',
      id: projectId,
      name: project.name,
      title: '删除项目',
      message: `确定删除「${project.name}」吗？`,
      detail: '相关交付物、时间轴、资料和检查报告也会移除。',
      confirmText: '删除项目',
    })
  }

  function performDeleteProject(projectId) {
    const project = projectItems.find((item) => item.id === projectId)
    if (!project) return
    const nextProjects = deleteProject(projectId)
    const nextActive = getActiveProject()
    setProjectItems(nextProjects)
    setActiveProjectId(nextActive?.id || '')
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setTimelineTasks(getItem(appKeys.timelineTasks, seedTimelineTasks()))
    setDailySchedules(getItem(appKeys.dailySchedules, {}))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setCheckReport(nextActive ? getCheckReport(nextActive.id) : null)
    setAssistantMessage(projectItems.length > 1 ? '项目已删除，已切换到下一个项目。' : '项目已删除。可以回到工作台创建新项目。')
  }

  function handleToggleDeliverable(id) {
    setExpandedDeliverableId((current) => (current === id ? '' : id))
  }

  function handleMarkDeliverablePending(id) {
    updateDeliverable(id, { status: '待检查', progress: Math.max(deliverableItems.find((item) => item.id === id)?.progress || 0, 76) })
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    const item = deliverableItems.find((deliverable) => deliverable.id === id)
    setAssistantMessage(`「${item?.name || '交付物'}」已标记为待检查，检查报告会优先读取它的缺失项。`)
  }

  function handleMarkDeliverableDone(id) {
    updateDeliverable(id, { status: '已完成', progress: 100, missing: [], missingItems: [] })
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    const item = deliverableItems.find((deliverable) => deliverable.id === id)
    setAssistantMessage(`「${item?.name || '交付物'}」已标记为已完成，项目舱完成度已同步更新。`)
  }

  function handleAddDeliverable(data) {
    const deliverable = addDeliverable(activeProject.id, data)
    if (data.relatedFileIds?.[0]) linkFileToDeliverable(deliverable.id, data.relatedFileIds[0])
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setExpandedDeliverableId(deliverable.id)
    setAssistantMessage(`已新增交付物「${deliverable.name}」，它会进入当前项目的检查范围。`)
  }

  function handleUpdateDeliverable(id, data) {
    const deliverable = updateDeliverable(id, data)
    if (data.relatedFileIds?.[0]) linkFileToDeliverable(id, data.relatedFileIds[0])
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setAssistantMessage(`已更新「${deliverable?.name || '交付物'}」的状态、进度和资料关联。`)
  }

  function handleDeleteDeliverable(id) {
    const item = deliverableItems.find((deliverable) => deliverable.id === id)
    if (!item) return
    setConfirmDialog({
      type: 'deliverable',
      id,
      name: item.name,
      title: '删除交付物',
      message: `确定删除「${item.name}」吗？`,
      detail: '相关资料会保留在项目资料库中，但该交付物的资料关联会被移除。',
      confirmText: '删除交付物',
    })
  }

  function performDeleteDeliverable(id) {
    const item = deliverableItems.find((deliverable) => deliverable.id === id)
    if (!item) return
    deleteStoredDeliverable(id)
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setAssistantMessage(`已删除交付物「${item.name}」，项目资料仍保留。`)
  }

  function handleConfirmDialog() {
    if (!confirmDialog) return
    if (confirmDialog.type === 'project') performDeleteProject(confirmDialog.id)
    if (confirmDialog.type === 'deliverable') performDeleteDeliverable(confirmDialog.id)
    if (confirmDialog.type === 'schedule') performDeleteScheduleBlock(confirmDialog.id)
    setConfirmDialog(null)
  }

  function handleGenerateDeliverables() {
    if (!activeProject.id) {
      setAssistantMessage('还没有当前项目。先在工作台创建项目，再提炼交付清单。')
      return
    }
    const generated = generateDeliverablesFromRequirement(activeProject.id)
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setExpandedDeliverableId(generated[0]?.id || '')
    setAssistantMessage(`已基于项目要求和资料重新提炼 ${generated.length} 个交付物。`)
  }

  function handleLinkFileToDeliverable(deliverableId, fileId) {
    const deliverable = linkFileToDeliverable(deliverableId, fileId)
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setAssistantMessage(`已把资料关联到「${deliverable?.name || '交付物'}」。`)
  }

  function handleLinkFilesToDeliverable(deliverableId, fileIds) {
    const deliverable = setDeliverableFileLinks(deliverableId, fileIds)
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setAssistantMessage(`已为「${deliverable?.name || '交付物'}」关联 ${fileIds.length} 份项目资料。`)
  }

  function handleDeliverableAction(item) {
    const existing = activeActionTasks.find((task) => task.deliverableId === item.id && task.status !== '已完成')
    const task =
      existing ||
      createActionTask(activeProject.id, {
        deliverableId: item.id,
        title: item.nextStep || `推进「${item.name}」`,
        description: (item.missing || item.missingItems || []).join('、') || item.requirement || '',
        priority: item.priority || (item.status === '需修改' ? 'P0' : 'P1'),
        estimatedMinutes: item.estimatedMinutes || 40,
        deadline: item.deadline || activeProject.deadline || '',
        status: '未开始',
        source: 'AI 推荐',
        reason: item.suggestion || `为了推进「${item.name}」的交付质量，建议安排一个具体行动任务。`,
      })
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setHighlightTaskId(task.id)
    highlightTask(task.id)
    setAssistantMessage(`已为「${item.name}」生成行动任务「${task.title}」，可以在执行计划的待排任务池安排时间。`)
    navigate('timeline')
  }

  function handleTaskSelect(task) {
    setHighlightTaskId(task.id)
    setAssistantMessage(task.reason)
  }

  async function handleRegenerateTimeline() {
    if (isRegeneratingTimeline) return
    if (!activeProject.id) {
      setAssistantMessage('请先在工作台创建或选择项目。')
      return
    }
    if (!activeDeliverables.length) {
      setAssistantMessage('当前项目还没有交付清单，请先解析项目要求或手动新增交付物。')
      return
    }
    setIsRegeneratingTimeline(true)
    setAssistantMessage('正在根据行动任务的优先级、截止时间和风险生成今日安排。')
    await wait(780)
    const schedule = generateTodaySchedule(activeProject.id)
    const meta = schedule.meta || {}
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setDailySchedules(getItem(appKeys.dailySchedules, {}))
    setTimelineTasks(getItem(appKeys.timelineTasks, seedTimelineTasks()))
    setHighlightTaskId(schedule[0]?.id || '')
    if (schedule[0]) highlightTask(schedule[0].id)
    setIsRegeneratingTimeline(false)
    if (!schedule.length) {
      setAssistantMessage('当前项目暂无待安排任务，可以先运行检查报告或新增行动任务。')
    } else if (meta.removed > 0) {
      setAssistantMessage('已清理重复任务并重新生成今日安排。')
    } else if (meta.generated === 0) {
      setAssistantMessage('今日安排已存在，已为你刷新排序。')
    } else {
      setAssistantMessage('已根据当前项目的行动任务生成今日时间表。')
    }
  }

  function toTimeLabel(value) {
    return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
  }

  function handleScheduleActionTask(task) {
    const current = activeDailySchedule
    const today = new Date().toISOString().slice(0, 10)
    if (current.some((block) => block.actionTaskId === task.id && (block.date || block.scheduledDate || today) === today)) {
      setAssistantMessage(`「${task.title}」已经在今日时间表中。`)
      return
    }
    const nextIndex = current.length
    const lastRange = current[nextIndex - 1] ? timeRangeFromBlock(current[nextIndex - 1]) : { endTime: '09:00' }
    const startMinutes = minutesFromTime(lastRange.endTime) + (nextIndex ? 10 : 0)
    const minutes = Math.max(20, Math.min(120, Number(task.estimatedMinutes || 40)))
    if (startMinutes + minutes > 22 * 60) {
      setAssistantMessage('今天时间表已排到晚上 22:00，剩余行动任务继续保留在待排任务池。')
      return
    }
    const block = {
      id: `manual-schedule-${Date.now()}`,
      projectId: activeProject.id,
      actionTaskId: task.id,
      status: '未开始',
      source: '用户添加',
      startTime: toTimeLabel(startMinutes),
      endTime: toTimeLabel(startMinutes + minutes),
      date: today,
      scheduledDate: today,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const nextSchedule = sortSchedule([...current, block])
    setDailySchedules((items) => ({ ...items, [activeProject.id]: nextSchedule }))
    setTimelineTasks((items) => [block, ...items.filter((item) => item.id !== block.id)])
    setHighlightTaskId(block.id)
    setAssistantMessage(`已把「${task.title}」加入今日时间表。`)
  }

  function handleAddActionTask(data) {
    if (!activeProject.id) {
      setAssistantMessage('还没有当前项目，无法创建行动任务。')
      return
    }
    const task = createActionTask(activeProject.id, data)
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setAssistantMessage(`已创建行动任务「${task.title}」，它会先进入待排任务池。`)
  }

  function handleCreateActionFromSuggestion(text) {
    if (!activeProject.id) return
    const task = createActionTaskFromText(activeProject.id, text, activeDeliverables, '检查报告')
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setAssistantMessage(`已把检查建议转换为行动任务「${task.title}」，可进入执行计划安排。`)
  }

  function handleSaveTimeBlock(draft) {
    if (!activeProject.id) {
      setAssistantMessage('还没有当前项目，无法保存时间块。')
      return
    }
    const startTime = draft.startTime || '09:00'
    const endTime = draft.endTime || '09:40'
    const id = draft.id
    if (!id) return
    const block = {
      ...(activeDailySchedule.find((item) => item.id === id) || {}),
      ...draft,
      projectId: activeProject.id,
      startTime,
      endTime,
      status: draft.status || '未开始',
      date: new Date().toISOString().slice(0, 10),
      scheduledDate: new Date().toISOString().slice(0, 10),
    }
    const current = activeDailySchedule
    if (hasScheduleConflict(current, block)) {
      setAssistantMessage('该时间段可能与已有任务重叠，已先保存到今日时间表。')
    } else {
      setAssistantMessage(`已保存时间块「${draft.title || '行动任务'}」。`)
    }
    const nextSchedule = sortSchedule([block, ...current.filter((item) => item.id !== id)])
    setDailySchedules((items) => ({ ...items, [activeProject.id]: nextSchedule }))
    setTimelineTasks((items) => [block, ...items.filter((item) => item.id !== id)])
    if (block.actionTaskId && block.status === '已完成') {
      updateActionTask(block.actionTaskId, { status: '已完成' })
      setActionTaskItems(getItem(appKeys.actionTasks, []))
    }
    setHighlightTaskId(id)
  }

  function handleDeleteTimeBlock(block) {
    setConfirmDialog({
      type: 'schedule',
      id: block.id,
      title: '删除时间块',
      message: '确定删除这个时间块吗？',
      detail: block.title,
      confirmText: '删除时间块',
    })
  }

  function performDeleteScheduleBlock(taskId) {
    setDailySchedules((items) => ({
      ...items,
      [activeProject.id]: (items[activeProject.id] || []).filter((item) => item.id !== taskId),
    }))
    setTimelineTasks((items) => items.filter((item) => item.id !== taskId))
    setAssistantMessage('时间块已删除。')
  }

  function handleCompleteTimeBlock(block) {
    const nextBlock = { ...block, status: '已完成' }
    setDailySchedules((items) => ({
      ...items,
      [activeProject.id]: (items[activeProject.id] || []).map((item) => (item.id === block.id ? nextBlock : item)),
    }))
    setTimelineTasks((items) => items.map((item) => (item.id === block.id ? nextBlock : item)))
    if (block.actionTaskId) {
      const task = updateActionTask(block.actionTaskId, { status: '已完成' })
      setActionTaskItems(getItem(appKeys.actionTasks, []))
      if (task?.deliverableId) {
        const siblings = activeActionTasks.filter((item) => item.deliverableId === task.deliverableId && item.id !== task.id)
        const deliverable = activeDeliverables.find((item) => item.id === task.deliverableId)
        if (deliverable && siblings.every((item) => item.status === '已完成')) {
          updateDeliverable(task.deliverableId, { progress: Math.max(deliverable.progress || 0, 85), status: deliverable.status === '已完成' ? '已完成' : '待检查' })
          setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
        }
      }
    }
    setAssistantMessage(`已完成「${block.title}」，日历完成数量已同步更新。`)
  }

  function handleUploadFile(file, relatedDeliverableIds, targetProjectId = activeProject.id) {
    if (!targetProjectId || !file) {
      setAssistantMessage('还没有可导入的项目或文件。先在工作台创建项目，再上传资料。')
      return
    }
    const relatedIds = Array.isArray(relatedDeliverableIds) ? relatedDeliverableIds : []
    const savedFile = addLocalFile(targetProjectId, file, relatedIds)
    if (!savedFile) return
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setDeliverableItems((items) =>
      items.map((item) =>
        relatedIds.includes(item.id)
          ? {
              ...item,
              files: [...new Set([...(item.files || []), savedFile.name])],
              relatedFileIds: [...new Set([...(item.relatedFileIds || []), savedFile.id])],
            }
          : item
      )
    )
    const targetProject = projectItems.find((project) => project.id === targetProjectId)
    const relatedNames = deliverableItems.filter((item) => relatedIds.includes(item.id)).map((item) => item.name)
    setAssistantMessage(`资料「${savedFile.name}」已导入「${targetProject?.name || '当前项目'}」资料库${relatedNames.length ? `，并关联到「${relatedNames.join('、')}」` : '，暂未关联交付物'}。`)
  }

  function handleDeleteFile(fileId) {
    deleteStoredFile(fileId)
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setAssistantMessage('已删除手动添加的资料，相关交付物的资料关联也已同步更新。')
  }

  function handleUpdateFileLinks(fileId, relatedDeliverableIds) {
    const file = updateFileLinks(fileId, relatedDeliverableIds)
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setAssistantMessage(`已更新资料「${file?.name || '文件'}」的交付物关联。`)
  }

  function handleUpdateFileProject(fileId, projectId) {
    const file = updateFileProject(fileId, projectId)
    const project = setStoredActiveProject(projectId)
    setActiveProjectId(projectId)
    setCheckReport(getCheckReport(projectId))
    setUploadedFiles(getItem(appKeys.files, seedFiles()))
    setDeliverableItems(getItem(appKeys.deliverables, seedDeliverables()))
    setAssistantMessage(`资料「${file?.name || '文件'}」已移动到「${project?.name || '新项目'}」，并已切换到该项目资料库。`)
  }

  async function handleRunCheck() {
    if (isChecking) return
    setIsChecking(true)
    for (let index = 0; index < checkSteps.length; index += 1) {
      setCheckStepIndex(index)
      setAssistantMessage(checkSteps[index])
      await wait(470)
    }
    const report = runProjectCheck(activeProject.id)
    const createdTasks = buildActionTasksFromReport(activeProject.id, report, activeDeliverables)
    setCheckReport(report)
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setIsChecking(false)
    setAssistantMessage(`检查完成：交付可验收度 ${report.score}%，并生成 ${createdTasks.length} 个可安排行动任务。`)
  }

  function handleGenerateReportAction() {
    if (!checkReport) {
      setAssistantMessage('还没有检查报告。先运行检查，我再把缺失项转换成行动任务。')
      return
    }
    const createdTasks = buildActionTasksFromReport(activeProject.id, checkReport, activeDeliverables)
    setActionTaskItems(getItem(appKeys.actionTasks, []))
    setHighlightTaskId(createdTasks[0]?.id || '')
    if (createdTasks[0]) highlightTask(createdTasks[0].id)
    setAssistantMessage(createdTasks.length ? `已把检查报告转换成 ${createdTasks.length} 个行动任务，进入待排任务池。` : '检查建议已经在待排任务池里了，可以进入执行计划安排。')
    navigate('timeline')
  }

  function handleSelectSkill(skillId) {
    const skill = skills.find((item) => item.id === skillId)
    setSelectedSkill(skillId)
    setShowSkillDetail(true)
    setAssistantMessage(skill ? `${skill.name} 已打开，可以把它加入当前项目流程。` : 'Skill 已打开。')
  }

  function handleJoinSkill(skill) {
    setAssistantMessage(`已将「${skill.name}」加入当前项目建议流程。`)
  }

  function handleRunSkillAction(skill, action) {
    setAssistantMessage(`已准备使用「${skill.name}」执行：${action}。原型阶段仅更新建议，不调用真实 AI。`)
  }

  function handleAssistantQuickAction(actionId, label) {
    const messages = {
      next: '已根据当前页面生成下一步建议：先处理最高风险交付物，再把结果写入时间轴。',
      check: '我会优先检查交付清单、资料关联和描述文档证据，找出提交前最容易遗漏的部分。',
      timeline: '已把当前建议整理成时间轴候选任务。你可以进入时间轴查看高亮任务。',
      outline: '文档提纲建议按“任务要求-改动前问题-三处最大修改-可用性提升-提交清单”展开。',
    }
    setAssistantMessage(messages[actionId] || `${label} 已准备好，当前阶段只更新建议文案。`)
  }

  function renderPage() {
    switch (activePage) {
      case 'workspace':
        return (
          <AIWorkspace
            parseResult={parsedResult}
            isParsing={isParsing}
            parseStepIndex={parseStepIndex}
            onStartParse={handleStartParse}
            onNavigate={navigate}
            onAssistantMessage={setAssistantMessage}
            onUploadFile={handleUploadFile}
            activeProject={activeProject}
            uploadedFiles={activeFiles}
          />
        )
      case 'hub':
        return (
          <ProjectHub
            activeProject={activeProject}
            projects={projectItems}
            onNavigate={navigate}
            onSelectProject={handleSelectProject}
            onDeleteProject={handleDeleteProject}
            onGenerateAction={handleProjectAction}
          />
        )
      case 'deliverables':
        return (
          <Deliverables
            items={activeDeliverables}
            files={activeFiles}
            actionTasks={activeActionTasks}
            activeProject={activeProject}
            expandedDeliverableId={expandedDeliverableId}
            onToggleDeliverable={handleToggleDeliverable}
            onMarkPending={handleMarkDeliverablePending}
            onMarkDone={handleMarkDeliverableDone}
            onGenerateAction={handleDeliverableAction}
            onNavigate={navigate}
            onAddDeliverable={handleAddDeliverable}
            onUpdateDeliverable={handleUpdateDeliverable}
            onDeleteDeliverable={handleDeleteDeliverable}
            onGenerateDeliverables={handleGenerateDeliverables}
            onLinkFiles={handleLinkFilesToDeliverable}
            onCreateActionTask={handleDeliverableAction}
          />
        )
      case 'timeline':
        return (
          <Timeline
            todaySchedule={enrichedDailySchedule}
            actionTasks={pendingActionTasks}
            deliverables={activeDeliverables}
            todayExecutionProgress={todayExecutionProgress}
            highlightTaskId={highlightTaskId}
            isRegenerating={isRegeneratingTimeline}
            onTaskSelect={handleTaskSelect}
            onRegenerate={handleRegenerateTimeline}
            onOpenCalendar={() => setCalendarOpen(true)}
            onAddActionTask={handleAddActionTask}
            onScheduleActionTask={handleScheduleActionTask}
            onSaveTimeBlock={handleSaveTimeBlock}
            onDeleteTimeBlock={handleDeleteTimeBlock}
            onCompleteTimeBlock={handleCompleteTimeBlock}
          />
        )
      case 'library':
        return (
          <Library
            files={activeFiles}
            deliverables={activeDeliverables}
            projects={projectItems}
            activeProject={activeProject}
            onSelectProject={handleSelectProject}
            onUploadFile={handleUploadFile}
            onDeleteFile={handleDeleteFile}
            onUpdateFileLinks={handleUpdateFileLinks}
            onUpdateFileProject={handleUpdateFileProject}
          />
        )
      case 'report':
        return (
          <CheckReport
            report={checkReport}
            isChecking={isChecking}
            checkStepIndex={checkStepIndex}
            onRunCheck={handleRunCheck}
            onGenerateAction={handleGenerateReportAction}
            onCreateActionFromSuggestion={handleCreateActionFromSuggestion}
          />
        )
      case 'skills':
        return (
          <SkillCenter
            selectedSkillId={selectedSkill}
            showSkillDetail={showSkillDetail}
            onSelectSkill={handleSelectSkill}
            onCloseDetail={() => setShowSkillDetail(false)}
            onJoinSkill={handleJoinSkill}
            onRunSkillAction={handleRunSkillAction}
          />
        )
      case 'settings':
        return <Settings onAssistantMessage={setAssistantMessage} />
      default:
        return null
    }
  }

  return (
    <div className="font-body min-h-dvh overflow-hidden bg-cream text-ink">
      <BackgroundTexture />
      <div
        className="app-shell relative min-h-dvh overflow-hidden p-3"
        style={{ '--sidebar-offset': sidebarCollapsed ? '6.25rem' : '18rem' }}
      >
        <Sidebar
          activePage={activePage}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileNavOpen}
          onNavigate={navigate}
          onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
          onCloseMobile={() => setMobileNavOpen(false)}
          onOpenMobile={() => setMobileNavOpen(true)}
        />

        <div className="print-paper relative flex h-[calc(100dvh-1.5rem)] min-w-0 flex-1 flex-col overflow-hidden rounded-[1.5rem] border border-border/70 bg-surface/82 shadow-shell backdrop-blur">
          <TopBar
            activePage={activePage}
            project={activeProject}
            onOpenMobileNav={() => setMobileNavOpen(true)}
            onOpenAssistant={() => setAssistantOpen(true)}
            onOpenCalendar={() => setCalendarOpen(true)}
          />

          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1320px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </div>
      <AIAssistantFloating
        open={assistantOpen}
        pageTitle={currentPageTitle}
        assistantMessage={assistantMessage}
        activeProject={activeProject}
        onClose={() => setAssistantOpen(false)}
        onQuickAction={handleAssistantQuickAction}
      />
      <CalendarDrawer
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        tasks={enrichedDailySchedule}
        deliverables={activeDeliverables}
      />
      <ConfirmModal
        open={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        detail={confirmDialog?.detail}
        confirmText={confirmDialog?.confirmText}
        onCancel={() => setConfirmDialog(null)}
        onConfirm={handleConfirmDialog}
      />
    </div>
  )
}

function BackgroundTexture() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#f7f0e6]" />
    </div>
  )
}
