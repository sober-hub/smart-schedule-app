import { motion } from 'framer-motion'

const toneMap = {
  sea: '#607E73',
  sky: '#6E8798',
  coral: '#B76E5B',
  sun: '#D7B56D',
  lilac: '#8B7B97',
  ink: '#2F2A25',
}

export default function ProgressRing({ value = 0, label = '完成度', tone = 'sea', size = 'md' }) {
  const normalized = Math.max(0, Math.min(100, value))
  const dimensions = size === 'sm' ? 'h-24 w-24' : 'h-32 w-32'
  const inner = size === 'sm' ? 'h-16 w-16' : 'h-24 w-24'
  const color = toneMap[tone] || toneMap.sea

  return (
    <div
      className={`${dimensions} grid shrink-0 place-items-center rounded-full`}
      style={{ background: `conic-gradient(${color} ${normalized * 3.6}deg, rgba(40,66,74,.08) 0deg)` }}
      aria-label={`${label} ${normalized}%`}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35 }}
        className={`${inner} grid place-items-center rounded-full bg-surface text-center shadow-paper ring-1 ring-border`}
      >
        <div>
          <div className={size === 'sm' ? 'font-display text-xl font-semibold text-ink' : 'font-display text-3xl font-semibold text-ink'}>{normalized}%</div>
          <div className="text-[11px] font-medium text-muted">{label}</div>
        </div>
      </motion.div>
    </div>
  )
}
