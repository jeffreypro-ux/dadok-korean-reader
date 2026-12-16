import { BookA, Home, Import, Layers3, Library, Settings } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { useStudy } from '@/hooks/use-study'

const navItems = [
  { to: '/', label: '学习首页', shortLabel: '首页', icon: Home, end: true },
  { to: '/library', label: '文章库', shortLabel: '文章', icon: Library },
  { to: '/review', label: '今日复习', shortLabel: '复习', icon: Layers3 },
  { to: '/words', label: '我的词汇', shortLabel: '词汇', icon: BookA },
  { to: '/import', label: '导入文章', shortLabel: '导入', icon: Import },
]

export default function AppShell() {
  const { dueWords } = useStudy()
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-border bg-[var(--sidebar-bg)] px-5 py-7 md:flex">
        <NavLink to="/" className="group mb-10 flex items-center gap-3 rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="brand-mark">다</span>
          <span>
            <span className="block font-serif text-2xl font-semibold tracking-tight text-[var(--on-dark)]">다독</span>
            <span className="block text-xs tracking-[0.16em] text-[var(--on-dark-muted)]">韩语分级阅读</span>
          </span>
        </NavLink>
        <nav className="flex flex-1 flex-col gap-1" aria-label="主导航">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {to === '/review' && dueWords.length > 0 && <span className="nav-count">{dueWords.length}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 border-t border-border pt-5">
          <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
            <Settings size={19} strokeWidth={1.8} aria-hidden="true" />
            <span>设置与备份</span>
          </NavLink>
          <p className="mt-5 px-3 text-xs leading-5 text-[var(--on-dark-muted)]">每天 30 分钟，读懂比读完更重要。</p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur md:hidden">
        <NavLink to="/" className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="brand-mark brand-mark-small">다</span>
          <span className="font-serif text-xl font-semibold">다독</span>
        </NavLink>
        <NavLink to="/settings" aria-label="设置与备份" className="icon-button">
          <Settings size={20} aria-hidden="true" />
        </NavLink>
      </header>

      <main className="min-h-dvh pb-28 md:pb-8 md:pl-60">
        <Outlet />
      </main>

      <nav className="mobile-nav md:hidden" aria-label="移动端主导航">
        {navItems.map(({ to, shortLabel, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-active' : ''}`}>
            <span className="relative">
              <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
              {to === '/review' && dueWords.length > 0 && <span className="mobile-dot" aria-label={`${dueWords.length} 个待复习词`} />}
            </span>
            <span>{shortLabel}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
