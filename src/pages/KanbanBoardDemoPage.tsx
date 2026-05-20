import { useCallback, useState } from 'react'

import {
  KanbanBoard,
  type KanbanColumnId,
  type KanbanTask,
} from '../components/kanban/KanbanBoard.tsx'

const INITIAL: KanbanTask[] = [
  {
    id: 'k1',
    title: 'Draft API error envelopes',
    description: 'Standard shape for 4xx/5xx with trace id and user-safe message.',
    assignee: { name: 'Riley Park' },
    dueDate: 'May 18',
    priority: 'high',
    columnId: 'todo',
  },
  {
    id: 'k2',
    title: 'Empty state illustrations',
    assignee: { name: 'Morgan Chen', avatarUrl: '/favicon.svg' },
    dueDate: 'May 20',
    priority: 'medium',
    columnId: 'todo',
  },
  {
    id: 'k3',
    title: 'Webhook signing rotation',
    assignee: { name: 'Alex Rivera', avatarUrl: '/favicon.svg' },
    dueDate: 'May 16',
    priority: 'high',
    columnId: 'in_progress',
  },
  {
    id: 'k4',
    title: 'Locale fallbacks audit',
    dueDate: 'May 22',
    priority: 'low',
    columnId: 'in_progress',
  },
  {
    id: 'k5',
    title: 'Release checklist v2',
    assignee: { name: 'Jamie Okada' },
    dueDate: 'May 12',
    priority: 'medium',
    columnId: 'done',
  },
]

export function KanbanBoardDemoPage() {
  const [tasks, setTasks] = useState<KanbanTask[]>(INITIAL)

  const onTaskMove = useCallback((taskId: string, toColumn: KanbanColumnId) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, columnId: toColumn } : t)))
  }, [])

  return (
    <>
      <header className="mx-auto max-w-6xl pb-8 text-center">
        <p className="font-medium text-sm text-violet-600 uppercase tracking-wide dark:text-violet-400">Component demo</p>
        <h1 className="mt-2 font-semibold text-3xl text-zinc-900 tracking-tight dark:text-zinc-50">Kanban board</h1>
        <p className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400">
          Three columns with assignee avatars, due dates, and priority chips. Native HTML5 drag-and-drop is wired as a
          placeholder; swap in <span className="font-medium text-zinc-700 dark:text-zinc-300">@dnd-kit</span> for
          touch, keyboard, and richer motion.
        </p>
      </header>

      <KanbanBoard tasks={tasks} onTaskMove={onTaskMove} className="mx-auto max-w-6xl" />
    </>
  )
}
