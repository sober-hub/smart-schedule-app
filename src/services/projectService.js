import { projects as seedProjects } from '../data/mockData'
import { parseRequirement } from './aiService'
import { ensureActionTasksForProject } from './actionTaskService'
import { appKeys, getItem, setItem } from './storageService'

function normalizeProject(project) {
  return {
    description: project.description || project.summary || '',
    riskLevel: project.riskLevel || project.risk || '中',
    status: project.status || '进行中',
    createdAt: project.createdAt || new Date().toISOString(),
    ...project,
  }
}

export function getProjects() {
  return getItem(appKeys.projects, seedProjects.map(normalizeProject)).map(normalizeProject)
}

export function getProjectById(projectId) {
  return getProjects().find((project) => project.id === projectId) || null
}

export function getActiveProject() {
  const activeId = getItem(appKeys.activeProjectId, null)
  return getProjectById(activeId) || getProjects()[0] || null
}

export function setActiveProject(projectId) {
  const project = getProjectById(projectId)
  if (project) {
    setItem(appKeys.activeProjectId, projectId)
    setItem(appKeys.activeProject, project)
  }
  return project
}

export function createProject(projectData) {
  const project = normalizeProject(projectData)
  const projects = [project, ...getProjects().filter((item) => item.id !== project.id)]
  setItem(appKeys.projects, projects)
  setActiveProject(project.id)
  return project
}

export function createProjectFromRequirement(inputText) {
  const parsed = parseRequirement(inputText)
  createProject(parsed.project)
  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId !== parsed.project.id)
  const tasks = getItem(appKeys.timelineTasks, []).filter((item) => item.projectId !== parsed.project.id)
  setItem(appKeys.deliverables, [...parsed.deliverables, ...deliverables])
  setItem(appKeys.timelineTasks, [...parsed.timelineTasks, ...tasks])
  ensureActionTasksForProject(parsed.project.id)
  setItem(appKeys.highlightedTaskId, parsed.timelineTasks[0]?.id || '')
  return parsed
}

export function updateProject(projectId, updates) {
  const projects = getProjects().map((project) => (project.id === projectId ? normalizeProject({ ...project, ...updates }) : project))
  setItem(appKeys.projects, projects)
  if (getItem(appKeys.activeProjectId, null) === projectId) setActiveProject(projectId)
  return getProjectById(projectId)
}

export function deleteProject(projectId) {
  const projects = getProjects().filter((project) => project.id !== projectId)
  setItem(appKeys.projects, projects)
  setItem(appKeys.deliverables, getItem(appKeys.deliverables, []).filter((item) => item.projectId !== projectId))
  setItem(appKeys.actionTasks, getItem(appKeys.actionTasks, []).filter((item) => item.projectId !== projectId))
  setItem(appKeys.timelineTasks, getItem(appKeys.timelineTasks, []).filter((item) => item.projectId !== projectId))
  setItem(appKeys.files, getItem(appKeys.files, []).filter((item) => item.projectId !== projectId))
  const schedules = getItem(appKeys.dailySchedules, {})
  delete schedules[projectId]
  setItem(appKeys.dailySchedules, schedules)
  const reports = getItem(appKeys.checkReports, {})
  delete reports[projectId]
  setItem(appKeys.checkReports, reports)
  if (getItem(appKeys.activeProjectId, null) === projectId) {
    const nextProject = projects[0] || null
    setItem(appKeys.activeProjectId, nextProject?.id || '')
    setItem(appKeys.activeProject, nextProject)
  }
  return projects
}

export function calculateProjectProgress(projectId) {
  const deliverables = getItem(appKeys.deliverables, []).filter((item) => item.projectId === projectId)
  if (!deliverables.length) return 0
  return Math.round(deliverables.reduce((sum, item) => sum + item.progress, 0) / deliverables.length)
}

export function updateProjectProgress(projectId) {
  const progress = calculateProjectProgress(projectId)
  return updateProject(projectId, { progress })
}
