import { type MouseEvent as ReactMouseEvent, useEffect, useId, useRef, useState } from 'react'

import {
  CollaborationOverview,
  ReportsHighlightPanel,
  TeamDirectoryPanel,
  type ActivityItem,
  type ProjectSnapshot,
  type TeamMember,
  type WeeklyVelocityPoint,
} from './CollaborationOverview.tsx'

export type DashboardNavItem = { id: string; label: string; href: string }

export type DashboardStat = {
  id: string
  label: string
  value: string
  hint?: string
  deltaLabel?: string
  trend?: 'up' | 'down' | 'neutral'
}

export type DashboardTask = {
  id: string
  title: string
  description?: string
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  assignee?: string
  overdue?: boolean
}

export type DashboardUserMenuItem =
  | { id: string; label: string; href: string }
  | { id: string; label: string; onClick: () => void }

export type TaskManagementDashboardProps = {
  appName: string
  pageTitle?: string
  sidebarLabel?: string
  navItems: DashboardNavItem[]
  activeNavId: string
  onNavActivate?: (id: string) => void
  stats: DashboardStat[]
  tasks: DashboardTask[]
  user: {
    name: string
    hint?: string
    avatarUrl?: string
    menuItems: DashboardUserMenuItem[]
  }
  /** When set, Overview / Reports / Team tabs render collaboration UI driven by parent state. */
  collaboration?: {
    project: ProjectSnapshot
    teamMembers: TeamMember[]
    weeklyVelocity: WeeklyVelocityPoint[]
    activities: ActivityItem[]
    onQuickAction: (actionId: string) => void
  }
  className?: string
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

function initialsFrom(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean)
  if (p.length === 0) return '?'
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase()
  return `${p[0][0]}${p[p.length - 1][0]}`.toUpperCase()
}

const navQuiet =
  'flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-offset-zinc-900'

const navActive =
  'flex min-h-11 items-center gap-3 rounded-xl bg-violet-600/15 px-3 font-semibold text-sm text-violet-800 shadow-sm ring-1 ring-violet-600/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:bg-violet-500/18 dark:text-violet-100 dark:ring-violet-400/30 dark:focus-visible:ring-offset-zinc-900'

function useLgBreakpoint(): boolean {
  const [lg, setLg] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = (): void => setLg(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return (): void => mq.removeEventListener('change', sync)
  }, [])
  return lg
}

function IconBoard({ active }: { active?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={cn('size-5 shrink-0', active && 'opacity-95')} aria-hidden>
      <path d="M5 21V5a2 2 0 0 1 2-2h6l8 8v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 3v6h6M9 17h8M9 13h8" strokeLinecap="round" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5 shrink-0" aria-hidden>
      <path d="m9 12 3 3L22 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 11v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconChart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5 shrink-0" aria-hidden>
      <path d="M4 21V7M12 21V11M20 21V3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconPeople() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5 shrink-0" aria-hidden>
      <circle cx={9} cy={8} r={3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 21v-1a6 6 0 0 1 10-4.5M16 21v-1a5 5 0 0 0-9-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SidebarIcon({ itemId, active }: { itemId: string; active: boolean }) {
  if (itemId === 'overview') return <IconBoard active={active} />
  if (itemId === 'tasks') return <IconCheck />
  if (itemId === 'reports') return <IconChart />
  if (itemId === 'team') return <IconPeople />
  return <span className="size-2 shrink-0 rounded-full bg-zinc-400" aria-hidden />
}

function StatWidget({ stat }: { stat: DashboardStat }) {
  const trend =
    stat.trend === 'up' ? 'Increasing' : stat.trend === 'down' ? 'Decreasing' : stat.trend === 'neutral' ? 'No change' : undefined

  return (
    <article
      className="rounded-2xl border border-zinc-200/95 bg-white/95 p-5 shadow-sm backdrop-blur-sm motion-safe:transition-[box-shadow,transform] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900/85 dark:motion-safe:hover:shadow-black/44"
      aria-labelledby={`lbl-${stat.id}`}
    >
      <h3 id={`lbl-${stat.id}`} className="font-medium text-sm text-zinc-500 uppercase tracking-wide dark:text-zinc-400">
        {stat.label}
      </h3>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <p className="font-semibold text-3xl text-zinc-900 tabular-nums dark:text-zinc-50">{stat.value}</p>
        {stat.deltaLabel ? (
          <p
            className={cn(
              'rounded-full px-2 py-0.5 font-medium text-xs',
              stat.trend === 'up' && 'bg-emerald-500/18 text-emerald-800 dark:text-emerald-200',
              stat.trend === 'down' && 'bg-red-500/15 text-red-800 dark:text-red-200',
              (stat.trend === 'neutral' || !stat.trend) && 'bg-zinc-500/14 text-zinc-700 dark:text-zinc-300',
            )}
            aria-label={[trend, stat.deltaLabel].filter(Boolean).join('. ')}
          >
            <span aria-hidden>{stat.deltaLabel}</span>
          </p>
        ) : null}
      </div>
      {stat.hint ? <p className="mt-2 text-pretty text-sm text-zinc-500 dark:text-zinc-400">{stat.hint}</p> : null}
    </article>
  )
}

const STATUS: Record<DashboardTask['status'], string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Completed',
}

const PRIORITY: Record<DashboardTask['priority'], string> = { low: 'Low', medium: 'Medium', high: 'High' }

function pClass(p: DashboardTask['priority']): string {
  if (p === 'high') return 'bg-red-500/16 text-red-900 dark:bg-red-500/22 dark:text-red-50'
  if (p === 'medium') return 'bg-amber-500/17 text-amber-950 dark:bg-amber-500/22 dark:text-amber-50'
  return 'bg-zinc-500/13 text-zinc-800 dark:bg-zinc-600/38 dark:text-zinc-50'
}

function sClass(s: DashboardTask['status']): string {
  if (s === 'done') return 'bg-emerald-500/17 text-emerald-950 dark:bg-emerald-500/22 dark:text-emerald-50'
  if (s === 'in_progress') return 'bg-blue-500/16 text-blue-950 dark:bg-blue-500/22 dark:text-blue-50'
  return 'bg-zinc-400/22 text-zinc-900 dark:bg-zinc-700/52 dark:text-zinc-50'
}

function DashboardTaskCard({ task }: { task: DashboardTask }) {
  const h = `t-${task.id}-h`
  const descId = `${h}-desc`
  const badgesId = `${h}-badges`
  const dueId = `${task.id}-due`

  const described =
    [
      ...(task.description ? [descId] : []),
      badgesId,
      ...(task.dueDate ? [dueId] : []),
    ].join(' ') || undefined

  return (
    <article
      aria-labelledby={h}
      aria-describedby={described}
      className="flex flex-col gap-4 rounded-2xl border border-zinc-200/95 bg-white/98 p-5 shadow-sm backdrop-blur-sm motion-safe:transition-[box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:border-violet-300 motion-safe:hover:shadow-lg motion-safe:hover:shadow-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900/92 dark:motion-safe:hover:border-violet-600/53 dark:motion-safe:hover:shadow-black/55"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 id={h} className="font-semibold text-lg text-zinc-900 tracking-tight dark:text-zinc-50">
            {task.title}
          </h2>
          {task.description ? (
            <p id={descId} className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
              {task.description}
            </p>
          ) : null}
        </div>
        <div id={badgesId} className="flex flex-shrink-0 flex-wrap justify-end gap-2">
          <span className={cn('rounded-full px-2.5 py-1 font-medium text-xs', sClass(task.status))}>{STATUS[task.status]}</span>
          <span className={cn('rounded-full px-2.5 py-1 font-medium text-xs', pClass(task.priority))}>{PRIORITY[task.priority]} priority</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-zinc-100 border-t pt-4 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="sr-only">{task.assignee ? `Assignee ${task.assignee}` : 'Unassigned'}</span>
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-semibold text-white shadow-inner"
            aria-hidden
          >
            {task.assignee ? initialsFrom(task.assignee) : '—'}
          </span>
          <span className="truncate font-medium text-sm text-zinc-700 dark:text-zinc-300" aria-hidden="true">
            {task.assignee ?? 'Unassigned'}
          </span>
        </div>
        <div id={dueId} className="ml-auto tabular-nums">
          <span className="text-sm text-zinc-500 uppercase tracking-wide dark:text-zinc-500">Due </span>
          <span className="font-medium text-sm text-zinc-900 dark:text-zinc-100">{task.dueDate ?? '—'}</span>
          {task.overdue && task.status !== 'done' ? (
            <span className="ml-2 rounded-full bg-red-500/18 px-2 py-0.5 font-semibold text-red-800 text-xs dark:text-red-100">
              Overdue
            </span>
          ) : null}
        </div>
      </div>
    </article>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={cn('size-4 shrink-0 text-zinc-400 motion-safe:transition-transform motion-safe:duration-200', open && 'motion-safe:-rotate-180')}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

export function TaskManagementDashboard({
  appName,
  pageTitle,
  sidebarLabel,
  navItems,
  activeNavId,
  onNavActivate,
  stats,
  tasks,
  user,
  collaboration,
  className,
}: TaskManagementDashboardProps) {
  const isLg = useLgBreakpoint()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const dashMainIdRaw = useId().replace(/:/g, '')
  const dashMainId = `${dashMainIdRaw}-dash-main`
  const asideDomId = `${dashMainIdRaw}-aside`
  const userMenuDomId = `${dashMainIdRaw}-menu`

  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const firstNavLinkRef = useRef<HTMLAnchorElement>(null)

  const heading = pageTitle ?? 'Overview'

  useEffect(() => {
    if (!drawerOpen) return
    document.body.style.overflow = 'hidden'
    queueMicrotask(() => firstNavLinkRef.current?.focus())
    return (): void => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  useEffect(() => {
    function onEscape(ev: KeyboardEvent): void {
      if (ev.key !== 'Escape') return
      setMenuOpen((o) => {
        if (o) queueMicrotask(() => menuBtnRef.current?.focus())
        return false
      })
      setDrawerOpen((o) => {
        if (o) queueMicrotask(() => burgerRef.current?.focus())
        return false
      })
    }
    document.addEventListener('keydown', onEscape)
    return (): void => document.removeEventListener('keydown', onEscape)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function tap(ev: MouseEvent): void {
      const el = menuPanelRef.current
      const t = ev.target as Node | null
      if (t && el && !el.contains(t) && !menuBtnRef.current?.contains(t)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', tap)
    return (): void => document.removeEventListener('mousedown', tap)
  }, [menuOpen])

  const navClick = (id: string): void => {
    setDrawerOpen(false)
    onNavActivate?.(id)
  }

  const sidebarNav = (
    <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto" aria-label={sidebarLabel ?? appName}>
      {navItems.map((item, idx) => {
        const active = item.id === activeNavId
        return (
          <a
            key={item.id}
            ref={idx === 0 ? firstNavLinkRef : undefined}
            href={item.href}
            className={active ? navActive : navQuiet}
            aria-current={active ? 'page' : undefined}
            onClick={(e: ReactMouseEvent) => {
              e.preventDefault()
              navClick(item.id)
            }}
          >
            <SidebarIcon itemId={item.id} active={active} />
            {item.label}
          </a>
        )
      })}
    </nav>
  )

  const headerLink =
    'rounded-lg px-3 py-2 font-medium text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-offset-zinc-900'

  return (
    <div
      className={cn(
        'relative isolate overflow-hidden rounded-2xl border border-zinc-200/98 bg-white shadow-xl shadow-zinc-900/10 motion-safe:transition-shadow motion-safe:duration-300 dark:border-zinc-700 dark:bg-zinc-950 dark:shadow-black/55',
        className,
      )}
    >
      <a
        href={`#${dashMainId}`}
        className="fixed top-44 left-3 z-[200] -translate-y-[120%] rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md focus-visible:z-[210] focus-visible:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-violet-700 motion-safe:transition-transform motion-safe:duration-150 dark:bg-violet-500 dark:focus-visible:ring-offset-zinc-950"
      >
        Skip to main content
      </a>

      {/* Mobile drawer backdrop */}
      <button
        type="button"
        tabIndex={drawerOpen && !isLg ? 0 : -1}
        aria-label="Close sidebar"
        className={cn(
          'fixed inset-0 z-[80] bg-zinc-950/50 backdrop-blur-sm motion-safe:transition-opacity motion-safe:duration-300 lg:hidden',
          drawerOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setDrawerOpen(false)}
      />

      <div className="flex min-h-[32rem] lg:min-h-[42rem]">
        {/* Sidebar */}
        <aside
          id={asideDomId}
          className={cn(
            'z-[90] flex w-64 shrink-0 flex-col border-zinc-200 bg-zinc-50/92 px-4 py-5 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95 motion-safe:transition-transform motion-safe:duration-300 motion-reduce:transition-none',
            isLg ? 'relative border-r translate-x-0' : cn(
              'fixed left-0 top-[clamp(8rem,22vh,10rem)] max-h-[min(32rem,calc(100dvh-11rem))] overflow-y-auto rounded-r-3xl border shadow-2xl',
              drawerOpen ? 'translate-x-0' : '-translate-x-full opacity-98 pointer-events-none',
            ),
          )}
          aria-label={sidebarLabel ?? 'Sidebar'}
          {...(!isLg && !drawerOpen ? { inert: true } : {})}
        >
          <div className="flex items-start justify-between gap-2 lg:hidden">
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">{appName}</p>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close sidebar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5" aria-hidden>
                <path d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="hidden font-semibold text-zinc-900 lg:block dark:text-zinc-50">{appName}</div>
          {sidebarNav}
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-[70] border-zinc-200 border-b bg-white/93 px-4 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/93">
            <div className="flex flex-wrap items-center gap-4">
              <button
                ref={burgerRef}
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-zinc-200 text-zinc-800 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 lg:hidden dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
                onClick={() => setDrawerOpen((v) => !v)}
                aria-expanded={drawerOpen}
                aria-controls={asideDomId}
              >
                <span className="sr-only">{drawerOpen ? 'Close sidebar' : 'Open sidebar menu'}</span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-6" aria-hidden>
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>

              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold text-lg text-zinc-900 capitalize dark:text-zinc-50">{heading}</h2>
                <p className="sr-only">Dashboard main region</p>
              </div>

              <button type="button" className={cn(headerLink, 'hidden sm:inline-flex sm:items-center sm:justify-center')} aria-label="Notifications (demo placeholder)">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-6" aria-hidden>
                  <path d="M10 21h4M14 21a2 2 0 1 1-4 0m5-13V8a5 5 0 1 0-10 0v3l-2 7h14l-2-7Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="relative">
                <button
                  ref={menuBtnRef}
                  type="button"
                  className="flex min-h-11 max-w-[14rem] items-center gap-2 rounded-xl border border-zinc-200 bg-white px-2 py-1.5 text-left hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-controls={userMenuDomId}
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" width={32} height={32} className="size-8 rounded-full border border-zinc-200 object-cover dark:border-zinc-700" />
                  ) : (
                    <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-semibold text-white">
                      {initialsFrom(user.name)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    <span className="block truncate font-medium text-sm">{user.name}</span>
                    {user.hint ? <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{user.hint}</span> : null}
                  </span>
                  <Chevron open={menuOpen} />
                </button>

                <div
                  id={userMenuDomId}
                  role="menu"
                  aria-label="User menu"
                  ref={menuPanelRef}
                  className={cn(
                    'absolute right-0 z-[96] mt-2 min-w-[12rem] rounded-xl border border-zinc-200 bg-white py-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-950 motion-safe:transition-[opacity,transform]',
                    menuOpen ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none invisible translate-y-1 opacity-0',
                  )}
                >
                  {user.menuItems.map((mi) =>
                    'href' in mi ? (
                      <a
                        key={mi.id}
                        role="menuitem"
                        href={mi.href}
                        className={`${headerLink} block w-full px-4 py-2`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {mi.label}
                      </a>
                    ) : (
                      <button
                        key={mi.id}
                        role="menuitem"
                        type="button"
                        className={`${headerLink} block w-full px-4 py-2 text-left`}
                        onClick={() => {
                          setMenuOpen(false)
                          mi.onClick()
                        }}
                      >
                        {mi.label}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>
          </header>

          <main id={dashMainId} tabIndex={-1} className="min-h-[16rem] flex-1 px-4 py-6 lg:px-8" aria-labelledby={`${dashMainId}-ttl`}>
            <h3 id={`${dashMainId}-ttl`} className="sr-only">
              Workspace — {heading}
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" role="region" aria-label="Statistics summary">
              {stats.map((s) => (
                <StatWidget key={s.id} stat={s} />
              ))}
            </div>

            {activeNavId === 'overview' && collaboration ? (
              <div className="mt-10 space-y-10" role="region" aria-label="Project collaboration overview">
                <CollaborationOverview
                  project={collaboration.project}
                  teamMembers={collaboration.teamMembers}
                  weeklyVelocity={collaboration.weeklyVelocity}
                  tasks={tasks}
                  activities={collaboration.activities}
                  onQuickAction={collaboration.onQuickAction}
                  onViewAllTasks={() => onNavActivate?.('tasks')}
                />
              </div>
            ) : null}

            {activeNavId === 'reports' && collaboration ? (
              <div className="mt-10" role="region" aria-label="Reports and analytics">
                <ReportsHighlightPanel tasks={tasks} weeklyVelocity={collaboration.weeklyVelocity} />
              </div>
            ) : null}

            {activeNavId === 'team' && collaboration ? (
              <div className="mt-10" role="region" aria-label="Team workspace">
                <TeamDirectoryPanel members={collaboration.teamMembers} />
              </div>
            ) : null}

            {(activeNavId === 'tasks' || !collaboration) ? (
              <div className="mt-10" role="region" aria-label="Tasks">
                <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <h4 className="font-semibold text-xl text-zinc-900 tracking-tight dark:text-zinc-50">Recent tasks</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {collaboration ? 'Board synced from workspace state' : 'Sorted by nearest due date · read-only demo'}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                  {tasks.map((t) => (
                    <DashboardTaskCard key={t.id} task={t} />
                  ))}
                </div>
              </div>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  )
}
