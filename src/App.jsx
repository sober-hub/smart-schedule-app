import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlarmClock,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  Clock3,
  Dumbbell,
  HeartPulse,
  Home,
  LineChart,
  Menu,
  Moon,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  UserRound,
  Utensils,
  Zap,
} from 'lucide-react'
import {
  achievementRecords,
  courses as seedCourses,
  fitnessPlan,
  goals as seedGoals,
  quotes,
  reviewCards,
  reviewStats,
  scheduleBlocks,
  tasks as seedTasks,
  trend,
  userProfile as seedProfile,
} from './data'
import {
  calculateRhythmScore,
  generateExplainReason,
  generateReviewSuggestions,
  getGoalImpactMessage,
  getHealthStatusAdvice,
  getMicroTaskRecommendations,
} from './utils/scheduler'

const navItems = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'today', label: '今日计划', icon: CalendarDays },
  { id: 'schedule', label: '智能排程', icon: Sparkles },
  { id: 'tasks', label: '任务管理', icon: ClipboardList },
  { id: 'courses', label: '课程表', icon: BookOpen },
  { id: 'fitness', label: '健身计划', icon: Dumbbell },
  { id: 'focus', label: '专注执行', icon: Timer },
  { id: 'review', label: '数据复盘', icon: LineChart },
  { id: 'profile', label: '个人中心', icon: UserRound },
]

const pageMeta = {
  home: { title: '首页', desc: '欢迎回来，今天也按照自己的节奏向前一点。' },
  today: { title: '今日计划', desc: '固定事件先锁定，灵活任务填进合适的空隙。' },
  schedule: { title: '智能排程', desc: '参考课程、目标、优先级和身体状态生成今日安排。' },
  tasks: { title: '任务管理', desc: '收集学习、训练和生活事务，给排程算法足够清晰的输入。' },
  courses: { title: '课程表', desc: '课程是不可占用的固定时间块。' },
  fitness: { title: '健身计划', desc: '训练、恢复和饮食提醒需要和学习节奏一起安排。' },
  focus: { title: '专注执行', desc: '进入当前任务，保持轻量反馈和完成感。' },
  review: { title: '数据复盘', desc: '用数据温柔校准下一天，而不是责备自己。' },
  profile: { title: '个人中心', desc: '身体状况、课程、成就和长期目标会影响排程策略。' },
}

const filterTabs = ['全部', '学习', '健身', '生活', '高优先级', '今日任务']
const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const replanningSteps = ['正在读取课程表', '正在分析个人目标', '正在评估任务优先级', '正在生成今日安排', '已完成排程优化']

function useLocalState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const cached = localStorage.getItem(key)
      return cached ? JSON.parse(cached) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

export default function App() {
  const [page, setPage] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [tasks, setTasks] = useLocalState('pulseplan.tasks', seedTasks)
  const [courses, setCourses] = useLocalState('pulseplan.courses', seedCourses)
  const [goals, setGoals] = useLocalState('pulseplan.goals', seedGoals)
  const [profile, setProfile] = useLocalState('pulseplan.profile', seedProfile)
  const [completion, setCompletion] = useState(82)

  useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false)
  }, [])

    const explainedBlocks = useMemo(
    () => scheduleBlocks.map((block) => ({ ...block, explainReason: block.explainReason || generateExplainReason(block, profile, goals, courses) })),
    [profile, goals, courses],
  )
  const rhythm = useMemo(
    () => calculateRhythmScore({ ...reviewStats, goals, scheduleBlocks: explainedBlocks }),
    [goals, explainedBlocks],
  )
  const goalImpactMessage = useMemo(() => getGoalImpactMessage(goals, profile), [goals, profile])
  const healthAdvice = useMemo(() => getHealthStatusAdvice(profile), [profile])
  const microRecommendations = useMemo(() => getMicroTaskRecommendations(explainedBlocks, tasks), [explainedBlocks, tasks])
  const reviewSuggestions = useMemo(() => generateReviewSuggestions(reviewStats, goals, profile), [goals, profile])
  const currentTask = tasks.find((task) => task.status === '进行中') || tasks.find((task) => task.status === '未开始') || tasks[0]
  const nextTask = explainedBlocks.find((block) => block.status === '未开始') || explainedBlocks[4]

  return (
    <div className="min-h-screen w-full overflow-hidden bg-[#f4fbff] text-ink">
      <BackgroundArt />
      <div className="relative flex min-h-screen w-full">
        <AnimatePresence initial={false}>
          {sidebarOpen && <Sidebar page={page} setPage={setPage} onClose={() => setSidebarOpen(false)} />}
        </AnimatePresence>

        {!sidebarOpen && (
          <motion.button
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setSidebarOpen(true)}
            className="fixed left-4 top-4 z-40 grid h-12 w-12 place-items-center rounded-2xl bg-white text-sea shadow-soft ring-1 ring-sea/15 transition hover:-translate-y-0.5"
            aria-label="打开导航栏"
          >
            <Menu className="h-5 w-5" />
          </motion.button>
        )}

        <main className="flex h-screen min-w-0 flex-1 flex-col">
          <Header page={page} profile={profile} onMenu={() => setSidebarOpen(true)} />
          <div className="flex-1 overflow-y-auto px-4 pb-6 pt-3 sm:px-6 lg:px-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto w-full max-w-[1600px]"
              >
                {page === 'home' && <HomePage currentTask={currentTask} completion={completion} rhythm={rhythm} goalImpactMessage={goalImpactMessage} microRecommendations={microRecommendations} setPage={setPage} onComplete={() => setCompletion(90)} />}
                {page === 'today' && <TodayPage currentTask={currentTask} nextTask={nextTask} completion={completion} rhythm={rhythm} blocks={explainedBlocks} setPage={setPage} />}
                {page === 'schedule' && <SchedulePage goals={goals} profile={profile} blocks={explainedBlocks} goalImpactMessage={goalImpactMessage} healthAdvice={healthAdvice} setPage={setPage} />}
                {page === 'tasks' && <TaskPage tasks={tasks} setTasks={setTasks} />}
                {page === 'courses' && <CoursesPage courses={courses} setCourses={setCourses} />}
                {page === 'fitness' && <FitnessPage goals={goals} profile={profile} healthAdvice={healthAdvice} />}
                {page === 'focus' && <FocusPage currentTask={currentTask} tasks={tasks} setTasks={setTasks} completion={completion} setCompletion={setCompletion} />}
                {page === 'review' && <ReviewPage goals={goals} rhythm={rhythm} reviewSuggestions={reviewSuggestions} />}
                {page === 'profile' && <PersonalCenter profile={profile} setProfile={setProfile} courses={courses} setCourses={setCourses} goals={goals} setGoals={setGoals} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  )
}

function BackgroundArt() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(74,155,255,.18),transparent_34%),radial-gradient(circle_at_70%_20%,rgba(31,187,166,.15),transparent_28%),linear-gradient(135deg,#f8fdff,#eefaf7_45%,#f7fbff)]" />
      <div className="absolute left-12 top-24 h-64 w-64 rounded-full bg-sky/10 blur-3xl" />
      <div className="absolute bottom-10 right-20 h-80 w-80 rounded-full bg-sea/12 blur-3xl" />
    </div>
  )
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white shadow-glow ring-1 ring-sea/15">
        <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
          <path d="M6 35 H16 L21 25 L28 45 L35 18 L42 35 H50" fill="none" stroke="#1FBBA6" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path className="origin-center animate-heart" d="M49.5 25.5c-3-5.1-11-2.5-11 3.8 0 5.5 8.1 10.4 11 12.4 2.9-2 11-6.9 11-12.4 0-6.3-8-8.9-11-3.8Z" fill="#FF7A72" />
        </svg>
      </div>
      <div>
        <div className="text-lg font-black tracking-normal">PulsePlan</div>
        <div className="text-xs font-bold text-ink/45">智能时间安排表</div>
      </div>
    </div>
  )
}

function Sidebar({ page, setPage, onClose }) {
  return (
    <motion.aside
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 288, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-y-0 left-0 z-30 overflow-hidden border-r border-sky/10 bg-white/88 shadow-soft backdrop-blur-2xl md:relative"
    >
      <div className="flex h-full w-72 flex-col p-4">
        <div className="flex items-center justify-between">
          <Logo />
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-2xl bg-mist text-ink/55 transition hover:bg-sea/10 hover:text-sea" aria-label="收起导航栏">
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
        <nav className="mt-7 space-y-1.5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = page === id
            return (
              <button
                key={id}
                onClick={() => setPage(id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-black transition active:scale-[0.99] ${active ? 'bg-ink text-white shadow-soft' : 'text-ink/58 hover:bg-mist hover:text-ink'}`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-leaf' : 'text-sea'}`} />
                {label}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto rounded-[1.4rem] bg-gradient-to-br from-sea to-sky p-4 text-white shadow-glow">
          <Sparkles className="h-6 w-6" />
          <p className="mt-3 text-sm font-black">排程策略</p>
          <p className="mt-1 text-sm leading-6 text-white/78">固定课程先锁定，高专注任务放上午，训练和恢复都留足空间。</p>
        </div>
      </div>
    </motion.aside>
  )
}

function Header({ page, profile, onMenu }) {
  const today = useMemo(() => new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date()), [])
  const meta = pageMeta[page]
  return (
    <header className="relative z-10 flex min-h-[82px] items-center justify-between border-b border-sky/10 bg-white/72 px-4 backdrop-blur-2xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenu} className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-sea md:hidden" aria-label="打开导航栏">
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-black tracking-normal">{meta.title}</h1>
          <p className="mt-1 hidden truncate text-sm font-semibold text-ink/48 sm:block">{meta.desc}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden rounded-2xl bg-mist px-4 py-2 text-sm font-black text-ink/55 md:block">{today}</div>
        <div className="hidden items-center gap-2 rounded-2xl bg-sea/10 px-3 py-2 text-sm font-black text-sea sm:flex">
          <Activity className="h-4 w-4" /> 状态良好
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-sm font-black text-white shadow-soft">{profile.avatar}</div>
      </div>
    </header>
  )
}function HomePage({ currentTask, completion, rhythm, goalImpactMessage, microRecommendations, setPage, onComplete }) {
  const quote = useMemo(() => quotes[new Date().getDate() % quotes.length], [])
  return (
    <div className="grid min-h-[calc(100vh-118px)] gap-5 xl:grid-cols-[1fr_400px]">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-white via-sky/10 to-sea/12 p-6 shadow-soft sm:p-8 lg:p-10">
        <div className="absolute right-8 top-8 hidden h-56 w-56 rounded-full border border-sea/20 bg-white/50 lg:block" />
        <div className="absolute bottom-8 right-12 hidden h-40 w-40 rounded-[3rem] bg-sky/12 lg:block" />
        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-black text-sea shadow-sm ring-1 ring-sea/10">
            <HeartPulse className="h-4 w-4" /> 今日节奏已同步
          </div>
          <h2 className="text-5xl font-black leading-tight tracking-normal text-ink sm:text-6xl lg:text-7xl">{quote}</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/60">PulsePlan 会把课程、任务、训练、饮食和休息整合成一张可执行的日程，让自律更像照顾自己。</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <PrimaryButton onClick={() => setPage('today')} icon={ArrowRight}>查看今日计划</PrimaryButton>
            <SoftButton onClick={() => setPage('schedule')} icon={Sparkles}>智能排程</SoftButton>
          </div>
        </div>
        <HeroIllustration />
        <div className="relative mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="今日完成率" value={`${completion}%`} icon={CheckCircle2} color="text-sea" />
          <MetricCard label="学习时长" value="3.8h" icon={BookOpen} color="text-sky" />
          <MetricCard label="训练时长" value="1.2h" icon={Dumbbell} color="text-leaf" />
          <MetricCard label="剩余任务" value="4 项" icon={ClipboardList} color="text-coral" />
        </div>
      </section>
      <aside className="space-y-5">
        <CurrentTaskCard task={currentTask} onFocus={() => setPage('focus')} onComplete={onComplete} />
                <RhythmScoreCard rhythm={rhythm} />
        <GoalImpactCard message={goalImpactMessage} />
        <MicroTaskRecommendations items={microRecommendations} />
        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black">今日小提醒</h3>
            <AlarmClock className="h-5 w-5 text-sun" />
          </div>
          <p className="mt-3 leading-7 text-ink/58">训练前 20 分钟补水，晚间 21:30 后降低刺激，给睡眠恢复留一块干净时间。</p>
        </Panel>
      </aside>
    </div>
  )
}

function HeroIllustration() {
  return (
    <div className="pointer-events-none absolute bottom-8 right-8 hidden h-80 w-80 lg:block">
      <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} className="absolute inset-x-8 bottom-4 h-44 rounded-[3rem] bg-white/78 shadow-soft ring-1 ring-sky/10" />
      <div className="absolute bottom-20 left-20 h-24 w-16 rounded-full bg-sea" />
      <div className="absolute bottom-40 left-24 h-14 w-14 rounded-full bg-coral" />
      <div className="absolute bottom-20 right-20 h-32 w-20 rounded-[2rem] bg-sky" />
      <div className="absolute bottom-28 right-32 h-8 w-24 rounded-full bg-white" />
      <div className="absolute left-10 top-16 h-4 w-24 rounded-full bg-white/80" />
      <div className="absolute right-14 top-8 h-4 w-32 rounded-full bg-white/70" />
    </div>
  )
}

function TodayPage({ currentTask, nextTask, completion, rhythm, blocks, setPage }) {
  const fixed = scheduleBlocks.filter((block) => block.fixed)
  const flexible = scheduleBlocks.filter((block) => !block.fixed)
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className="space-y-5">
        <Panel className="p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-black text-sea">今日计划</p>
              <h2 className="mt-2 text-4xl font-black tracking-normal">固定时间不打扰，灵活任务自动嵌入。</h2>
              <p className="mt-3 max-w-3xl leading-7 text-ink/58">今天包含 {fixed.length} 个固定事件和 {flexible.length} 个灵活任务，系统已保留午休、训练缓冲和睡眠恢复。</p>
            </div>
            <RhythmScore score={88} />
          </div>
        </Panel>
        <ScheduleTimeline blocks={blocks} dense={false} showReasons />
      </section>
      <aside className="space-y-5">
        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black">今日完成率</h3>
            <span className="text-3xl font-black text-sea">{completion}%</span>
          </div>
          <Progress value={completion} className="mt-4" />
        </Panel>
        <CurrentTaskCard task={currentTask} onFocus={() => setPage('focus')} compact />
                <RhythmScoreCard rhythm={rhythm} />
        <Panel className="p-5">
          <h3 className="text-lg font-black">下一项任务</h3>
          <div className="mt-4 rounded-3xl bg-gradient-to-br from-sun/30 to-white p-4">
            <div className="text-sm font-black text-ink/45">{nextTask.time}</div>
            <div className="mt-1 text-xl font-black">{nextTask.title}</div>
            <p className="mt-2 text-sm leading-6 text-ink/55">{nextTask.reason}</p>
          </div>
        </Panel>
        <Panel className="p-5">
          <h3 className="text-lg font-black">固定 / 灵活</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <MiniCount label="固定事件" value={fixed.length} />
            <MiniCount label="灵活任务" value={flexible.length} />
          </div>
        </Panel>
      </aside>
    </div>
  )
}

function SchedulePage({ goals, profile, blocks, goalImpactMessage, healthAdvice, setPage }) {
  const [loading, setLoading] = useState(false)
  const [stepIndex, setStepIndex] = useState(-1)

  function replan() {
    setLoading(true)
    setStepIndex(0)
    replanningSteps.forEach((_, index) => {
      window.setTimeout(() => {
        setStepIndex(index)
        if (index === replanningSteps.length - 1) {
          window.setTimeout(() => setLoading(false), 700)
        }
      }, index * 650)
    })
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
      <aside className="space-y-5">
        <Panel className="p-6">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-sea/12 text-sea"><Sparkles className="h-7 w-7" /></div>
          <h2 className="mt-5 text-3xl font-black">智能排程</h2>
          <p className="mt-3 leading-7 text-ink/58">已根据你的减肥目标、课程安排和早起作息优化今日计划。</p>
          <PrimaryButton className="mt-6 w-full" onClick={replan} icon={RefreshCw}>{loading ? '正在重新规划' : '重新规划'}</PrimaryButton>
          <SoftButton className="mt-3 w-full" onClick={() => setPage('focus')} icon={Play}>按计划开始</SoftButton>
        </Panel>
        <GoalImpactCard message={goalImpactMessage} />
        <HealthStatusCard profile={profile} advice={healthAdvice} />
        <Panel className="p-5">
          <h3 className="text-lg font-black">目标影响提示</h3>
          <div className="mt-4 space-y-3">
            {goals.slice(0, 3).map((goal) => (
              <div key={goal.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-black">{goal.type}</span>
                  <span className="rounded-full bg-sea/10 px-3 py-1 text-xs font-black text-sea">{goal.priority}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink/55">{goal.note}</p>
              </div>
            ))}
          </div>
        </Panel>
      </aside>
      <section className="space-y-5">
        {loading && <PlanningLoader stepIndex={stepIndex} />}
        <ScheduleTimeline blocks={blocks} showReasons />
      </section>
    </div>
  )
}

function PlanningLoader({ stepIndex }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center gap-3">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="grid h-11 w-11 place-items-center rounded-2xl bg-sky/10 text-sky">
          <RefreshCw className="h-5 w-5" />
        </motion.div>
        <div>
          <h3 className="font-black">正在模拟智能排程</h3>
          <p className="text-sm font-semibold text-ink/45">{replanningSteps[Math.max(stepIndex, 0)]}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-5">
        {replanningSteps.map((step, index) => (
          <div key={step} className={`rounded-2xl px-3 py-2 text-xs font-black ${index <= stepIndex ? 'bg-sea/10 text-sea' : 'bg-mist text-ink/35'}`}>{step}</div>
        ))}
      </div>
    </Panel>
  )
}function TaskPage({ tasks, setTasks }) {
  const [filter, setFilter] = useState('全部')
  const [draft, setDraft] = useState({ name: '', type: '学习', duration: 45, importance: '中', urgency: '中', due: '今天 22:00' })

  const filteredTasks = tasks.filter((task) => {
    if (filter === '全部') return true
    if (filter === '高优先级') return task.priority === '高' || task.importance === '高'
    if (filter === '今日任务') return task.today
    return task.type === filter
  })

  function addTask(event) {
    event.preventDefault()
    if (!draft.name.trim()) return
    setTasks([
      { id: Date.now(), ...draft, duration: Number(draft.duration), priority: draft.importance, splittable: true, recommended: draft.type === '健身' ? '下午' : '上午', status: '待安排', today: true },
      ...tasks,
    ])
    setDraft({ name: '', type: '学习', duration: 45, importance: '中', urgency: '中', due: '今天 22:00' })
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className="space-y-5">
        <Panel className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-black">任务管理</h2>
              <p className="mt-2 text-sm font-semibold text-ink/48">任务越清晰，排程越像一个靠谱的助教和训练搭子。</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {filterTabs.map((tab) => (
                <button key={tab} onClick={() => setFilter(tab)} className={`rounded-2xl px-4 py-2 text-sm font-black transition ${filter === tab ? 'bg-ink text-white' : 'bg-white text-ink/55 ring-1 ring-ink/5 hover:text-sea'}`}>{tab}</button>
              ))}
            </div>
          </div>
        </Panel>
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {filteredTasks.map((task) => <TaskCard key={task.id} task={task} />)}
        </div>
      </section>
      <aside>
        <Panel className="p-5">
          <h3 className="text-xl font-black">添加任务</h3>
          <form onSubmit={addTask} className="mt-5 grid gap-3">
            <Field label="任务名称" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="例如：完成概率论错题" />
            <div className="grid grid-cols-2 gap-3">
              <Select label="类型" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })} options={['学习', '健身', '生活']} />
              <Field label="预计分钟" type="number" value={draft.duration} onChange={(event) => setDraft({ ...draft, duration: event.target.value })} />
              <Select label="重要程度" value={draft.importance} onChange={(event) => setDraft({ ...draft, importance: event.target.value })} options={['高', '中', '低']} />
              <Select label="紧急程度" value={draft.urgency} onChange={(event) => setDraft({ ...draft, urgency: event.target.value })} options={['高', '中', '低']} />
            </div>
            <Field label="截止时间" value={draft.due} onChange={(event) => setDraft({ ...draft, due: event.target.value })} />
            <PrimaryButton icon={Plus}>保存任务</PrimaryButton>
          </form>
        </Panel>
      </aside>
    </div>
  )
}

function CoursesPage({ courses, setCourses }) {
  const [notice, setNotice] = useState('')
  const [draft, setDraft] = useState({ name: '', weekday: '周一', start: '08:10', end: '09:40', location: '', importance: '中' })

  function addCourse(event) {
    event.preventDefault()
    if (!draft.name.trim()) return
    setCourses([{ id: Date.now(), ...draft }, ...courses])
    setDraft({ name: '', weekday: '周一', start: '08:10', end: '09:40', location: '', importance: '中' })
  }

  function importCourse() {
    setNotice('当前为原型，后续支持 Excel / 图片 / 教务系统导入。')
    window.setTimeout(() => setNotice(''), 2400)
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <section className="space-y-5">
        <Panel className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-3xl font-black">一周课程表</h2>
              <p className="mt-2 text-sm font-semibold text-ink/48">课程会作为固定时间块参与智能排程。</p>
            </div>
            <SoftButton onClick={importCourse} icon={CalendarDays}>导入课程表</SoftButton>
          </div>
          <AnimatePresence>{notice && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-sky/10 px-4 py-3 text-sm font-black text-sky">{notice}</motion.div>}</AnimatePresence>
        </Panel>
        <CourseGrid courses={courses} />
      </section>
      <aside>
        <Panel className="p-5">
          <h3 className="text-xl font-black">手动添加课程</h3>
          <form onSubmit={addCourse} className="mt-5 grid gap-3">
            <Field label="课程名称" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="例如：线性代数" />
            <div className="grid grid-cols-2 gap-3">
              <Select label="星期" value={draft.weekday} onChange={(event) => setDraft({ ...draft, weekday: event.target.value })} options={weekdays} />
              <Select label="重要程度" value={draft.importance} onChange={(event) => setDraft({ ...draft, importance: event.target.value })} options={['高', '中', '低']} />
              <Field label="开始" type="time" value={draft.start} onChange={(event) => setDraft({ ...draft, start: event.target.value })} />
              <Field label="结束" type="time" value={draft.end} onChange={(event) => setDraft({ ...draft, end: event.target.value })} />
            </div>
            <Field label="地点" value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
            <PrimaryButton icon={Plus}>添加课程</PrimaryButton>
          </form>
        </Panel>
      </aside>
    </div>
  )
}

function FitnessPage({ goals, profile, healthAdvice }) {
  const fitnessGoal = goals.find((goal) => goal.type === '减肥') || goals[0]
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className="space-y-5">
        <Panel className="overflow-hidden p-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-center">
            <div>
              <p className="text-sm font-black text-sea">本周训练计划</p>
              <h2 className="mt-2 text-4xl font-black">{fitnessPlan.weeklyGoal}</h2>
              <p className="mt-3 max-w-2xl leading-7 text-ink/58">{fitnessPlan.bodyHint}</p>
            </div>
            <div className="rounded-[2rem] bg-gradient-to-br from-sea/14 to-sky/12 p-5">
              <div className="text-sm font-black text-ink/45">今日训练</div>
              <div className="mt-2 text-2xl font-black">{fitnessPlan.today.title}</div>
              <div className="mt-3 flex items-center gap-2 text-sm font-black text-sea"><Clock3 className="h-4 w-4" /> {fitnessPlan.today.time}</div>
            </div>
          </div>
        </Panel>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {fitnessPlan.week.map((item) => (
            <Panel key={item.day} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-ink/45">{item.day}</span>
                <CheckCircle2 className={`h-5 w-5 ${item.done ? 'text-sea' : 'text-ink/18'}`} />
              </div>
              <h3 className="mt-4 text-xl font-black">{item.title}</h3>
              <p className="mt-2 text-sm font-semibold text-ink/45">{item.done ? '已完成，恢复做得不错。' : '待安排，系统会避开课程高峰。'}</p>
            </Panel>
          ))}
        </div>
      </section>
      <aside className="space-y-5">
        <GoalCard goal={fitnessGoal} />
                <HealthStatusCard profile={profile} advice={healthAdvice} />
        <HealthStatusCard profile={profile} advice={healthAdvice} />
        <Panel className="p-5">
          <h3 className="text-lg font-black">最近训练记录</h3>
          <div className="mt-4 space-y-3">
            {fitnessPlan.records.map((record) => <div key={record} className="rounded-2xl bg-white px-4 py-3 text-sm font-black text-ink/58 shadow-sm ring-1 ring-ink/5">{record}</div>)}
          </div>
        </Panel>
      </aside>
    </div>
  )
}

function FocusPage({ currentTask, tasks, setTasks, completion, setCompletion }) {
  const [running, setRunning] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [skipOpen, setSkipOpen] = useState(false)
  const [replanStep, setReplanStep] = useState(-1)
  const taskTitle = currentTask.title || currentTask.name
  const focusSteps = ['正在读取课程表', '正在分析个人目标', '正在评估身体状态', '正在调整任务优先级', '已生成新的今日计划']

  function advanceTask(nextStatus, message) {
    setTasks((previous) => {
      let promoted = false
      return previous.map((task) => {
        if (task.id === currentTask.id) return { ...task, status: nextStatus }
        if (!promoted && nextStatus === '已完成' && task.status === '未开始') {
          promoted = true
          return { ...task, status: '进行中' }
        }
        return task
      })
    })
    setFeedback(message)
    window.setTimeout(() => setFeedback(''), 3200)
  }

  function finish() {
    setCompletion(Math.max(completion, 90))
    advanceTask('已完成', '任务已完成，今日完成率已更新。下一项任务已自动进入待专注状态。')
  }

  function delayTask() {
    advanceTask('已延期', '已延期 15 分钟，系统建议将低优先级任务「整理宿舍与洗衣」移动到晚间或明天。')
  }

  function skipTask(reason) {
    setSkipOpen(false)
    advanceTask('已跳过', `已记录跳过原因「${reason}」，复盘页将根据该原因生成建议。`)
  }

  function replan() {
    setReplanStep(0)
    focusSteps.forEach((_, index) => {
      window.setTimeout(() => {
        setReplanStep(index)
        if (index === focusSteps.length - 1) {
          setFeedback('新的今日计划已生成：晚间低优先级任务后移，训练后保留恢复时间。')
          window.setTimeout(() => setReplanStep(-1), 900)
        }
      }, index * 650)
    })
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[460px_1fr]">
      <Panel className="p-6 text-center">
        <div className="focus-ring mx-auto grid h-72 w-72 place-items-center rounded-full bg-gradient-to-br from-sea/24 via-white to-sky/18">
          <div>
            <div className="text-7xl font-black tracking-normal">25:00</div>
            <div className="mt-2 text-sm font-black text-ink/45">专注计时器</div>
          </div>
        </div>
        <h2 className="mt-7 text-3xl font-black">{taskTitle}</h2>
        <p className="mx-auto mt-3 max-w-md leading-7 text-ink/58">先进入一轮轻量专注，完成比完美更重要。</p>
        <button onClick={() => setRunning(!running)} className={`${running ? 'bg-ink' : 'bg-sea'} mx-auto mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-black text-white shadow-glow transition active:scale-[0.98]`}>
          {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          {running ? '暂停专注' : '开始专注'}
        </button>
      </Panel>
      <section className="space-y-5">
        <Panel className="p-6">
          <h3 className="text-xl font-black">执行反馈</h3>
          <p className="mt-2 text-sm font-semibold text-ink/45">你的反馈会影响后续任务顺序和复盘建议。</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ActionButton icon={CheckCircle2} label="完成" onClick={finish} />
            <ActionButton icon={AlarmClock} label="延期 15 分钟" onClick={delayTask} />
            <ActionButton icon={Zap} label="跳过" onClick={() => setSkipOpen(true)} />
            <ActionButton icon={RotateCcw} label="重新规划" onClick={replan} />
          </div>
          <AnimatePresence>{feedback && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 rounded-3xl bg-gradient-to-br from-sea/12 to-sky/10 p-5 font-black leading-7 text-sea">{feedback}</motion.div>}</AnimatePresence>
        </Panel>
        {replanStep >= 0 && <ReplanLoadingModal steps={focusSteps} stepIndex={replanStep} />}
        <ScheduleTimeline blocks={scheduleBlocks.slice(2, 7)} dense showReasons />
      </section>
      <SkipReasonModal open={skipOpen} onClose={() => setSkipOpen(false)} onSelect={skipTask} />
    </div>
  )
}function ReviewPage({ goals, rhythm, reviewSuggestions }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_390px]">
      <section className="space-y-5">
        <Panel className="p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-black text-sea">数据复盘</p>
              <h2 className="mt-2 text-4xl font-black">今天不是被评价，而是被看见。</h2>
              <p className="mt-3 max-w-3xl leading-7 text-ink/58">复盘会把学习、训练、拖延和目标进度放在一起，帮助明天少一点混乱。</p>
            </div>
            <div className="rounded-[2rem] bg-sea/10 px-6 py-5 text-center">
              <div className="text-4xl font-black text-sea">{rhythm?.value ?? 84}</div>
              <div className="text-sm font-black text-ink/45">{rhythm?.label || '节奏良好'}</div>
            </div>
          </div>
        </Panel>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {reviewCards.map((stat) => <ReviewCard key={stat.label} stat={stat} />)}
        </div>
        <Panel className="p-6">
          <h3 className="text-xl font-black">任务完成趋势</h3>
          <div className="mt-6 flex h-72 items-end gap-3 rounded-[1.6rem] bg-mist p-4">
            {trend.map((value, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <motion.div initial={{ height: 0 }} animate={{ height: `${value}%` }} transition={{ delay: index * 0.04 }} className="w-full rounded-t-2xl bg-gradient-to-t from-sea to-sky" />
                <span className="text-xs font-black text-ink/40">周{index + 1}</span>
              </div>
            ))}
          </div>
        </Panel>
      </section>
      <aside className="space-y-5">
        <RhythmScoreCard rhythm={rhythm} />
        <ReviewSuggestionCard suggestions={reviewSuggestions} />
        <Panel className="p-5">
          <h3 className="text-lg font-black">系统建议</h3>
          <p className="mt-3 leading-7 text-ink/58">上午专注块质量较高，建议继续保护 10:00 前后的学习时间。训练日晚上减少高强度任务，避免影响睡眠恢复。</p>
        </Panel>
        <Panel className="p-5">
          <h3 className="text-lg font-black">目标进度</h3>
          <div className="mt-4 space-y-4">
            {goals.map((goal) => <GoalProgress key={goal.id} goal={goal} />)}
          </div>
        </Panel>
      </aside>
    </div>
  )
}

function PersonalCenter({ profile, setProfile, courses, setCourses, goals, setGoals }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <ProfilePanel profile={profile} setProfile={setProfile} />
        <GoalEditor goals={goals} setGoals={setGoals} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <CourseImportPanel courses={courses} setCourses={setCourses} />
        <AchievementPanel />
      </div>
    </div>
  )
}

function ProfilePanel({ profile, setProfile }) {
  function update(key, value) {
    setProfile({ ...profile, [key]: value })
  }

  return (
    <Panel className="p-6">
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-lg font-black text-white">{profile.avatar}</div>
        <div>
          <h2 className="text-2xl font-black">个人基础信息 / 身体状况</h2>
          <p className="mt-1 text-sm font-semibold text-ink/45">这些信息会影响训练强度、休息间隔和学习时段。</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="昵称" value={profile.nickname} onChange={(event) => update('nickname', event.target.value)} />
        <Select label="身份" value={profile.identity} onChange={(event) => update('identity', event.target.value)} options={['大学生', '健身爱好者', '两者都是']} />
        <Field label="身高 cm" type="number" value={profile.height} onChange={(event) => update('height', event.target.value)} />
        <Field label="体重 kg" type="number" value={profile.weight} onChange={(event) => update('weight', event.target.value)} />
        <Field label="目标体重 kg" type="number" value={profile.targetWeight} onChange={(event) => update('targetWeight', event.target.value)} />
        <Select label="健康状态" value={profile.healthStatus} onChange={(event) => update('healthStatus', event.target.value)} options={['正常', '易疲劳', '正在减脂', '正在增肌', '需要恢复']} />
        <Select label="作息偏好" value={profile.rhythmType} onChange={(event) => update('rhythmType', event.target.value)} options={['早起型', '夜间型', '普通型']} />
        <Field label="每日可用时间段" value={profile.availableTime} onChange={(event) => update('availableTime', event.target.value)} />
      </div>
    </Panel>
  )
}

function GoalEditor({ goals, setGoals }) {
  const [draft, setDraft] = useState({ name: '', type: '早睡早起', due: '2026-07-01', weeklyHours: 4, priority: '中', progress: 20, note: '' })

  function addGoal(event) {
    event.preventDefault()
    if (!draft.name.trim()) return
    setGoals([{ id: Date.now(), ...draft, weeklyHours: Number(draft.weeklyHours), progress: Number(draft.progress) }, ...goals])
    setDraft({ name: '', type: '早睡早起', due: '2026-07-01', weeklyHours: 4, priority: '中', progress: 20, note: '' })
  }

  return (
    <Panel className="p-6">
      <h2 className="text-2xl font-black">个人目标</h2>
      <p className="mt-1 text-sm font-semibold text-ink/45">长期目标会改变排程策略，比如减肥、竞赛、早睡早起。</p>
      <form onSubmit={addGoal} className="mt-5 grid gap-3">
        <Field label="目标名称" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="例如：早睡早起 30 天" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Select label="目标类型" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })} options={['减肥', '增肌', '期末复习', '考研 / 考证', '学科竞赛', '项目开发', '早睡早起', '提升专注力']} />
          <Field label="截止日期" type="date" value={draft.due} onChange={(event) => setDraft({ ...draft, due: event.target.value })} />
          <Field label="每周投入时间" type="number" value={draft.weeklyHours} onChange={(event) => setDraft({ ...draft, weeklyHours: event.target.value })} />
          <Select label="优先级" value={draft.priority} onChange={(event) => setDraft({ ...draft, priority: event.target.value })} options={['高', '中', '低']} />
          <Field label="当前进度" type="number" value={draft.progress} onChange={(event) => setDraft({ ...draft, progress: event.target.value })} />
          <Field label="目标说明" value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
        </div>
        <PrimaryButton icon={Target}>保存目标</PrimaryButton>
      </form>
      <div className="mt-5 grid gap-3">
        {goals.slice(0, 3).map((goal) => <GoalProgress key={goal.id} goal={goal} />)}
      </div>
    </Panel>
  )
}

function CourseImportPanel({ courses, setCourses }) {
  const [notice, setNotice] = useState('')
  return (
    <Panel className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">课程表导入</h2>
          <p className="mt-1 text-sm font-semibold text-ink/45">当前课程会作为固定时间块，不可被任务占用。</p>
        </div>
        <SoftButton onClick={() => { setNotice('当前为原型，后续支持 Excel / 图片 / 教务系统导入。'); window.setTimeout(() => setNotice(''), 2400) }} icon={CalendarDays}>导入</SoftButton>
      </div>
      {notice && <div className="mt-4 rounded-2xl bg-sky/10 px-4 py-3 text-sm font-black text-sky">{notice}</div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {courses.slice(0, 6).map((course) => (
          <div key={course.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-center justify-between"><b>{course.name}</b><span className="text-xs font-black text-sea">{course.importance}</span></div>
            <p className="mt-2 text-sm font-semibold text-ink/45">{course.weekday} {course.start}-{course.end} · {course.location}</p>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function AchievementPanel() {
  return (
    <Panel className="p-6">
      <h2 className="text-2xl font-black">大任务记录</h2>
      <p className="mt-1 text-sm font-semibold text-ink/45">记录阶段性完成，而不是只盯着今天的小任务。</p>
      <div className="mt-5 grid gap-4">
        {achievementRecords.map((record) => (
          <div key={record.id} className="rounded-[1.5rem] bg-gradient-to-br from-white to-sea/8 p-5 shadow-sm ring-1 ring-ink/5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xl font-black">{record.title}</div>
                <div className="mt-1 text-sm font-semibold text-ink/45">{record.type} · {record.start} - {record.end} · {record.hours}</div>
              </div>
              <span className="rounded-full bg-sun/25 px-3 py-1 text-xs font-black text-ink/60">{record.tag}</span>
            </div>
            <p className="mt-3 leading-7 text-ink/58">{record.summary}</p>
          </div>
        ))}
      </div>
    </Panel>
  )
}function ScheduleTimeline({ blocks, dense = false, showReasons = false }) {
  return (
    <Panel className={dense ? 'p-4' : 'p-5'}>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black">时间块安排</h3>
          <p className="mt-1 text-sm font-semibold text-ink/45">固定事件锁定，灵活任务可移动。</p>
        </div>
        <span className="rounded-full bg-sea/10 px-3 py-1 text-xs font-black text-sea">Time Blocking</span>
      </div>
      <div className="space-y-3">
        {blocks.map((block) => <TimeBlock key={block.id} block={block} showReason={showReasons} />)}
      </div>
    </Panel>
  )
}

function TimeBlock({ block, showReason }) {
  const typeStyle = getTypeStyle(block.type)
  return (
    <motion.div whileHover={{ y: -2 }} className="rounded-[1.35rem] bg-white p-4 shadow-sm ring-1 ring-ink/5">
      <div className="grid gap-4 lg:grid-cols-[138px_1fr_auto] lg:items-center">
        <div className="text-sm font-black text-ink/45">{block.time}</div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-black ${typeStyle.pill}`}>{block.type}</span>
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-black text-ink/45">{block.priority}优先级</span>
            <span className={`rounded-full px-3 py-1 text-xs font-black ${block.fixed ? 'bg-sky/10 text-sky' : 'bg-leaf/14 text-sea'}`}>{block.fixed ? '固定' : '灵活'}</span>
            <span className="rounded-full bg-ink/5 px-3 py-1 text-xs font-black text-ink/45">{block.movable ? '可移动' : '不可移动'}</span>
          </div>
          <h4 className="mt-2 truncate text-lg font-black">{block.title}</h4>
          {showReason && <p className="mt-2 leading-6 text-ink/55">{block.explainReason || block.reason}</p>}
        </div>
        <div className="text-sm font-black text-ink/45">{block.status}</div>
      </div>
    </motion.div>
  )
}

function CurrentTaskCard({ task, onFocus, onComplete, compact = false }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-sea/10 px-3 py-1 text-xs font-black text-sea">当前任务</span>
        <Timer className="h-5 w-5 text-sea" />
      </div>
      <h3 className={`${compact ? 'text-2xl' : 'text-3xl'} mt-5 font-black`}>{task.title || task.name}</h3>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm font-black text-ink/55">
        <div className="rounded-2xl bg-mist px-3 py-2">10:10 - 11:00</div>
        <div className="rounded-2xl bg-mist px-3 py-2">{task.type}</div>
        <div className="rounded-2xl bg-mist px-3 py-2">剩余 {task.estimatedMinutes || task.duration} 分钟</div>
        <div className="rounded-2xl bg-mist px-3 py-2">{task.priority || task.importance}优先级</div>
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        <PrimaryButton onClick={onFocus} icon={Play}>开始专注</PrimaryButton>
        <SoftButton onClick={onComplete} icon={CheckCircle2}>完成</SoftButton>
        <SoftButton icon={AlarmClock}>延期 15 分钟</SoftButton>
      </div>
    </Panel>
  )
}

function TaskCard({ task }) {
  const typeStyle = getTypeStyle(task.type)
  return (
    <Panel className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${typeStyle.iconBg}`}>{typeStyle.icon}</div>
        <span className="rounded-full bg-mist px-3 py-1 text-xs font-black text-ink/45">{task.status}</span>
      </div>
      <h3 className="mt-4 text-xl font-black">{task.name}</h3>
      <p className="mt-2 text-sm leading-6 text-ink/50">预计 {task.duration} 分钟 · 截止 {task.due} · 推荐 {task.recommended}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-black ${typeStyle.pill}`}>{task.type}</span>
        <span className="rounded-full bg-sun/20 px-3 py-1 text-xs font-black text-ink/55">重要 {task.importance}</span>
        <span className="rounded-full bg-coral/10 px-3 py-1 text-xs font-black text-coral">紧急 {task.urgency}</span>
        <span className="rounded-full bg-sky/10 px-3 py-1 text-xs font-black text-sky">{task.splittable ? '可拆分' : '不可拆分'}</span>
      </div>
    </Panel>
  )
}

function CourseGrid({ courses }) {
  return (
    <Panel className="overflow-x-auto p-4">
      <div className="grid min-w-[900px] grid-cols-7 gap-3">
        {weekdays.map((day) => (
          <div key={day} className="min-h-[430px] rounded-[1.3rem] bg-mist p-3">
            <div className="mb-3 text-center text-sm font-black text-ink/55">{day}</div>
            <div className="space-y-3">
              {courses.filter((course) => course.weekday === day).map((course) => (
                <div key={course.id} className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-ink/5">
                  <div className="text-sm font-black">{course.name}</div>
                  <div className="mt-1 text-xs font-bold text-ink/45">{course.start} - {course.end}</div>
                  <div className="mt-2 text-xs font-bold text-sea">{course.location}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function ReviewCard({ stat }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-black text-ink/45">{stat.label}</span>
        <BarChart3 className="h-5 w-5 text-sky" />
      </div>
      <div className="mt-4 text-3xl font-black">{stat.value}</div>
      <Progress value={stat.progress} color={stat.color} className="mt-4" />
    </Panel>
  )
}

function GoalCard({ goal }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sea/10 text-sea"><Target className="h-6 w-6" /></div>
        <div>
          <h3 className="font-black">{goal.name}</h3>
          <p className="text-sm font-semibold text-ink/45">{goal.type} · 每周 {goal.weeklyHours}h</p>
        </div>
      </div>
      <Progress value={goal.progress} className="mt-4" />
      <p className="mt-3 text-sm leading-6 text-ink/55">{goal.note}</p>
    </Panel>
  )
}

function GoalProgress({ goal }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-black">{goal.name}</div>
          <div className="mt-1 text-xs font-bold text-ink/45">{goal.type} · 截止 {goal.due}</div>
        </div>
        <span className="rounded-full bg-sea/10 px-3 py-1 text-xs font-black text-sea">{goal.priority}</span>
      </div>
      <Progress value={goal.progress} className="mt-3" />
    </div>
  )
}

function RhythmScore({ score }) {
  return (
    <div className="grid h-36 w-36 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#1FBBA6 ${score * 3.6}deg, rgba(22,52,58,.08) 0deg)` }}>
      <div className="grid h-28 w-28 place-items-center rounded-full bg-white text-center shadow-sm">
        <div>
          <div className="text-3xl font-black">{score}</div>
          <div className="text-xs font-black text-ink/45">节奏评分</div>
        </div>
      </div>
    </div>
  )
}

function MiniCount({ label, value }) {
  return (
    <div className="rounded-3xl bg-white p-4 text-center shadow-sm ring-1 ring-ink/5">
      <div className="text-3xl font-black text-sea">{value}</div>
      <div className="mt-1 text-xs font-black text-ink/45">{label}</div>
    </div>
  )
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-[1.4rem] bg-white/82 p-4 shadow-sm ring-1 ring-white/80 backdrop-blur">
      <Icon className={`h-5 w-5 ${color}`} />
      <div className="mt-4 text-3xl font-black">{value}</div>
      <div className="mt-1 text-sm font-black text-ink/45">{label}</div>
    </div>
  )
}

function Panel({ children, className = '' }) {
  return <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.18 }} className={`rounded-[1.6rem] border border-white/72 bg-white/78 shadow-soft backdrop-blur-2xl ${className}`}>{children}</motion.div>
}

function PrimaryButton({ children, icon: Icon, className = '', ...props }) {
  return (
    <button className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3 text-sm font-black text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-sea active:scale-[0.98] ${className}`} {...props}>
      {children}{Icon && <Icon className="h-5 w-5" />}
    </button>
  )
}

function SoftButton({ children, icon: Icon, className = '', ...props }) {
  return (
    <button className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-ink/65 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:text-sea active:scale-[0.98] ${className}`} {...props}>
      {Icon && <Icon className="h-5 w-5" />}{children}
    </button>
  )
}

function ActionButton({ icon: Icon, label, onClick }) {
  return <button onClick={onClick} className="flex items-center gap-3 rounded-3xl bg-sea/10 p-4 text-left font-black text-sea transition hover:bg-sea hover:text-white active:scale-[0.98]"><Icon className="h-6 w-6" />{label}</button>
}

function Field({ label, ...props }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-black text-ink/62">{label}</span>
      <input className="w-full rounded-2xl border border-ink/8 bg-white px-4 py-3 text-sm font-semibold outline-none transition placeholder:text-ink/28 focus:border-sea focus:ring-4 focus:ring-sea/10" {...props} />
    </label>
  )
}

function Select({ label, options, ...props }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-black text-ink/62">{label}</span>
      <select className="w-full rounded-2xl border border-ink/8 bg-white px-4 py-3 text-sm font-semibold outline-none transition focus:border-sea focus:ring-4 focus:ring-sea/10" {...props}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  )
}

function Progress({ value, color = 'bg-sea', className = '' }) {
  return <div className={`h-2 overflow-hidden rounded-full bg-ink/8 ${className}`}><motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.55 }} className={`h-full rounded-full ${color}`} /></div>
}


function RhythmScoreCard({ rhythm }) {
  if (!rhythm) return null
  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black">今日节奏评分</h3>
          <p className="mt-1 text-sm font-semibold text-ink/45">{rhythm.explanation}</p>
        </div>
        <div className="rounded-[1.4rem] bg-sea/10 px-5 py-4 text-center">
          <div className="text-3xl font-black text-sea">{rhythm.value}</div>
          <div className="text-xs font-black text-ink/45">{rhythm.label}</div>
        </div>
      </div>
    </Panel>
  )
}

function GoalImpactCard({ message }) {
  return (
    <Panel className="p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sky/10 text-sky"><Target className="h-5 w-5" /></div>
        <div>
          <h3 className="text-lg font-black">目标影响提示</h3>
          <p className="mt-2 leading-7 text-ink/58">{message}</p>
        </div>
      </div>
    </Panel>
  )
}

function HealthStatusCard({ profile, advice }) {
  return (
    <Panel className="p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-leaf/16 text-sea"><HeartPulse className="h-5 w-5" /></div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-black">身体状态影响</h3>
            <span className="rounded-full bg-sea/10 px-3 py-1 text-xs font-black text-sea">{profile.healthStatus}</span>
          </div>
          <p className="mt-2 leading-7 text-ink/58">{advice}</p>
        </div>
      </div>
    </Panel>
  )
}

function MicroTaskRecommendations({ items = [] }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black">碎片时间推荐</h3>
        <Zap className="h-5 w-5 text-sun" />
      </div>
      <div className="mt-4 space-y-3">
        {items.length === 0 && <p className="text-sm font-semibold text-ink/45">今天暂无 5-30 分钟空隙，系统会优先保护休息。</p>}
        {items.map((item) => (
          <div key={item.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
            <div className="text-sm font-black text-sky">{item.time} · {item.minutes} 分钟</div>
            <div className="mt-1 font-black">建议完成：{item.taskTitle}</div>
            <p className="mt-2 text-sm leading-6 text-ink/50">{item.reason}</p>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function ReviewSuggestionCard({ suggestions = [] }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-sea/10 text-sea"><CheckCircle2 className="h-5 w-5" /></div>
        <h3 className="text-lg font-black">个性化复盘建议</h3>
      </div>
      <div className="mt-4 space-y-3">
        {suggestions.map((suggestion) => (
          <div key={suggestion} className="rounded-2xl bg-white px-4 py-3 text-sm font-bold leading-6 text-ink/58 shadow-sm ring-1 ring-ink/5">{suggestion}</div>
        ))}
      </div>
      <p className="mt-4 text-sm font-black text-sea">你不是缺少自律，只是需要一个更合适的节奏。</p>
    </Panel>
  )
}

function SkipReasonModal({ open, onClose, onSelect }) {
  const reasons = ['临时有事', '时间不够', '任务太难', '当前状态不佳']
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-ink/20 p-4 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} className="w-full max-w-md rounded-[1.6rem] bg-white p-5 shadow-soft">
            <h3 className="text-xl font-black">选择跳过原因</h3>
            <p className="mt-2 text-sm font-semibold text-ink/45">复盘页会根据原因给出更具体的建议。</p>
            <div className="mt-5 grid gap-3">
              {reasons.map((reason) => <button key={reason} onClick={() => onSelect(reason)} className="rounded-2xl bg-mist px-4 py-3 text-left font-black text-ink/65 transition hover:bg-sea/10 hover:text-sea">{reason}</button>)}
            </div>
            <button onClick={onClose} className="mt-4 w-full rounded-2xl bg-ink px-4 py-3 text-sm font-black text-white">暂不跳过</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ReplanLoadingModal({ steps, stepIndex }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center gap-3">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="grid h-11 w-11 place-items-center rounded-2xl bg-sky/10 text-sky">
          <RefreshCw className="h-5 w-5" />
        </motion.div>
        <div>
          <h3 className="font-black">正在动态重排</h3>
          <p className="text-sm font-semibold text-ink/45">{steps[Math.max(0, stepIndex)]}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 md:grid-cols-5">
        {steps.map((step, index) => <div key={step} className={`rounded-2xl px-3 py-2 text-xs font-black ${index <= stepIndex ? 'bg-sea/10 text-sea' : 'bg-mist text-ink/35'}`}>{step}</div>)}
      </div>
    </Panel>
  )
}
function getTypeStyle(type) {
  if (type === '学习' || type === '课程') return { pill: 'bg-sky/10 text-sky', iconBg: 'bg-sky/10 text-sky', icon: <BookOpen className="h-5 w-5" /> }
  if (type === '健身') return { pill: 'bg-leaf/16 text-sea', iconBg: 'bg-leaf/16 text-sea', icon: <Dumbbell className="h-5 w-5" /> }
  if (type === '睡眠') return { pill: 'bg-indigo-50 text-indigo-500', iconBg: 'bg-indigo-50 text-indigo-500', icon: <Moon className="h-5 w-5" /> }
  if (type === '生活') return { pill: 'bg-sun/22 text-ink/60', iconBg: 'bg-sun/22 text-ink/60', icon: <Utensils className="h-5 w-5" /> }
  return { pill: 'bg-sea/10 text-sea', iconBg: 'bg-sea/10 text-sea', icon: <Brain className="h-5 w-5" /> }
}