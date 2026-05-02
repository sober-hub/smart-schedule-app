const goalTypeOf = (goal) => goal.type || goal.title || goal.name || ''
const taskTitleOf = (task) => task.title || task.name || task.titleText || ''
const taskMinutesOf = (task) => Number(task.estimatedMinutes || task.duration || 0)

function toMinutes(time) {
  const [hour, minute] = String(time).split(':').map(Number)
  return hour * 60 + minute
}

function toClock(minutes) {
  const normalized = ((minutes % 1440) + 1440) % 1440
  const hour = String(Math.floor(normalized / 60)).padStart(2, '0')
  const minute = String(normalized % 60).padStart(2, '0')
  return `${hour}:${minute}`
}

export function generateExplainReason(item, userProfile, goals = [], courses = []) {
  const type = item.type || item.source
  const title = taskTitleOf(item)
  const hasWeightLoss = goals.some((goal) => goalTypeOf(goal).includes('减肥'))
  const hasMuscleGain = goals.some((goal) => goalTypeOf(goal).includes('增肌'))
  const hasExamGoal = goals.some((goal) => ['期末复习', '考研考证', '学科竞赛'].some((typeName) => goalTypeOf(goal).includes(typeName)))
  const hasSleepGoal = goals.some((goal) => goalTypeOf(goal).includes('早睡早起'))
  const relatedCourse = courses.find((course) => course.name === title || course.title === title)

  if (item.fixed || relatedCourse || item.source === '课程') return '该课程为固定时间，已锁定。'
  if (type === '学习' && (item.importance === '高' || item.priority === '高') && (item.urgency === '高' || String(item.deadline || item.due || '').includes('今天'))) return '该任务截止时间较近，且重要程度较高，因此优先安排。'
  if (type === '学习' && userProfile.focusPreference === '上午') return '你上午专注偏好较强，适合安排高难度学习任务。'
  if (type === '学习' && hasExamGoal) return '你有复习或竞赛目标，因此系统优先保留高专注学习时间。'
  if (type === '健身' && hasWeightLoss) return '你设置了减肥目标，因此保留了有氧或中等强度训练。'
  if (type === '健身' && hasMuscleGain) return '你设置了增肌目标，因此优先安排力量训练并保留恢复时间。'
  if (type === '健身' && userProfile.healthStatus === '易疲劳') return '当前健康状态为易疲劳，建议选择低到中等强度训练。'
  if (type === '休息' || type === '睡眠') return hasSleepGoal ? '你设置了早睡早起目标，系统保护睡眠与恢复时间。' : '休息时间不能被完全压缩，系统保留恢复间隔。'
  if (item.splittable || item.flexibleLevel === '碎片') return '该任务可拆分，适合放入碎片时间。'
  return '系统根据优先级、可用时间和今日节奏将该任务插入空闲时间。'
}

export function getGoalImpactMessage(goals = [], userProfile = {}) {
  const types = goals.map(goalTypeOf)
  const impacts = []
  if (types.some((type) => type.includes('减肥'))) impacts.push('保留有氧与中等强度训练时间')
  if (types.some((type) => type.includes('增肌'))) impacts.push('优先安排力量训练并保留恢复时间')
  if (types.some((type) => ['期末复习', '考研考证', '学科竞赛'].some((name) => type.includes(name)))) impacts.push(`将高优先级学习任务放在${userProfile.focusPreference || '上午'}专注时段`)
  if (types.some((type) => type.includes('早睡早起'))) impacts.push('避免把高强度任务安排到 22:30 之后')
  const visibleGoals = types.filter(Boolean).slice(0, 3).join('」和「')
  return impacts.length ? `已根据你的目标「${visibleGoals}」优化今日计划：${impacts.join('，')}。` : '已根据当前课程、任务优先级和可用时间生成今日计划。'
}

export function getHealthStatusAdvice(userProfile = {}) {
  const status = userProfile.healthStatus
  if (status === '易疲劳') return '当前状态易疲劳，建议减少高强度训练，增加恢复、拉伸和短休息。'
  if (status === '正在减脂') return '当前处于减脂阶段，建议保持稳定运动频率，选择力量 + 有氧组合。'
  if (status === '正在增肌') return '当前处于增肌阶段，训练后建议保留恢复与饮食时间。'
  if (status === '需要恢复') return '当前建议优先恢复，不建议安排高强度训练，可选择拉伸、散步或休息。'
  return '当前身体状态正常，可以保持学习、训练和休息的均衡节奏。'
}

export function calculateRhythmScore({ completionRate = 0, delayMinutes = 0, skippedCount = 0, studyMinutes = 0, workoutMinutes = 0, restMinutes = 0, goals = [], scheduleBlocks = [] }) {
  let score = 52 + completionRate * 0.35
  score -= Math.min(18, delayMinutes * 0.12)
  score -= skippedCount * 6
  if (studyMinutes > 0 && workoutMinutes > 0 && restMinutes >= 60) score += 8
  if (goals.length > 0) score += 4
  const totalTaskMinutes = scheduleBlocks.reduce((sum, block) => {
    if (block.source === '任务' || block.source === '健身') return sum + Math.max(0, toMinutes(block.endTime || block.end) - toMinutes(block.startTime || block.start))
    return sum
  }, 0)
  if (totalTaskMinutes > 420) score -= 8
  const lateBlocks = scheduleBlocks.filter((block) => toMinutes(block.startTime || block.start) >= 21 * 60 && !block.fixed)
  score -= lateBlocks.length * 3
  const value = Math.max(0, Math.min(100, Math.round(score)))
  const label = value >= 90 ? '状态优秀' : value >= 78 ? '节奏良好' : value >= 64 ? '偏紧张' : '需要调整'
  const explanation = lateBlocks.length ? '今日学习和训练安排较均衡，但晚间任务略多，建议保留更多休息时间。' : '今日学习、训练和休息比例较均衡，适合按当前节奏推进。'
  return { value, label, explanation }
}

export function getMicroTaskRecommendations(scheduleBlocks = [], tasks = []) {
  const sorted = [...scheduleBlocks].filter((block) => block.startTime || block.start).sort((a, b) => toMinutes(a.startTime || a.start) - toMinutes(b.startTime || b.start))
  const gaps = []
  for (let index = 0; index < sorted.length - 1; index += 1) {
    const currentEnd = toMinutes(sorted[index].endTime || sorted[index].end)
    const nextStart = toMinutes(sorted[index + 1].startTime || sorted[index + 1].start)
    const gap = nextStart - currentEnd
    if (gap >= 5 && gap <= 30) gaps.push({ start: currentEnd, end: nextStart, minutes: gap })
  }
  const microTasks = tasks.filter((task) => task.flexibleLevel === '碎片' || taskMinutesOf(task) <= 30)
  return gaps.slice(0, 3).map((gap, index) => {
    const task = microTasks[index % Math.max(1, microTasks.length)] || tasks[index % Math.max(1, tasks.length)]
    return { id: `${gap.start}-${gap.end}`, time: `${toClock(gap.start)} - ${toClock(gap.end)}`, minutes: gap.minutes, taskTitle: task ? taskTitleOf(task) : '拉伸放松', reason: task?.flexibleLevel === '碎片' ? '该任务属于碎片任务，适合短空闲时间完成。' : '该任务预计时长较短，适合插入空隙。' }
  })
}

export function generateReviewSuggestions(reviewStats, goals = [], userProfile = {}) {
  const suggestions = []
  const hasFitnessGoal = goals.some((goal) => ['减肥', '增肌'].some((type) => goalTypeOf(goal).includes(type)))
  if (reviewStats.completionRate < 60) suggestions.push('今日任务完成率偏低，建议明天减少任务数量，并优先保留高优先级任务。')
  if (reviewStats.delayMinutes > 60) suggestions.push('今天延期时间较多，说明计划可能偏满，建议增加缓冲时间。')
  if (reviewStats.workoutMinutes === 0 && hasFitnessGoal) suggestions.push('你的目标包含健身相关内容，但今天没有训练记录，建议明天安排一次低强度训练。')
  if (reviewStats.studyMinutes > 240 && reviewStats.restMinutes < 60) suggestions.push('学习时间较长，但休息不足，建议增加短休息和睡眠保护。')
  if (reviewStats.skippedCount >= 2) suggestions.push('跳过任务较多，可以将大任务拆成更小的步骤。')
  if (userProfile.healthStatus === '易疲劳' || userProfile.healthStatus === '需要恢复') suggestions.push('当前身体状态需要更多恢复，明天请降低训练强度并保留拉伸时间。')
  if (suggestions.length === 0) suggestions.push('今天整体节奏不错，明天继续保护高专注时段和训练恢复时间。')
  return suggestions
}