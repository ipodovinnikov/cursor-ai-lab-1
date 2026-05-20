import { useCallback, useId, useMemo, useState, type DragEvent } from 'react'

export type KanbanColumnId = 'todo' | 'in_progress' | 'done'

export type KanbanPriority = 'low' | 'medium' | 'high'

export type KanbanAssignee = {
  name: string
  avatarUrl?: string
}

export type KanbanTask = {
  id: string
  title: string
  description?: string
  assignee?: KanbanAssignee
  dueDate?: string
  priority: KanbanPriority
  columnId: KanbanColumnId
}

export type KanbanBoardProps = {
  tasks: KanbanTask[]
  /**
   * Called when a card is dropped on a column (HTML5 DnD placeholder — swap for @dnd-kit or similar for
   * touch, multi-drag, and animations).
   */
  onTaskMove?: (taskId: string, toColumn: KanbanColumnId) => void
  className?: string
}

const COLUMNS: { id: KanbanColumnId; title: string; subtitle: string }[] = [
  { id: 'todo', title: 'To do', subtitle: 'Ready to pick up' },
  { id: 'in_progress', title: 'In progress', subtitle: 'Active work' },
  { id: 'done', title: 'Done', subtitle: 'Shipped or verified' },
]

const PRIORITY_LABEL: Record<KanbanPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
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

function priorityClass(p: KanbanPriority): string {
  if (p === 'high') return 'bg-red-500/16 text-red-900 dark:bg-red-500/22 dark:text-red-50'
  if (p === 'medium') return 'bg-amber-500/17 text-amber-950 dark:bg-amber-500/22 dark:text-amber-50'
  return 'bg-zinc-500/13 text-zinc-800 dark:bg-zinc-600/38 dark:text-zinc-50'
}

const MIME = 'application/x-kanban-task-id'

function KanbanTaskCard({
  task,
  draggingId,
  onTaskMoveEnabled,
  onDragStart,
  onDragEnd,
}: {
  task: KanbanTask
  draggingId: string | null
  onTaskMoveEnabled: boolean
  onDragStart: (taskId: string) => void
  onDragEnd: () => void
}) {
  const titleId = `kb-title-${task.id}`
  const dragging = draggingId === task.id

  const handleDragStart = (e: DragEvent<HTMLElement>): void => {
    if (!onTaskMoveEnabled) return
    onDragStart(task.id)
    e.dataTransfer.setData(MIME, task.id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', task.title)
  }

  return (
    <article
      draggable={onTaskMoveEnabled}
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      aria-labelledby={titleId}
      className={cn(
        'rounded-xl border border-zinc-200/95 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/95',
        onTaskMoveEnabled &&
          'cursor-grab motion-safe:transition-[opacity,box-shadow,transform] motion-safe:duration-200 active:cursor-grabbing',
        onTaskMoveEnabled && 'motion-safe:hover:border-violet-300 motion-safe:hover:shadow-md dark:motion-safe:hover:border-violet-600/45',
        !onTaskMoveEnabled && 'cursor-default',
        dragging && 'scale-[0.98] opacity-60 ring-2 ring-violet-400/60 dark:ring-violet-500/50',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 id={titleId} className="min-w-0 flex-1 font-semibold text-sm text-zinc-900 leading-snug dark:text-zinc-50">
          {task.title}
        </h3>
        <span
          className={cn('shrink-0 rounded-full px-2 py-0.5 font-medium text-[10px] uppercase tracking-wide', priorityClass(task.priority))}
          title={`Priority: ${PRIORITY_LABEL[task.priority]}`}
        >
          {PRIORITY_LABEL[task.priority]}
        </span>
      </div>
      {task.description ? (
        <p className="mt-2 line-clamp-2 text-xs text-zinc-600 leading-relaxed dark:text-zinc-400">{task.description}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-zinc-100 border-t pt-3 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-2">
          {task.assignee ? (
            <>
              {task.assignee.avatarUrl ? (
                <img
                  src={task.assignee.avatarUrl}
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-zinc-600"
                />
              ) : (
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-semibold text-white"
                  aria-hidden
                >
                  {initialsFrom(task.assignee.name)}
                </span>
              )}
              <span className="truncate text-xs font-medium text-zinc-700 dark:text-zinc-300">{task.assignee.name}</span>
            </>
          ) : (
            <span className="text-xs text-zinc-500 italic dark:text-zinc-500">Unassigned</span>
          )}
        </div>
        <div className="shrink-0 text-right">
          <span className="sr-only">Due date</span>
          <time className="text-xs font-medium text-zinc-600 tabular-nums dark:text-zinc-400">{task.dueDate ?? '—'}</time>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-zinc-400 uppercase tracking-wider dark:text-zinc-500">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="size-3.5 shrink-0" aria-hidden>
          <path d="M8 1a1.5 1.5 0 0 1 1.5 1.5v.563A4 4 0 0 1 14 7v4.5A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5V7a4 4 0 0 1 3.5-3.937V2.5A1.5 1.5 0 0 1 8 1Z" />
        </svg>
        {onTaskMoveEnabled ? 'Drag to move · swap for @dnd-kit' : 'Read-only · pass onTaskMove for DnD'}
      </p>
    </article>
  )
}

export function KanbanBoard({ tasks, onTaskMove, className }: KanbanBoardProps) {
  const baseId = useId().replace(/:/g, '')
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<KanbanColumnId | null>(null)

  const byColumn = useMemo(() => {
    const map: Record<KanbanColumnId, KanbanTask[]> = { todo: [], in_progress: [], done: [] }
    for (const t of tasks) {
      map[t.columnId].push(t)
    }
    return map
  }, [tasks])

  const clearDragUI = useCallback((): void => {
    setDraggingId(null)
    setOverColumn(null)
  }, [])

  const handleDragOver = (e: DragEvent, columnId: KanbanColumnId): void => {
    if (!onTaskMove) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setOverColumn(columnId)
  }

  const handleDrop = (e: DragEvent, columnId: KanbanColumnId): void => {
    e.preventDefault()
    const id = e.dataTransfer.getData(MIME)
    if (id && onTaskMove) onTaskMove(id, columnId)
    clearDragUI()
  }

  return (
    <div className={cn('w-full', className)}>
      <p id={`${baseId}-dnd-hint`} className="sr-only">
        Tasks can be dragged between columns when a move handler is provided. This board uses native HTML5 drag and drop
        as a placeholder for a richer library.
      </p>

      <div
        className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-start"
        role="group"
        aria-describedby={`${baseId}-dnd-hint`}
        aria-label="Kanban board columns"
      >
        {COLUMNS.map((col) => {
          const list = byColumn[col.id]
          const isOver = overColumn === col.id

          return (
            <section
              key={col.id}
              className={cn(
                'flex min-h-[14rem] flex-col rounded-2xl border bg-zinc-50/90 p-3 dark:bg-zinc-900/50',
                'border-zinc-200/95 dark:border-zinc-700',
                isOver && onTaskMove && 'border-violet-400 ring-2 ring-violet-400/35 dark:border-violet-500 dark:ring-violet-500/30',
              )}
              role="region"
              aria-labelledby={`${baseId}-col-${col.id}-title`}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <header className="border-zinc-200/80 border-b px-2 pb-3 dark:border-zinc-700">
                <h2 id={`${baseId}-col-${col.id}-title`} className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {col.title}
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{col.subtitle}</p>
                <p className="mt-2 font-medium text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">{list.length} tasks</p>
              </header>

              <div className="mt-3 flex flex-1 flex-col gap-3" role="list" aria-label={`${col.title} tasks`}>
                {list.map((task) => (
                  <div key={task.id} role="listitem">
                    <KanbanTaskCard
                      task={task}
                      draggingId={draggingId}
                      onTaskMoveEnabled={Boolean(onTaskMove)}
                      onDragStart={setDraggingId}
                      onDragEnd={clearDragUI}
                    />
                  </div>
                ))}

                <div
                  className={cn(
                    'flex min-h-[4.5rem] flex-1 flex-col items-center justify-center rounded-lg border border-dashed px-3 py-4 text-center',
                    'border-zinc-300/90 bg-white/40 text-zinc-500 text-xs dark:border-zinc-600 dark:bg-zinc-950/40 dark:text-zinc-500',
                    onTaskMove && isOver && 'border-violet-400 bg-violet-50/80 text-violet-800 dark:border-violet-500 dark:bg-violet-950/40 dark:text-violet-200',
                  )}
                  aria-hidden={list.length > 0}
                >
                  <span className="font-medium text-[11px] text-zinc-600 uppercase tracking-wide dark:text-zinc-400">Drop zone</span>
                  <span className="mt-1 max-w-[12rem] leading-snug">
                    {onTaskMove ? 'Release to move a task into this column.' : 'Wire onTaskMove to enable drops.'}
                  </span>
                </div>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
