import { useMemo, type ReactNode } from 'react'

import type { DashboardTask } from './TaskManagementDashboard.tsx'

export type TeamPresence = 'online' | 'away' | 'offline'

export type TeamMember = {
  id: string
  name: string
  role: string
  avatarUrl?: string
  presence: TeamPresence
}

export type ActivityItem = {
  id: string
  actor: string
  action: string
  target?: string
  timeLabel: string
  tone?: 'default' | 'success' | 'warning'
}

export type ProjectHealth = 'on_track' | 'at_risk' | 'delayed'

export type ProjectSnapshot = {
  name: string
  code: string
  description: string
  sprintLabel: string
  sprintProgressPercent: number
  daysRemaining: number
  health: ProjectHealth
}

export type WeeklyVelocityPoint = { label: string; completed: number }

export type CollaborationOverviewProps = {
  project: ProjectSnapshot
  teamMembers: TeamMember[]
  weeklyVelocity: WeeklyVelocityPoint[]
  tasks: DashboardTask[]
  activities: ActivityItem[]
  onQuickAction: (actionId: string) => void
  onViewAllTasks?: () => void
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

function healthLabel(h: ProjectHealth): string {
  if (h === 'on_track') return 'On track'
  if (h === 'at_risk') return 'At risk'
  return 'Delayed'
}

function healthStyles(h: ProjectHealth): string {
  if (h === 'on_track') return 'bg-emerald-500/15 text-emerald-900 ring-emerald-500/25 dark:text-emerald-100'
  if (h === 'at_risk') return 'bg-amber-500/15 text-amber-950 ring-amber-500/30 dark:text-amber-50'
  return 'bg-red-500/15 text-red-950 ring-red-500/25 dark:text-red-50'
}

function presenceRing(p: TeamPresence): string {
  if (p === 'online') return 'ring-emerald-500'
  if (p === 'away') return 'ring-amber-400'
  return 'ring-zinc-400 dark:ring-zinc-600'
}

function presenceLabel(p: TeamPresence): string {
  if (p === 'online') return 'Online'
  if (p === 'away') return 'Away'
  return 'Offline'
}

function IconSpark() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
      <path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z" strokeLinejoin="round" />
      <path d="M5 19h4M15 19h4" strokeLinecap="round" />
    </svg>
  )
}

function IconUserPlus() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 8v6M23 11h-6" strokeLinecap="round" />
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
      <rect x={3} y={5} width={18} height={16} rx={2} strokeLinejoin="round" />
      <path d="M16 3v4M8 3v4M3 11h18" strokeLinecap="round" />
    </svg>
  )
}

function IconDownload() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5" aria-hidden>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const QUICK_ACTIONS: { id: string; label: string; icon: () => ReactNode }[] = [
  { id: 'new-task', label: 'New task', icon: IconSpark },
  { id: 'invite', label: 'Invite teammate', icon: IconUserPlus },
  { id: 'sprint-review', label: 'Sprint review', icon: IconCalendar },
  { id: 'export-board', label: 'Export board', icon: IconDownload },
]

function ProjectOverviewCard({ project }: { project: ProjectSnapshot }) {
  return (
    <section
      aria-labelledby="project-overview-heading"
      className="rounded-2xl border border-zinc-200/95 bg-gradient-to-br from-white via-violet-50/40 to-white p-6 shadow-sm dark:border-zinc-700 dark:from-zinc-900 dark:via-violet-950/35 dark:to-zinc-950"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-medium text-violet-700 text-xs uppercase tracking-wider dark:text-violet-300">{project.code}</p>
          <h2 id="project-overview-heading" className="mt-1 font-semibold text-2xl text-zinc-900 tracking-tight dark:text-zinc-50">
            {project.name}
          </h2>
          <p className="mt-2 max-w-2xl text-pretty text-sm text-zinc-600 leading-relaxed dark:text-zinc-400">{project.description}</p>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center self-start rounded-full px-3 py-1 font-semibold text-xs ring-1 ring-inset',
            healthStyles(project.health),
          )}
        >
          {healthLabel(project.health)}
        </span>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <p className="font-medium text-sm text-zinc-700 dark:text-zinc-300">{project.sprintLabel}</p>
          <p className="text-sm text-zinc-500 tabular-nums dark:text-zinc-400">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">{project.sprintProgressPercent}%</span>
            <span className="mx-1">·</span>
            {project.daysRemaining} days left
          </p>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-zinc-200/90 dark:bg-zinc-800"
          role="progressbar"
          aria-valuenow={project.sprintProgressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Sprint progress ${project.sprintProgressPercent} percent`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 motion-safe:transition-[width] motion-safe:duration-500"
            style={{ width: `${Math.min(100, Math.max(0, project.sprintProgressPercent))}%` }}
          />
        </div>
      </div>
    </section>
  )
}

function TeamAvatarStrip({ members }: { members: TeamMember[] }) {
  return (
    <section aria-labelledby="team-roster-heading" className="rounded-2xl border border-zinc-200/95 bg-white/95 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="team-roster-heading" className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
            Team on this project
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{members.length} people · presence from calendar and activity</p>
        </div>
        <ul className="-space-x-2 flex max-w-full items-center overflow-x-auto py-1 pl-2" aria-label="Team member avatars">
          {members.map((m, i) => (
            <li key={m.id} className="relative shrink-0" style={{ zIndex: members.length - i }}>
              <div
                className={cn(
                  'relative rounded-full ring-2 ring-white dark:ring-zinc-900',
                  presenceRing(m.presence),
                )}
                title={`${m.name} — ${m.role} (${presenceLabel(m.presence)})`}
              >
                {m.avatarUrl ? (
                  <img
                    src={m.avatarUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
                  />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full border border-zinc-200 bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-semibold text-white dark:border-zinc-700">
                    {initialsFrom(m.name)}
                  </span>
                )}
                <span className="sr-only">
                  {m.name}, {m.role}, {presenceLabel(m.presence)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function StatusDistributionChart({ tasks }: { tasks: DashboardTask[] }) {
  const counts = useMemo(() => {
    const c = { todo: 0, in_progress: 0, done: 0 }
    for (const t of tasks) {
      c[t.status] += 1
    }
    return c
  }, [tasks])
  const { todo, in_progress, done } = counts

  const segments = [
    { key: 'todo', label: 'To do', value: todo, className: 'bg-zinc-400 dark:bg-zinc-600' },
    { key: 'ip', label: 'In progress', value: in_progress, className: 'bg-blue-500 dark:bg-blue-500' },
    { key: 'done', label: 'Done', value: done, className: 'bg-emerald-500 dark:bg-emerald-500' },
  ]

  return (
    <section aria-labelledby="chart-status-heading" className="rounded-2xl border border-zinc-200/95 bg-white/95 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <h2 id="chart-status-heading" className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
        Task status mix
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Live breakdown from your board</p>
      <div
        className="mt-4 flex h-4 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
        role="img"
        aria-label={`${todo} to do, ${in_progress} in progress, ${done} completed, out of ${tasks.length} tasks`}
      >
        {segments.map((s) =>
          s.value > 0 ? (
            <div
              key={s.key}
              className={cn(s.className, 'motion-safe:transition-[flex-grow] motion-safe:duration-300')}
              style={{ flexGrow: s.value }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-4 text-sm">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className={cn('size-2.5 rounded-full', s.className)} aria-hidden />
            <span className="text-zinc-700 dark:text-zinc-300">
              {s.label}: <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{s.value}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-500">Total tasks: {tasks.length}</p>
    </section>
  )
}

function WeeklyVelocityChart({ points }: { points: WeeklyVelocityPoint[] }) {
  const max = useMemo(() => Math.max(1, ...points.map((p) => p.completed)), [points])

  return (
    <section aria-labelledby="chart-velocity-heading" className="rounded-2xl border border-zinc-200/95 bg-white/95 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <h2 id="chart-velocity-heading" className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
        Completed per day
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Last week · demo trend data</p>
      <div className="mt-5 flex h-36 items-end justify-between gap-1 sm:gap-2" role="list" aria-label="Daily completions">
        {points.map((p) => {
          const h = Math.round((p.completed / max) * 100)
          return (
            <div key={p.label} className="flex min-w-0 flex-1 flex-col items-center gap-2" role="listitem">
              <div className="flex h-28 w-full max-w-[3rem] items-end justify-center sm:max-w-none">
                <div
                  className="w-[72%] max-w-10 rounded-t-lg bg-gradient-to-t from-violet-700 to-violet-400 dark:from-violet-600 dark:to-violet-300/90 motion-safe:transition-[height] motion-safe:duration-500"
                  style={{ height: `${Math.max(8, h)}%` }}
                  title={`${p.completed} on ${p.label}`}
                />
              </div>
              <span className="truncate text-[10px] font-medium text-zinc-500 uppercase tracking-wide sm:text-xs dark:text-zinc-400">
                {p.label}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <section aria-labelledby="activity-feed-heading" className="flex max-h-[min(22rem,50vh)] flex-col rounded-2xl border border-zinc-200/95 bg-white/95 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90">
      <div className="border-zinc-100 border-b px-5 py-4 dark:border-zinc-800">
        <h2 id="activity-feed-heading" className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">
          Recent activity
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Latest moves across the workspace</p>
      </div>
      <ul className="flex-1 space-y-0 overflow-y-auto overscroll-contain px-2 py-2" aria-live="polite" aria-relevant="additions">
        {items.map((a) => (
          <li
            key={a.id}
            className={cn(
              'rounded-xl px-3 py-3 text-sm',
              a.tone === 'success' && 'bg-emerald-500/8 dark:bg-emerald-500/12',
              a.tone === 'warning' && 'bg-amber-500/8 dark:bg-amber-500/12',
              (!a.tone || a.tone === 'default') && 'hover:bg-zinc-50 dark:hover:bg-zinc-800/80',
            )}
          >
            <p className="text-zinc-900 dark:text-zinc-100">
              <span className="font-semibold">{a.actor}</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{a.action}</span>
              {a.target ? (
                <>
                  {' '}
                  <span className="font-medium text-violet-700 dark:text-violet-300">{a.target}</span>
                </>
              ) : null}
            </p>
            <p className="mt-1 text-xs text-zinc-500 tabular-nums dark:text-zinc-500">{a.timeLabel}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function QuickActionsBar({ onAction }: { onAction: (id: string) => void }) {
  return (
    <section aria-label="Quick actions" className="rounded-2xl border border-zinc-200/95 bg-zinc-50/80 p-4 dark:border-zinc-700 dark:bg-zinc-900/60">
      <p className="mb-3 font-medium text-sm text-zinc-600 dark:text-zinc-400">Quick actions</p>
      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((a) => {
          const Icon = a.icon
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onAction(a.id)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-violet-200 bg-white px-3 py-2 font-medium text-sm text-violet-900 shadow-sm transition-colors hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:border-violet-800/80 dark:bg-violet-950/40 dark:text-violet-100 dark:hover:bg-violet-950/70 dark:focus-visible:ring-offset-zinc-950"
            >
              <Icon />
              {a.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function CollaborationOverview({
  project,
  teamMembers,
  weeklyVelocity,
  tasks,
  activities,
  onQuickAction,
  onViewAllTasks,
}: CollaborationOverviewProps) {
  const priorityPreview = useMemo(() => {
    const score = (t: DashboardTask): number => {
      let s = 0
      if (t.priority === 'high') s += 3
      else if (t.priority === 'medium') s += 2
      else s += 1
      if (t.status === 'in_progress') s += 2
      if (t.status === 'todo') s += 1
      return s
    }
    return [...tasks].sort((a, b) => score(b) - score(a)).slice(0, 4)
  }, [tasks])

  return (
    <div className="space-y-6">
      <ProjectOverviewCard project={project} />

      <QuickActionsBar onAction={onQuickAction} />

      <TeamAvatarStrip members={teamMembers} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StatusDistributionChart tasks={tasks} />
        <WeeklyVelocityChart points={weeklyVelocity} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <ActivityFeed items={activities} />
        </div>
        <div className="space-y-3 xl:col-span-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-semibold text-lg text-zinc-900 dark:text-zinc-50">Priority tasks</h2>
            {onViewAllTasks ? (
              <button
                type="button"
                onClick={onViewAllTasks}
                className="font-medium text-sm text-violet-700 underline-offset-2 hover:underline dark:text-violet-300"
              >
                View all tasks
              </button>
            ) : null}
          </div>
          <ul className="space-y-2" aria-label="Priority task previews">
            {priorityPreview.map((t) => (
              <li
                key={t.id}
                className="rounded-xl border border-zinc-200/90 bg-white/90 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-900/80"
              >
                <p className="font-medium text-sm text-zinc-900 dark:text-zinc-100">{t.title}</p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.status === 'todo' ? 'To do' : t.status === 'in_progress' ? 'In progress' : 'Done'}
                  {t.assignee ? ` · ${t.assignee}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function ReportsHighlightPanel({
  tasks,
  weeklyVelocity,
}: {
  tasks: DashboardTask[]
  weeklyVelocity: WeeklyVelocityPoint[]
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-200/95 bg-white/95 p-5 dark:border-zinc-700 dark:bg-zinc-900/90">
        <h2 className="font-semibold text-xl text-zinc-900 dark:text-zinc-50">Delivery insights</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Deeper cuts of the same live metrics you see on the overview. Connect your warehouse or PM tool to replace
          demo series.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <StatusDistributionChart tasks={tasks} />
        <WeeklyVelocityChart points={weeklyVelocity} />
      </div>
    </div>
  )
}

export function TeamDirectoryPanel({ members }: { members: TeamMember[] }) {
  return (
    <section aria-labelledby="team-directory-heading" className="space-y-4">
      <div>
        <h2 id="team-directory-heading" className="font-semibold text-xl text-zinc-900 dark:text-zinc-50">
          Team directory
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Roles and presence for this workspace.</p>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {members.map((m) => (
          <li
            key={m.id}
            className="flex gap-4 rounded-2xl border border-zinc-200/95 bg-white/95 p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/90"
          >
            <div className={cn('relative shrink-0 self-start rounded-full ring-2 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950', presenceRing(m.presence))}>
              {m.avatarUrl ? (
                <img src={m.avatarUrl} alt="" width={48} height={48} className="size-12 rounded-full border border-zinc-200 object-cover dark:border-zinc-700" />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-full border border-zinc-200 bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-semibold text-white dark:border-zinc-700">
                  {initialsFrom(m.name)}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-zinc-900 dark:text-zinc-50">{m.name}</p>
              <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{m.role}</p>
              <p className="mt-2 inline-flex rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {presenceLabel(m.presence)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
