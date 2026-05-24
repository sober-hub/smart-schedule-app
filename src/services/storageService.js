export const appKeys = {
  projects: 'pulseplan.projects',
  activeProjectId: 'pulseplan.activeProjectId',
  activeProject: 'pulseplan.activeProject',
  deliverables: 'pulseplan.deliverables',
  actionTasks: 'pulseplan.actionTasks',
  timelineTasks: 'pulseplan.timelineTasks',
  dailySchedules: 'pulseplan.dailySchedules',
  highlightedTaskId: 'pulseplan.highlightTaskId',
  checkReports: 'pulseplan.checkReports',
  checkReport: 'pulseplan.checkReport',
  files: 'pulseplan.files',
  activePage: 'pulseplan.activePage',
  assistantMessage: 'pulseplan.assistantMessage',
  parsedResult: 'pulseplan.parseResult',
  expandedDeliverableId: 'pulseplan.expandedDeliverableId',
  selectedSkill: 'pulseplan.selectedSkill',
  showSkillDetail: 'pulseplan.showSkillDetail',
  workspaceBrief: 'pulseplan.brief',
}

export function getItem(key, fallback = null) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function removeItem(key) {
  localStorage.removeItem(key)
}

export function clearAppData() {
  Object.values(appKeys).forEach((key) => localStorage.removeItem(key))
}
