import { useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'

export default function TaskPanel({
  tasks,
  activeId,
  onAdd,
  onDelete,
  onComplete,
  onActivate,
}) {
  const [draft, setDraft] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    onAdd(text)
    setDraft('')
  }

  return (
    <section
      aria-labelledby="tasks-heading"
      className="flex h-full flex-col rounded-card border border-line bg-surface p-6 transition-colors sm:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="tasks-heading" className="font-display text-lg font-semibold tracking-tight">
          Tasks
        </h2>
        <span className="rounded-full bg-fill px-2.5 py-1 text-xs font-medium text-muted">
          {tasks.length} open
        </span>
      </div>

      <form onSubmit={submit} className="mt-5 flex items-center gap-2">
        <label htmlFor="new-task" className="sr-only">
          New task
        </label>
        <input
          id="new-task"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="What needs your focus?"
          autoComplete="off"
          maxLength={140}
          className="min-w-0 flex-1 rounded-full border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-ink focus:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Add task"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-canvas transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-ink"
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
        </button>
      </form>

      {tasks.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line px-5 py-8 text-center">
          <p className="text-sm font-medium text-ink">No tasks yet</p>
          <p className="mt-1 text-sm text-muted">Add one above to begin a focus session.</p>
        </div>
      ) : (
        <ul className="mt-4 -mx-2 flex flex-col">
          {tasks.map((task) => {
            const isActive = task.id === activeId
            return (
              <li
                key={task.id}
                className={`group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors ${
                  isActive ? 'bg-fill' : 'hover:bg-fill/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onComplete(task)}
                  aria-label={`Mark "${task.text}" as done`}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-muted/40 text-ink transition-colors hover:border-accent hover:bg-accent hover:text-canvas"
                >
                  <Check
                    aria-hidden="true"
                    className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-60"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onActivate(task.id)}
                  aria-pressed={isActive}
                  className="flex min-w-0 flex-1 items-center gap-2.5 py-1 text-left"
                >
                  <span
                    className={`truncate text-sm ${
                      isActive ? 'font-medium text-ink' : 'text-ink/85'
                    }`}
                  >
                    {task.text}
                  </span>
                  {isActive && (
                    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium leading-4 text-canvas">
                      In focus
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  aria-label={`Delete "${task.text}"`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted opacity-100 transition-colors hover:bg-line/70 hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-auto pt-6 text-xs text-muted">
        Select a task to focus on it. Only one task can be active.
      </p>
    </section>
  )
}
