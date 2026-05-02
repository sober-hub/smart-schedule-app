export const timeline = [
  { time: '07:20', title: '晨间拉伸与早餐', type: '健康', color: 'bg-leaf', span: '30 分钟', status: 'done' },
  { time: '08:10', title: '高数课', type: '课程', color: 'bg-sky', span: '90 分钟', status: 'done' },
  { time: '10:10', title: '英语六级阅读训练', type: '学习', color: 'bg-sea', span: '50 分钟', status: 'active' },
  { time: '12:00', title: '午餐与短休', type: '生活', color: 'bg-sun', span: '60 分钟', status: 'upcoming' },
  { time: '15:30', title: '力量训练：下肢', type: '健身', color: 'bg-coral', span: '70 分钟', status: 'upcoming' },
  { time: '20:10', title: '专业课作业收尾', type: '学习', color: 'bg-lilac', span: '45 分钟', status: 'upcoming' },
]
export const smartSchedule = [
  { time: '08:10 - 09:40', title: '高数课', reason: '固定课程优先锁定，避免后续任务挤占课堂时间。', tag: '课程' },
  { time: '10:10 - 11:00', title: '英语六级阅读训练', reason: '你上午注意力更稳定，高优先级学习任务安排在这一段。', tag: '高优先级' },
  { time: '14:10 - 14:50', title: '复习运动营养笔记', reason: '午休后安排轻量复习，让状态逐步回到学习节奏。', tag: '复习' },
  { time: '15:30 - 16:40', title: '力量训练：下肢', reason: '训练放在下午精力回升期，并预留了补水和拉伸缓冲。', tag: '训练' },
  { time: '20:10 - 20:55', title: '专业课作业收尾', reason: '晚间适合完成边界明确的任务，降低睡前压力。', tag: '作业' },
]
export const reviewStats = [
  { label: '学习时长', value: '3.8h', progress: 76, color: 'bg-sky' },
  { label: '训练时长', value: '1.2h', progress: 88, color: 'bg-coral' },
  { label: '完成率', value: '82%', progress: 82, color: 'bg-sea' },
  { label: '拖延时间', value: '26m', progress: 34, color: 'bg-sun' },
]
export const setupCourses = ['周一 08:10 高数', '周三 14:00 毛概', '周五 10:00 专业英语']
export const defaultTasks = [
  { name: '英语六级阅读训练', type: '学习任务', duration: '50 分钟', priority: '高' },
  { name: '力量训练：下肢', type: '健身任务', duration: '70 分钟', priority: '中' },
  { name: '整理宿舍与洗衣', type: '生活任务', duration: '35 分钟', priority: '低' },
]