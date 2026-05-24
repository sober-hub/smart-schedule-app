import { buildNextAction, mockParseRequirement } from '../utils/mockAI'
import { appKeys, getItem } from './storageService'

// 后续接入真实 AI API 时，只需要替换本文件内部实现：
// parseRequirement -> 调用解析接口
// generateNextAction / generateDeliverableAdvice -> 调用建议生成接口
export function parseRequirement(inputText) {
  return mockParseRequirement(inputText)
}

export function generateNextAction(projectId) {
  const tasks = getItem(appKeys.timelineTasks, []).filter((task) => task.projectId === projectId)
  const firstHigh = tasks.find((task) => task.priority === '高' && task.status !== '已完成') || tasks[0]
  if (firstHigh) {
    return {
      title: `推荐下一步：${firstHigh.title}`,
      detail: firstHigh.reason,
      taskId: firstHigh.id,
    }
  }
  return buildNextAction()
}

export function generateDeliverableAdvice(deliverableId) {
  const deliverables = getItem(appKeys.deliverables, [])
  const deliverable = deliverables.find((item) => item.id === deliverableId)
  return deliverable?.suggestion || '先确认交付要求，再补齐资料、状态和下一步行动。'
}
