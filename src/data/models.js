/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string} alias
 * @property {string} deadline
 * @property {number} progress
 * @property {string} riskLevel
 * @property {string} risk
 * @property {string} status
 * @property {string} createdAt
 * @property {string} countdown
 * @property {string} riskTone
 * @property {number} deliverablesDone
 * @property {number} deliverablesTotal
 * @property {number} files
 * @property {string} nextAction
 * @property {string} summary
 * @property {Array<{id: string, name: string, status: string, note: string}>} stages
 */

/**
 * @typedef {Object} Deliverable
 * @property {string} id
 * @property {string} projectId
 * @property {string} title
 * @property {string} description
 * @property {string} name
 * @property {string} status
 * @property {number} progress
 * @property {'P0' | 'P1' | 'P2' | 'P3' | string} priority
 * @property {number} estimatedMinutes
 * @property {string} deadline
 * @property {string} requirements
 * @property {string} requirement
 * @property {string[]} missingItems
 * @property {string[]} missing
 * @property {string[]} relatedFileIds
 * @property {string[]} files
 * @property {string} nextAction
 * @property {string} suggestion
 * @property {string} nextStep
 * @property {'AI 提炼' | '用户创建' | string} source
 * @property {string} accent
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} projectId
 * @property {string} deliverableId
 * @property {string} title
 * @property {string} priority
 * @property {number} estimatedMinutes
 * @property {string} status
 * @property {string} scheduledTime
 * @property {string} timeRange
 * @property {string} reason
 * @property {string} time
 * @property {string} deliverable
 * @property {string} duration
 */

/**
 * @typedef {Object} FileItem
 * @property {string} id
 * @property {string} projectId
 * @property {string} name
 * @property {string} type
 * @property {number} size
 * @property {string} uploadTime
 * @property {string} uploadedAt
 * @property {'local' | string} source
 * @property {string} summary
 * @property {string} status
 * @property {string[]} relatedDeliverableIds
 * @property {string[]} linkedDeliverables
 * @property {string} project
 * @property {boolean=} manual
 */

/**
 * @typedef {Object} CheckReport
 * @property {string} id
 * @property {string} projectId
 * @property {number} score
 * @property {string[]} missingItems
 * @property {Array<{level: string, title: string, detail: string}>} risks
 * @property {string[]} suggestions
 * @property {string[]} nextActions
 * @property {string} createdAt
 * @property {Array<{label: string, value: number}>} completeness
 * @property {string[]} missing
 */

export const modelNames = {
  Project: 'Project',
  Deliverable: 'Deliverable',
  Task: 'Task',
  FileItem: 'FileItem',
  CheckReport: 'CheckReport',
}
