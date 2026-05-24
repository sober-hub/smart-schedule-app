import { appKeys, getItem, setItem } from '../services/storageService'

export function loadProjects(fallback = []) {
  return getItem(appKeys.projects, fallback)
}

export function saveProjects(projects) {
  setItem(appKeys.projects, projects)
}

export function loadActiveProject(fallback = null) {
  return getItem(appKeys.activeProject, fallback)
}

export function saveActiveProject(project) {
  setItem(appKeys.activeProject, project)
}

export function loadDeliverables(fallback = []) {
  return getItem(appKeys.deliverables, fallback)
}

export function saveDeliverables(deliverables) {
  setItem(appKeys.deliverables, deliverables)
}

export function loadTimelineTasks(fallback = []) {
  return getItem(appKeys.timelineTasks, fallback)
}

export function saveTimelineTasks(tasks) {
  setItem(appKeys.timelineTasks, tasks)
}

export function loadCheckReport(fallback = null) {
  return getItem(appKeys.checkReport, fallback)
}

export function saveCheckReport(report) {
  setItem(appKeys.checkReport, report)
}

export function loadFiles(fallback = []) {
  return getItem(appKeys.files, fallback)
}

export function saveFiles(files) {
  setItem(appKeys.files, files)
}
