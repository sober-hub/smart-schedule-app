import { motion } from 'framer-motion'
import {
  ChevronLeft,
  Files,
  Folder,
  ListChecks,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

export const navGroups = [
  {
    title: '核心流程',
    items: [
      { id: 'workspace', label: '工作台', icon: PenLine },
      { id: 'hub', label: '项目舱', icon: Folder },
      { id: 'deliverables', label: '交付清单', icon: ListChecks },
      { id: 'timeline', label: '执行计划', icon: Route },
      { id: 'report', label: '检查报告', icon: ShieldCheck },
    ],
  },
  {
    title: '工具',
    items: [
      { id: 'library', label: '资料库', icon: Files },
      { id: 'skills', label: 'Skill 中心', icon: Sparkles },
    ],
  },
  {
    title: '系统',
    items: [{ id: 'settings', label: '设置', icon: Settings }],
  },
]

export function Logo({ compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-ink">
        <svg viewBox="0 0 40 40" className="h-6 w-6" aria-hidden="true">
          <path d="M9 24h7l4-9 5 15 4-10h4" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 9 31 15l-10 4-4 10-3-8-8-3Z" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="font-display truncate text-lg font-semibold text-ink">PulsePlan</div>
          <div className="truncate text-xs font-medium text-muted">Deliverables workspace</div>
        </div>
      )}
    </div>
  )
}

export default function Sidebar({ activePage, collapsed, mobileOpen, onNavigate, onToggleCollapse, onCloseMobile, onOpenMobile }) {
  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-30 bg-ink/12 backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
          aria-label="关闭导航遮罩"
          type="button"
        />
      )}

      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 264 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-y-3 left-3 z-40 overflow-hidden rounded-[1.35rem] border border-border/75 bg-surface/92 shadow-shell backdrop-blur-xl md:h-[calc(100dvh-1.5rem)] ${mobileOpen ? 'translate-x-0' : '-translate-x-[112%] md:translate-x-0'}`}
      >
        <div className="flex h-full flex-col p-3">
          <div className="flex items-center justify-between gap-2 px-1 py-2">
            <Logo compact={collapsed} />
            <button
              type="button"
              onClick={onCloseMobile}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-cream hover:text-ink md:hidden"
              aria-label="关闭导航"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-cream hover:text-ink md:grid"
              aria-label={collapsed ? '展开导航' : '收起导航'}
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          <nav className="mt-5 space-y-4" aria-label="主导航">
            {navGroups.map((group) => (
              <div key={group.title}>
                {!collapsed && (
                  <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted/58">
                    {group.title}
                  </div>
                )}
                <div className="space-y-1">
                  {group.items.map(({ id, label, icon: Icon }) => {
                    const active = activePage === id
                    return (
                      <button
                        key={id}
                        type="button"
                        data-page={id}
                        onClick={() => onNavigate(id)}
                        title={collapsed ? `${group.title} / ${label}` : undefined}
                        className={`group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/25 active:scale-[0.99] ${
                          active ? 'bg-ink text-surface' : 'text-muted hover:bg-cream hover:text-ink'
                        } ${collapsed ? 'justify-center' : ''}`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-surface' : 'text-muted group-hover:text-ink'}`} aria-hidden="true" />
                        {!collapsed && <span className="truncate">{label}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className={`mt-auto rounded-xl border border-border bg-cream/55 px-3 py-3 ${collapsed ? 'text-center' : ''}`}>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {!collapsed && 'Ready'}
            </div>
          </div>
        </div>
      </motion.aside>

      <button
        type="button"
        onClick={onOpenMobile}
        className="fixed left-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-xl border border-border bg-surface text-ink shadow-paper md:hidden"
        aria-label="打开导航"
      >
        <Menu className="h-5 w-5" />
      </button>
    </>
  )
}
