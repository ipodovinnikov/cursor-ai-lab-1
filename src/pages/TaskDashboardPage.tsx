import { useCallback, useMemo, useState } from 'react'

import type { ActivityItem, ProjectSnapshot, TeamMember, WeeklyVelocityPoint } from '../components/task-dashboard/CollaborationOverview.tsx'
import {
  TaskManagementDashboard,
  type DashboardNavItem,
  type DashboardStat,
  type DashboardTask,
} from '../components/task-dashboard/TaskManagementDashboard.tsx'

const NAV_ITEMS: DashboardNavItem[] = [
  { id: 'overview', label: 'Overview', href: '#' },
  { id: 'tasks', label: 'Tasks', href: '#' },
  { id: 'reports', label: 'Reports', href: '#' },
  { id: 'team', label: 'Team', href: '#' },
]

const CURRENT_USER = 'Alex Rivera'

const INITIAL_TASKS: DashboardTask[] = [
  {
    id: 'a1',
    title: 'Finalize checkout flow mocks',
    description: 'Responsive states for errors, promo codes empty cart, Apple Pay unavailable.',
    status: 'in_progress',
    priority: 'high',
    dueDate: 'May 09',
    assignee: 'Morgan Chen',
  },
  {
    id: 'a2',
    title: 'API contract for webhook retries',
    status: 'todo',
    priority: 'medium',
    dueDate: 'May 12',
    assignee: 'Riley Park',
    overdue: true,
  },
  {
    id: 'a3',
    title: 'Security review — exports',
    description: 'Throttle bulk CSV exports and audit log confirmations.',
    status: 'todo',
    priority: 'high',
    dueDate: 'May 14',
    assignee: 'Dr. Elena Vasquez',
    overdue: true,
  },
  {
    id: 'a4',
    title: 'Mobile nav regression',
    status: 'done',
    priority: 'low',
    dueDate: 'May 06',
    assignee: 'Casey Brooks',
  },
  {
    id: 'a5',
    title: 'Onboarding drip copy QA',
    status: 'in_progress',
    priority: 'medium',
    assignee: 'Jamie Okada',
  },
  {
    id: 'a6',
    title: 'Dark mode parity check',
    description: 'Charts, empty states, and tables on legacy reports.',
    status: 'todo',
    priority: 'low',
    dueDate: 'May 21',
  },
]

const PROJECT: ProjectSnapshot = {
  name: 'Checkout relaunch',
  code: 'PRJ-204 · Design × Eng',
  description:
    'Unify cart, payment, and post-purchase emails before the regional pilot. Workstreams stay in sync through shared definitions of done and a single activity stream.',
  sprintLabel: 'Sprint 24 — polish & hardening',
  sprintProgressPercent: 68,
  daysRemaining: 5,
  health: 'on_track',
}

const TEAM_MEMBERS: TeamMember[] = [
  { id: 'm1', name: 'Morgan Chen', role: 'Product design', avatarUrl: '/favicon.svg', presence: 'online' },
  { id: 'm2', name: 'Riley Park', role: 'Backend engineer', presence: 'away' },
  { id: 'm3', name: 'Dr. Elena Vasquez', role: 'Security', presence: 'online' },
  { id: 'm4', name: 'Casey Brooks', role: 'Mobile', avatarUrl: '/favicon.svg', presence: 'offline' },
  { id: 'm5', name: 'Jamie Okada', role: 'Content design', presence: 'online' },
  { id: 'm6', name: 'Alex Rivera', role: 'Engineering lead', avatarUrl: '/favicon.svg', presence: 'online' },
]

const WEEKLY_VELOCITY: WeeklyVelocityPoint[] = [
  { label: 'Mon', completed: 3 },
  { label: 'Tue', completed: 5 },
  { label: 'Wed', completed: 2 },
  { label: 'Thu', completed: 6 },
  { label: 'Fri', completed: 4 },
  { label: 'Sat', completed: 1 },
  { label: 'Sun', completed: 0 },
]

const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act1',
    actor: 'Morgan Chen',
    action: 'moved to review',
    target: 'Finalize checkout flow mocks',
    timeLabel: '12 min ago',
  },
  {
    id: 'act2',
    actor: 'Riley Park',
    action: 'commented on',
    target: 'API contract for webhook retries',
    timeLabel: '48 min ago',
  },
  {
    id: 'act3',
    actor: 'Jamie Okada',
    action: 'approved copy for',
    target: 'Onboarding drip QA',
    timeLabel: '2 hr ago',
    tone: 'success',
  },
  {
    id: 'act4',
    actor: 'Dr. Elena Vasquez',
    action: 'flagged risk on',
    target: 'Security review — exports',
    timeLabel: 'Yesterday · 4:18 PM',
    tone: 'warning',
  },
]

const PAGE_TITLES: Record<string, string> = {
  overview: 'Overview',
  tasks: 'Tasks queue',
  reports: 'Reports',
  team: 'Team planner',
}

function buildStatsFromTasks(tasks: DashboardTask[]): DashboardStat[] {
  const open = tasks.filter((t) => t.status === 'todo' || t.status === 'in_progress').length
  const done = tasks.filter((t) => t.status === 'done').length
  const overdue = tasks.filter((t) => t.overdue && t.status !== 'done').length
  return [
    {
      id: 'open',
      label: 'Open',
      value: String(open),
      hint: 'To do + in progress on this board',
      deltaLabel: `${open} items`,
      trend: 'neutral',
    },
    {
      id: 'done',
      label: 'Completed',
      value: String(done),
      deltaLabel: 'Rolling window',
      trend: 'neutral',
    },
    {
      id: 'overdue',
      label: 'Overdue',
      value: String(overdue),
      deltaLabel: overdue === 0 ? 'Clear runway' : 'Needs attention',
      trend: 'neutral',
    },
    { id: 'cycle', label: 'Median cycle days', value: '3.8', hint: 'Assigned to done · demo metric' },
  ]
}

export function TaskDashboardPage() {
  const [activeNav, setActiveNav] = useState('overview')
  const [tasks, setTasks] = useState<DashboardTask[]>(INITIAL_TASKS)
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES)

  const title = PAGE_TITLES[activeNav] ?? PAGE_TITLES.overview

  const stats = useMemo(() => buildStatsFromTasks(tasks), [tasks])

  const pushActivity = useCallback((entry: Omit<ActivityItem, 'id'> & { id?: string }) => {
    const id = entry.id ?? `act-${Date.now()}`
    setActivities((prev) => [{ ...entry, id }, ...prev].slice(0, 24))
  }, [])

  const handleQuickAction = useCallback(
    (actionId: string) => {
      const timeLabel = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

      if (actionId === 'new-task') {
        const newId = `t-${Date.now()}`
        const titleNew = 'Untitled task'
        setTasks((prev) => [
          {
            id: newId,
            title: titleNew,
            description: 'Created from quick actions — assign an owner and set acceptance criteria.',
            status: 'todo',
            priority: 'medium',
            dueDate: 'May 30',
            assignee: CURRENT_USER,
          },
          ...prev,
        ])
        pushActivity({
          actor: CURRENT_USER,
          action: 'created',
          target: titleNew,
          timeLabel,
          tone: 'success',
        })
        return
      }

      if (actionId === 'invite') {
        pushActivity({
          actor: CURRENT_USER,
          action: 'sent calendar invite',
          target: 'Team design critique',
          timeLabel,
        })
        return
      }

      if (actionId === 'sprint-review') {
        pushActivity({
          actor: CURRENT_USER,
          action: 'scheduled',
          target: 'Sprint 24 review · Fri 2:00 PM',
          timeLabel,
        })
        return
      }

      if (actionId === 'export-board') {
        pushActivity({
          actor: CURRENT_USER,
          action: 'exported snapshot',
          target: 'Northwind Planner board',
          timeLabel,
        })
      }
    },
    [pushActivity],
  )

  return (
    <>
      <header className="mx-auto max-w-6xl pb-8 text-center">
        <p className="font-medium text-sm text-violet-600 uppercase tracking-wide dark:text-violet-400">Component demo</p>
        <h1 className="mt-2 font-semibold text-3xl text-zinc-900 tracking-tight dark:text-zinc-50">
          Team task dashboard
        </h1>
        <p className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400">
          Project overview, roster, progress visuals, live activity, and quick actions—wired through shared React state.
          The shell keeps the responsive drawer, sticky header, and motion-safe transitions from the original layout.
        </p>
      </header>

      <TaskManagementDashboard
        appName="Northwind Planner"
        pageTitle={title}
        sidebarLabel="Primary navigation"
        navItems={NAV_ITEMS}
        activeNavId={activeNav}
        onNavActivate={setActiveNav}
        stats={stats}
        tasks={tasks}
        collaboration={{
          project: PROJECT,
          teamMembers: TEAM_MEMBERS,
          weeklyVelocity: WEEKLY_VELOCITY,
          activities,
          onQuickAction: handleQuickAction,
        }}
        user={{
          name: 'Alex Rivera',
          hint: 'northwind.design',
          avatarUrl: '/favicon.svg',
          menuItems: [
            { id: 'profile', label: 'Profile', href: '#' },
            { id: 'preferences', label: 'Preferences', href: '#' },
            { id: 'signout', label: 'Sign out', onClick: () => {} },
          ],
        }}
        className="mx-auto max-w-6xl shadow-zinc-900/13"
      />
    </>
  )
}
