import { Cloud, Database, KeyRound, SlidersHorizontal, Timer, Wand2 } from 'lucide-react'
import { useState } from 'react'

export default function Settings({ onAssistantMessage }) {
  const [preferences, setPreferences] = useState({
    structured: true,
    risks: true,
    companion: true,
  })
  const [formats, setFormats] = useState(['PRD', 'Markdown 描述文档', '提交前检查表'])

  function togglePreference(key, label) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
    onAssistantMessage?.(`已更新偏好：${label}。`)
  }

  function toggleFormat(label) {
    setFormats((current) => {
      const next = current.includes(label) ? current.filter((item) => item !== label) : [...current, label]
      return next
    })
    onAssistantMessage?.(`已更新常用输出格式：${label}。`)
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-4">
        <div className="rounded-[1.35rem] border border-border bg-surface p-5 shadow-paper lg:p-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-cream/55 px-3 py-1.5 text-sm font-medium text-muted">
            <SlidersHorizontal className="h-4 w-4" />
            设置
          </div>
          <h2 className="font-display mt-4 text-3xl font-semibold text-ink">工作偏好</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            输出格式、可用时间和项目数据偏好。
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <SettingPanel icon={Wand2} title="用户偏好">
            <Toggle label="优先生成结构化交付清单" checked={preferences.structured} onClick={() => togglePreference('structured', '优先生成结构化交付清单')} />
            <Toggle label="检查时突出高风险项" checked={preferences.risks} onClick={() => togglePreference('risks', '检查时突出高风险项')} />
            <Toggle label="保留轻量陪伴式提示" checked={preferences.companion} onClick={() => togglePreference('companion', '保留轻量陪伴式提示')} />
          </SettingPanel>

          <SettingPanel icon={SlidersHorizontal} title="常用输出格式">
            {['PRD', 'Markdown 描述文档', 'PPT 大纲', '提交前检查表'].map((label) => (
              <Choice key={label} label={label} active={formats.includes(label)} onClick={() => toggleFormat(label)} />
            ))}
          </SettingPanel>

          <SettingPanel icon={Timer} title="可用时间">
            <div className="grid gap-3 sm:grid-cols-2">
              <MockField label="工作日可用" value="19:30 - 22:30" />
              <MockField label="周末可用" value="09:30 - 17:30" />
              <MockField label="单次专注" value="40 分钟" />
              <MockField label="缓冲时间" value="10 分钟" />
            </div>
          </SettingPanel>

          <SettingPanel icon={KeyRound} title="模型接入">
            <MockField label="模型偏好" value="高质量规划模型" />
            <MockField label="密钥配置" value="稍后配置" />
          </SettingPanel>
        </div>
      </section>

      <aside className="space-y-4">
        <SettingPanel icon={Database} title="数据存储说明">
          <p className="text-sm font-bold leading-6 text-ink/56">
            当前保存在本地，用于演示项目、交付物、文件索引和检查结果。
          </p>
        </SettingPanel>
        <SettingPanel icon={Cloud} title="云端同步">
          <p className="text-sm font-bold leading-6 text-ink/56">
            支持跨设备同步、版本历史和团队协作。
          </p>
        </SettingPanel>
      </aside>
    </div>
  )
}

function SettingPanel({ icon: Icon, title, children }) {
  return (
    <section className="rounded-[1.2rem] border border-border bg-surface p-4 shadow-paper">
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-cream/45 text-muted">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      </div>
      <div className="mt-4 space-y-2.5">{children}</div>
    </section>
  )
}

function Toggle({ label, checked, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-cream/40 px-4 py-2.5 text-left transition hover:bg-paper active:scale-[0.99]">
      <span className="text-sm font-medium text-muted">{label}</span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full border transition ${checked ? 'border-accent/30 bg-accent/20' : 'border-border bg-paper'}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full shadow-sm transition ${checked ? 'left-6 bg-accent' : 'left-1 bg-muted/40'}`} />
      </span>
    </button>
  )
}

function Choice({ label, active, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`mr-2 mt-1.5 inline-flex rounded-full border px-3 py-1.5 text-sm font-medium transition active:scale-[0.98] ${active ? 'border-accent/25 bg-accent/10 text-ink' : 'border-border bg-cream/40 text-muted hover:text-ink'}`}>
      {label}
    </button>
  )
}

function MockField({ label, value }) {
  return (
    <label className="grid gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
      <input
        value={value}
        readOnly
        className="min-h-10 rounded-xl border border-border bg-cream/35 px-4 text-sm font-medium text-muted outline-none"
      />
    </label>
  )
}
