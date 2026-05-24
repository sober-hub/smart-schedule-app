import { mockCheckProject } from '../utils/mockAI'
import { getProjectById } from './projectService'
import { appKeys, getItem, setItem } from './storageService'

export function runProjectCheck(projectId) {
  const project = getProjectById(projectId)
  if (!project) {
    return {
      id: `report-empty-${Date.now()}`,
      projectId: '',
      createdAt: new Date().toISOString(),
      score: 0,
      completeness: [],
      missing: ['还没有项目，请先在工作台创建项目。'],
      missingItems: ['还没有项目，请先在工作台创建项目。'],
      risks: [],
      suggestions: ['去工作台粘贴任务要求并运行解析'],
      nextActions: ['创建项目'],
    }
  }
  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId === projectId)
  const files = getItem(appKeys.files, []).filter((file) => file.projectId === projectId)
  const timelineTasks = getItem(appKeys.timelineTasks, []).filter((task) => task.projectId === projectId)
  const report = {
    id: `report-${projectId}-${Date.now()}`,
    projectId,
    createdAt: new Date().toISOString(),
    ...mockCheckProject(project, deliverables, files, timelineTasks),
  }
  const reports = getItem(appKeys.checkReports, {})
  setItem(appKeys.checkReports, { ...reports, [projectId]: report })
  setItem(appKeys.checkReport, report)
  return report
}

export function getCheckReport(projectId) {
  return getItem(appKeys.checkReports, {})[projectId] || null
}

export function calculateCheckScore(projectId) {
  const report = getCheckReport(projectId)
  if (report) return report.score
  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId === projectId)
  const done = deliverables.filter((item) => item.status === '已完成').length
  return deliverables.length ? Math.round((done / deliverables.length) * 100) : 0
}
