import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import SkillCard from '../components/SkillCard'
import SkillDetailDrawer from '../components/SkillDetailDrawer'
import { skills } from '../data/mockData'

const categories = ['全部', '文档', '原型', '研究', '测试', '答辩', '求职']

function getSkillCategory(skill) {
  if (skill.id.includes('prototype')) return '原型'
  if (skill.id.includes('research') || skill.id.includes('competitor')) return '研究'
  if (skill.id.includes('usability')) return '测试'
  if (skill.id.includes('ppt') || skill.id.includes('competition')) return '答辩'
  if (skill.id.includes('portfolio')) return '求职'
  return '文档'
}

export default function SkillCenter({
  selectedSkillId,
  showSkillDetail,
  onSelectSkill,
  onCloseDetail,
  onJoinSkill,
  onRunSkillAction,
}) {
  const [activeCategory, setActiveCategory] = useState('全部')
  const selected = skills.find((skill) => skill.id === selectedSkillId) || skills[0]
  const visibleSkills = useMemo(
    () => skills.filter((skill) => activeCategory === '全部' || getSkillCategory(skill) === activeCategory),
    [activeCategory]
  )

  return (
    <div className="space-y-5">
      <section className="paper-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="soft-chip inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Skill 中心
            </div>
            <h2 className="font-display mt-3 text-3xl font-semibold text-ink">选择一个工作流</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">让 AI 帮你完成特定类型的交付物。</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = activeCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-3.5 py-2 text-sm font-bold transition active:scale-[0.98] ${
                  active ? 'border-accent/30 bg-accent/10 text-ink' : 'border-border bg-paper/65 text-muted hover:bg-cream hover:text-ink'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>
      </section>

      <motion.section
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleSkills.map((skill) => (
          <motion.div key={skill.id} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
            <SkillCard skill={skill} category={getSkillCategory(skill)} onSelect={() => onSelectSkill(skill.id)} />
          </motion.div>
        ))}
      </motion.section>

      <SkillDetailDrawer
        skill={selected}
        open={showSkillDetail}
        onClose={onCloseDetail}
        onJoin={onJoinSkill}
        onRunAction={onRunSkillAction}
      />
    </div>
  )
}
