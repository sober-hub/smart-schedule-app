export const quotes = [
  '把时间放在真正重要的事上。',
  '今天的节奏，决定明天的状态。',
  '学习、训练和休息，都值得被认真安排。',
  '自律不是压迫自己，而是更好地照顾自己。',
]

export const userProfile = {
  nickname: '小苏',
  identity: '两者都是',
  height: 175,
  weight: 70,
  targetWeight: 66,
  healthStatus: '正在减脂',
  sleepPreference: '早起型',
  focusPreference: '上午',
  workoutPreference: '下午',
  availableTimeRange: '07:30 - 22:30',
  avatar: '苏',
  rhythmType: '早起型',
  availableTime: '07:30 - 22:30',
}

export const courses = [
  { id: 1, name: '高等数学', weekday: '周一', startTime: '08:10', endTime: '09:40', start: '08:10', end: '09:40', location: '三教 204', importance: '高', fixed: true },
  { id: 2, name: '专业英语', weekday: '周一', startTime: '10:10', endTime: '11:40', start: '10:10', end: '11:40', location: '外语楼 302', importance: '中', fixed: true },
  { id: 3, name: '运动营养学', weekday: '周二', startTime: '14:00', endTime: '15:30', start: '14:00', end: '15:30', location: '体育馆 B101', importance: '中', fixed: true },
  { id: 4, name: '数据结构', weekday: '周三', startTime: '08:10', endTime: '09:40', start: '08:10', end: '09:40', location: '实验楼 501', importance: '高', fixed: true },
  { id: 5, name: '毛概', weekday: '周四', startTime: '14:00', endTime: '15:30', start: '14:00', end: '15:30', location: '一教 116', importance: '中', fixed: true },
  { id: 6, name: '项目实践', weekday: '周五', startTime: '10:10', endTime: '12:00', start: '10:10', end: '12:00', location: '创新中心', importance: '高', fixed: true },
]

export const goals = [
  { id: 1, title: '期末复习稳住绩点', name: '期末复习稳住绩点', type: '期末复习', deadline: '2026-06-18', due: '2026-06-18', weeklyHours: 12, priority: '高', progress: 64, description: '优先保证上午高专注学习块。', note: '优先保证上午高专注学习块。' },
  { id: 2, title: '减脂到 66kg', name: '减脂到 66kg', type: '减肥', deadline: '2026-07-20', due: '2026-07-20', weeklyHours: 5, priority: '高', progress: 42, description: '每周至少 3 次力量训练 + 2 次有氧。', note: '每周至少 3 次力量训练 + 2 次有氧。' },
  { id: 3, title: '提升专注力', name: '提升专注力', type: '提升专注力', deadline: '2026-06-30', due: '2026-06-30', weeklyHours: 6, priority: '中', progress: 58, description: '每天至少两个 25 分钟深度专注块。', note: '每天至少两个 25 分钟深度专注块。' },
  { id: 4, title: '早睡早起 30 天', name: '早睡早起 30 天', type: '早睡早起', deadline: '2026-06-12', due: '2026-06-12', weeklyHours: 3, priority: '中', progress: 50, description: '22:30 后不安排高强度学习和训练。', note: '22:30 后不安排高强度学习和训练。' },
]

export const tasks = [
  { id: 1, title: '英语六级阅读训练', name: '英语六级阅读训练', type: '学习', estimatedMinutes: 50, duration: 50, deadline: '今天 21:30', due: '今天 21:30', importance: '高', urgency: '中', splittable: true, preferredTime: '上午', recommended: '上午', status: '进行中', flexibleLevel: '灵活', reasonTag: '高专注学习', priority: '高', today: true },
  { id: 2, title: '数据结构作业收尾', name: '数据结构作业收尾', type: '学习', estimatedMinutes: 70, duration: 70, deadline: '明天 12:00', due: '明天 12:00', importance: '高', urgency: '高', splittable: true, preferredTime: '晚上', recommended: '晚上', status: '未开始', flexibleLevel: '半固定', reasonTag: '截止临近', priority: '高', today: true },
  { id: 3, title: '下肢力量训练', name: '下肢力量训练', type: '健身', estimatedMinutes: 70, duration: 70, deadline: '今天 18:00', due: '今天 18:00', importance: '中', urgency: '中', splittable: false, preferredTime: '下午', recommended: '下午', status: '未开始', flexibleLevel: '半固定', reasonTag: '减脂目标', priority: '中', today: true },
  { id: 4, title: '背 20 个单词', name: '背 20 个单词', type: '学习', estimatedMinutes: 15, duration: 15, deadline: '今天', due: '今天', importance: '中', urgency: '低', splittable: true, preferredTime: '碎片', recommended: '碎片', status: '未开始', flexibleLevel: '碎片', reasonTag: '碎片记忆', priority: '中', today: true },
  { id: 5, title: '拉伸放松', name: '拉伸放松', type: '健身', estimatedMinutes: 10, duration: 10, deadline: '今天', due: '今天', importance: '中', urgency: '低', splittable: false, preferredTime: '碎片', recommended: '碎片', status: '未开始', flexibleLevel: '碎片', reasonTag: '恢复', priority: '中', today: true },
  { id: 6, title: '整理宿舍与洗衣', name: '整理宿舍与洗衣', type: '生活', estimatedMinutes: 35, duration: 35, deadline: '本周', due: '本周', importance: '低', urgency: '低', splittable: false, preferredTime: '低能量时段', recommended: '低能量时段', status: '未开始', flexibleLevel: '灵活', reasonTag: '低优先级', priority: '低', today: false },
]

export const scheduleBlocks = [
  { id: 1, startTime: '07:20', endTime: '07:50', start: '07:20', end: '07:50', time: '07:20 - 07:50', title: '晨间拉伸与早餐', type: '生活', fixed: true, movable: false, priority: '中', source: '生活', explainReason: '早餐和轻拉伸作为固定恢复时间，帮助稳定上午状态。', reason: '早餐和轻拉伸作为固定恢复时间，帮助稳定上午状态。', status: '已完成' },
  { id: 2, startTime: '08:10', endTime: '09:40', start: '08:10', end: '09:40', time: '08:10 - 09:40', title: '高等数学', type: '课程', fixed: true, movable: false, priority: '高', source: '课程', explainReason: '该课程为固定时间，已锁定。', reason: '该课程为固定时间，已锁定。', status: '已完成' },
  { id: 3, startTime: '10:10', endTime: '11:00', start: '10:10', end: '11:00', time: '10:10 - 11:00', title: '英语六级阅读训练', type: '学习', fixed: false, movable: true, priority: '高', source: '任务', explainReason: '你上午专注偏好较强，适合安排高难度学习任务。', reason: '你上午专注偏好较强，适合安排高难度学习任务。', status: '进行中' },
  { id: 4, startTime: '11:40', endTime: '12:00', start: '11:40', end: '12:00', time: '11:40 - 12:00', title: '碎片整理：背 20 个单词', type: '学习', fixed: false, movable: true, priority: '中', source: '任务', explainReason: '该任务可拆分，适合放入碎片时间。', reason: '该任务可拆分，适合放入碎片时间。', status: '未开始' },
  { id: 5, startTime: '12:00', endTime: '13:00', start: '12:00', end: '13:00', time: '12:00 - 13:00', title: '午餐与短休', type: '生活', fixed: true, movable: false, priority: '中', source: '休息', explainReason: '休息时间不能被完全压缩，系统保留午间恢复。', reason: '休息时间不能被完全压缩，系统保留午间恢复。', status: '未开始' },
  { id: 6, startTime: '14:10', endTime: '14:50', start: '14:10', end: '14:50', time: '14:10 - 14:50', title: '复习运动营养笔记', type: '学习', fixed: false, movable: true, priority: '中', source: '任务', explainReason: '午休后安排轻量复习，让状态逐步回到学习节奏。', reason: '午休后安排轻量复习，让状态逐步回到学习节奏。', status: '未开始' },
  { id: 7, startTime: '16:30', endTime: '17:40', start: '16:30', end: '17:40', time: '16:30 - 17:40', title: '下肢力量 + 20 分钟坡度走', type: '健身', fixed: false, movable: true, priority: '中', source: '健身', explainReason: '你设置了减肥目标，因此保留了有氧或中等强度训练。', reason: '你设置了减肥目标，因此保留了有氧或中等强度训练。', status: '未开始' },
  { id: 8, startTime: '20:10', endTime: '21:20', start: '20:10', end: '21:20', time: '20:10 - 21:20', title: '数据结构作业收尾', type: '学习', fixed: false, movable: true, priority: '高', source: '任务', explainReason: '该任务截止时间较近，且重要程度较高，因此优先安排。', reason: '该任务截止时间较近，且重要程度较高，因此优先安排。', status: '未开始' },
  { id: 9, startTime: '22:30', endTime: '07:00', start: '22:30', end: '07:00', time: '22:30 - 07:00', title: '睡眠恢复', type: '睡眠', fixed: true, movable: false, priority: '高', source: '休息', explainReason: '你设置了早睡早起目标，系统保护睡眠与恢复时间。', reason: '你设置了早睡早起目标，系统保护睡眠与恢复时间。', status: '锁定' },
]

export const fitnessPlan = {
  weeklyGoal: '减脂期：3 次力量 + 2 次有氧',
  bodyHint: '当前处于减脂阶段，建议保持稳定运动频率。',
  today: { title: '下肢力量 + 20 分钟坡度走', time: '16:30 - 17:40', intensity: '中等', status: '未开始' },
  week: [
    { day: '周一', title: '下肢力量', done: false },
    { day: '周二', title: '有氧恢复', done: true },
    { day: '周三', title: '上肢力量', done: false },
    { day: '周五', title: '核心训练', done: false },
    { day: '周日', title: '长距离快走', done: false },
  ],
  records: ['周二完成 35 分钟有氧', '上周完成 4 次训练', '平均睡眠 7.2 小时'],
}

export const achievementRecords = [
  { id: 1, title: '完成一次项目答辩', type: '项目', start: '2026-03-01', end: '2026-04-12', hours: '46h', summary: '完成需求拆解、原型展示和答辩讲稿。', tag: '作品集+' },
  { id: 2, title: '完成 6 周减脂周期', type: '健身', start: '2026-02-15', end: '2026-03-30', hours: '28h', summary: '体重下降 2.8kg，力量训练保持稳定。', tag: '自律+' },
  { id: 3, title: '期中复习计划', type: '学习', start: '2026-04-01', end: '2026-04-20', hours: '32h', summary: '完成 4 门课程的重点整理和错题复盘。', tag: '学习力+' },
]

export const reviewStats = {
  completionRate: 82,
  studyMinutes: 228,
  workoutMinutes: 72,
  restMinutes: 115,
  delayMinutes: 26,
  skippedCount: 1,
  focusBestTime: '上午',
  rhythmScore: 84,
  suggestions: ['今天学习和训练安排较均衡。', '晚间任务略多，建议保留更多休息时间。'],
}

export const reviewCards = [
  { label: '今日完成率', value: '82%', progress: 82, color: 'bg-sea' },
  { label: '本周学习时长', value: '18.5h', progress: 74, color: 'bg-sky' },
  { label: '本周训练时长', value: '4.2h', progress: 68, color: 'bg-leaf' },
  { label: '延期时间', value: '26m', progress: 28, color: 'bg-sun' },
]

export const trend = [58, 64, 71, 66, 82, 76, 88]

export const defaultTasks = tasks
export const timeline = scheduleBlocks.map((block) => ({
  time: block.startTime,
  title: block.title,
  type: block.type,
  color: block.type === '学习' ? 'bg-sky' : block.type === '健身' ? 'bg-leaf' : block.type === '课程' ? 'bg-sea' : 'bg-sun',
  span: block.time,
  status: block.status === '已完成' ? 'done' : block.status === '进行中' ? 'active' : 'upcoming',
}))
export const smartSchedule = scheduleBlocks.map((block) => ({
  time: block.time,
  title: block.title,
  reason: block.explainReason,
  tag: block.fixed ? '固定' : '灵活',
}))
export const setupCourses = courses.map((course) => `${course.weekday} ${course.startTime} ${course.name}`)