import { checkReport, parseResult } from '../data/mockData'

export const parseSteps = [
  '正在读取任务要求',
  '正在识别交付物',
  '正在生成项目结构',
  '正在检查风险项',
  '解析完成',
]

export const checkSteps = [
  '读取交付清单',
  '比对作业要求',
  '检查缺失项',
  '生成修改建议',
]

export function runMockParse() {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(parseResult), 2200)
  })
}

export function runMockCheck() {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(checkReport), 1800)
  })
}

export function buildNextAction() {
  return {
    title: '推荐下一步：先完成交付清单页面',
    detail: '交付清单是项目舱、时间轴和检查报告的连接点。先把每个交付物的状态、缺失项、关联资料和下一步按钮做完整，后续描述文档也更容易生成。',
    taskId: 't2',
  }
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function includesAny(text, words) {
  return words.some((word) => text.includes(word))
}

function detectDeadline(text) {
  const dateMatch = text.match(/(?:截止(?:时间|日期)?[：:]?\s*)?((?:第[一二三四五六七八九十]+周\s*)?\d{1,2}\s*月\s*\d{1,2}\s*日(?:\s*\d{1,2}[:：]\d{2})?)/)
  return dateMatch?.[1]?.replace(/\s+/g, ' ') || '待确认截止时间'
}

function buildDeliverable({ id, projectId, name, requirement, missing, suggestion, nextStep, accent, status = '未开始', progress = 0 }) {
  return {
    id,
    projectId,
    name,
    status,
    progress,
    priority: status === '需修改' ? 'P0' : status === '未开始' ? 'P1' : 'P2',
    estimatedMinutes: status === '需修改' ? 60 : 40,
    deadline: '',
    requirement,
    missing,
    files: [],
    suggestion,
    nextStep,
    accent,
  }
}

function buildTask({ id, projectId, deliverableId, time, title, deliverable, priority, duration, reason, status = '未开始' }) {
  return { id, projectId, deliverableId, time, title, deliverable, priority, duration, reason, status }
}

function createStages(hasPrototype) {
  return [
    { id: 'parse', name: '要求解析', status: 'done', note: '已从输入中生成项目结构' },
    { id: 'collect', name: '资料整理', status: 'active', note: '等待上传和关联资料' },
    { id: 'prototype', name: '原型设计', status: hasPrototype ? 'todo' : 'active', note: hasPrototype ? '待覆盖关键流程' : '按项目类型补充方案' },
    { id: 'writing', name: '文档撰写', status: 'todo', note: '待补交付说明' },
    { id: 'check', name: '提交检查', status: 'todo', note: '运行检查后生成报告' },
    { id: 'submit', name: '最终提交', status: 'todo', note: '待打包确认' },
  ]
}

export function mockParseRequirement(inputText = '') {
  const text = inputText.trim()
  const projectId = makeId('project')
  const hasPrd = includesAny(text, ['产品需求文档', 'PRD', '需求文档'])
  const hasPrototype = includesAny(text, ['中保真原型', '原型', '界面设计'])
  const hasDescription = includesAny(text, ['描述文档', '说明文档', '改动说明'])
  const hasSketchCompare = includesAny(text, ['原始草图', '修改后原型对比', '草图对比'])
  const hasUsability = includesAny(text, ['可用性', '测试记录', '用户测试'])
  const hasResearch = includesAny(text, ['用户研究', '问卷', '访谈', '调研'])
  const deadline = detectDeadline(text)
  const projectName = includesAny(text, ['用户界面', 'UI', '界面设计']) ? '用户界面设计课程项目' : 'AI 交付项目'
  const deliverables = []

  if (hasPrd) {
    deliverables.push(
      buildDeliverable({
        id: 'prd',
        projectId,
        name: '产品需求文档',
        status: '进行中',
        progress: 34,
        requirement: '说明产品定位、目标用户、核心功能、竞品分析、页面结构和关键使用流程。',
        missing: ['竞品分析结论待补充', '功能说明缺少验收标准'],
        suggestion: '先补全功能优先级和竞品对比，再把核心流程写成可检查条目。',
        nextStep: '补全 PRD 功能说明表',
        accent: 'sky',
      })
    )
  }

  if (hasPrototype) {
    deliverables.push(
      buildDeliverable({
        id: 'prototype',
        projectId,
        name: '中保真原型设计',
        status: '需修改',
        progress: 28,
        requirement: '覆盖任务解析、项目舱、交付清单、时间轴、资料库和检查报告的关键体验流程。',
        missing: ['关键流程覆盖不足', '页面之间状态联动需要更清晰'],
        suggestion: '优先把工作台到检查报告的路径做成可演示闭环。',
        nextStep: '重构主流程页面架构',
        accent: 'coral',
      })
    )
  }

  if (hasDescription) {
    deliverables.push(
      buildDeliverable({
        id: 'description',
        projectId,
        name: '描述文档',
        requirement: '说明原始草图与修改后原型之间三处最大更改，并解释可用性提升。',
        missing: ['三处最大修改尚未记录', '可用性提升说明缺少证据'],
        suggestion: '按“问题-修改-提升-证据”整理文档提纲。',
        nextStep: '撰写三处最大修改说明',
        accent: 'lilac',
      })
    )
  }

  if (hasSketchCompare) {
    deliverables.push(
      buildDeliverable({
        id: 'sketch-compare',
        projectId,
        name: '原始草图与修改后原型对比',
        status: '未开始',
        progress: 0,
        requirement: '提交原始草图、修改后原型对比，并标注主要变化位置。',
        missing: ['缺少原始草图截图', '缺少修改后原型对比说明'],
        suggestion: '把每处变化对应到一个可用性问题，作为描述文档的证据材料。',
        nextStep: '整理草图与改版原型对比',
        accent: 'sun',
      })
    )
  }

  if (hasResearch) {
    deliverables.push(
      buildDeliverable({
        id: 'research',
        projectId,
        name: '用户研究报告',
        status: '进行中',
        progress: 25,
        requirement: '整理问卷或访谈结论，提炼用户痛点和设计机会点。',
        missing: ['研究结论尚未关联到具体交付物'],
        suggestion: '把问卷结论映射到 PRD 功能和原型页面。',
        nextStep: '整理研究证据',
        accent: 'sea',
      })
    )
  }

  if (hasUsability) {
    deliverables.push(
      buildDeliverable({
        id: 'usability',
        projectId,
        name: '可用性测试记录',
        requirement: '记录测试任务、用户反馈、发现的问题和改进后的结果。',
        missing: ['缺少测试任务脚本', '改进前后对比待补充'],
        suggestion: '补 3 个测试任务，并把问题映射到改版截图。',
        nextStep: '补写测试记录',
        accent: 'sun',
      })
    )
  }

  if (!deliverables.length) {
    deliverables.push(
      buildDeliverable({
        id: 'general-plan',
        projectId,
        name: '项目交付说明',
        status: '进行中',
        progress: 20,
        requirement: '整理任务目标、交付范围、完成标准和提交材料。',
        missing: ['交付物边界需要进一步确认'],
        suggestion: '先把任务要求拆成文档、作品、证据和提交检查四类。',
        nextStep: '补全交付范围',
        accent: 'sea',
      })
    )
  }

  const timelineTasks = deliverables.slice(0, 4).map((item, index) =>
    buildTask({
      id: `t${index + 1}`,
      projectId,
      deliverableId: item.id,
      time: ['20:00 - 20:40', '20:40 - 21:20', '21:20 - 22:00', '22:00 - 22:30'][index] || '明日继续',
      title: item.nextStep,
      deliverable: item.name,
      priority: item.status === '需修改' ? '高' : index === 0 ? '高' : '中',
      duration: index === 3 ? '30 分钟' : '40 分钟',
      reason: item.suggestion,
    })
  )

  const risks = deliverables
    .filter((item) => item.status === '需修改' || item.status === '未开始')
    .slice(0, 3)
    .map((item) => `${item.name}：${item.missing[0]}`)

  const project = {
    id: projectId,
    name: projectName,
    alias: 'Generated Plan',
    deadline,
    countdown: deadline === '待确认截止时间' ? '待确认' : '按截止时间推进',
    progress: Math.round(deliverables.reduce((sum, item) => sum + item.progress, 0) / deliverables.length),
    risk: risks.length >= 2 ? '偏高' : '中',
    riskTone: risks.length >= 2 ? 'coral' : 'sun',
    deliverablesDone: deliverables.filter((item) => item.status === '已完成').length,
    deliverablesTotal: deliverables.length,
    files: 0,
    nextAction: deliverables[0]?.nextStep || '整理项目要求',
    summary: text ? text.slice(0, 120) : '根据用户输入生成的交付物推进项目。',
    stages: createStages(hasPrototype),
  }

  return {
    project,
    deliverables,
    timelineTasks,
    projectName: project.name,
    deadline: project.deadline,
    risks,
    nextActions: deliverables.map((item) => item.nextStep),
    nextAction: project.nextAction,
  }
}

export function mockCheckProject(project, deliverables = [], files = [], timelineTasks = []) {
  const relevantFiles = files.filter((file) => !file.projectId || file.projectId === project.id || file.project === project.name)
  if (!deliverables.length) {
    const hasFiles = relevantFiles.length > 0
    const missing = ['尚未创建交付清单。']
    if (hasFiles) missing.push('当前项目已有资料，可先从资料中提炼交付清单。')
    return {
      score: hasFiles ? 28 : 12,
      completeness: [
        { label: '交付物完成', value: 0 },
        { label: '平均进度', value: 0 },
        { label: '资料关联', value: hasFiles ? 25 : 0 },
        { label: '风险控制', value: 20 },
      ],
      missing,
      missingItems: missing,
      risks: [{ level: '高', title: '缺少交付清单', detail: '无法判断提交范围、资料证据和执行优先级。' }],
      suggestions: hasFiles ? ['从当前资料中 AI 提炼交付清单', '补充每个交付物的完成标准'] : ['先上传任务要求、文档或截图', '创建交付清单'],
      nextActions: hasFiles ? ['AI 提炼交付清单'] : ['上传项目资料'],
    }
  }
  const notStarted = deliverables.filter((item) => item.status === '未开始')
  const lowProgress = deliverables.filter((item) => item.status !== '已完成' && Number(item.progress || 0) < 50)
  const needsChange = deliverables.filter((item) => item.status === '需修改')
  const noFiles = deliverables.filter((item) => {
    const linkedByName = relevantFiles.some((file) => file.linkedDeliverables?.includes(item.name))
    const linkedById = relevantFiles.some((file) => file.relatedDeliverableIds?.includes(item.id))
    const linkedByDeliverable = relevantFiles.some((file) => item.relatedFileIds?.includes(file.id))
    return !item.files?.length && !linkedByName && !linkedById && !linkedByDeliverable
  })
  const doneCount = deliverables.filter((item) => item.status === '已完成').length
  const avgProgress = deliverables.length ? Math.round(deliverables.reduce((sum, item) => sum + item.progress, 0) / deliverables.length) : 0
  const score = Math.max(18, Math.min(96, avgProgress + doneCount * 4 - notStarted.length * 8 - needsChange.length * 6 - noFiles.length * 5))

  const missing = [...notStarted.map((item) => `${item.name} 还未开始，需要先明确完成标准。`)]

  noFiles.forEach((item) => {
    const title = item.name || item.title || ''
    if (title.includes('产品需求文档')) {
      missing.push('产品需求文档缺少资料：需要上传需求文档或分析材料。')
      return
    }
    if (title.includes('中保真原型')) {
      missing.push('中保真原型缺少资料：需要原型链接或截图支撑。')
      return
    }
    if (title.includes('描述文档')) {
      missing.push('描述文档缺少资料：需要修改说明或可用性提升证据。')
      return
    }
    missing.push(`${title} 缺少支撑资料。`)
  })

  if (deliverables.some((item) => item.id === 'description' && item.status !== '已完成')) {
    missing.push('描述文档未完成，需要补充三处最大修改和可用性提升说明。')
  }

  const risks = needsChange.map((item) => ({
    level: '高',
    title: `${item.name} 需要修改`,
    detail: item.missing?.[0] || '当前状态为需修改，建议优先处理。',
  }))

  if (notStarted.length) {
    risks.push({
      level: '中',
      title: '存在未开始交付物',
      detail: `${notStarted.length} 个交付物仍未开始，可能影响最终提交完整度。`,
    })
  }

  lowProgress.slice(0, 3).forEach((item) => {
    risks.push({
      level: item.status === '未开始' ? '高' : '中',
      title: `${item.name || item.title} 进度低于 50%`,
      detail: `当前进度为 ${item.progress || 0}%，建议先补齐资料和下一步行动。`,
    })
  })

  const suggestions = [
    ...(needsChange[0] ? [`优先处理「${needsChange[0].name}」：${needsChange[0].nextStep}`] : []),
    ...(noFiles[0] ? [`为「${noFiles[0].name}」上传或关联至少一份证据资料`] : []),
    ...(!timelineTasks.length ? ['生成今日执行安排，确保高优先级任务进入时间表'] : []),
    '提交前再次运行检查，确认缺失项和风险项都已关闭',
  ]

  return {
    score,
    completeness: [
      { label: '交付物完成', value: deliverables.length ? Math.round((doneCount / deliverables.length) * 100) : 0 },
      { label: '平均进度', value: avgProgress },
      { label: '资料关联', value: deliverables.length ? Math.max(0, Math.round(((deliverables.length - noFiles.length) / deliverables.length) * 100)) : 0 },
      { label: '风险控制', value: Math.max(0, 100 - risks.length * 18) },
    ],
    missing,
    missingItems: missing,
    risks,
    suggestions,
    nextActions: suggestions,
  }
}

export function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}
