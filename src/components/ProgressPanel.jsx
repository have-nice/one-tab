import { Check, Undo2 } from 'lucide-react'

export default function ProgressPanel({ completedToday, pendingCount, percent, onUndo }) {
  return (
    <section
      aria-labelledby="progress-heading"
      className="flex h-full flex-col rounded-card border border-line bg-surface p-6 transition-colors sm:p-8"
    >
      <h2 id="progress-heading" className="font-display text-lg font-semibold tracking-tight">
        Today
      </h2>

      <div className="mt-6 flex items-baseline gap-1">
        <span className="tabular font-display text-5xl font-semibold leading-none tracking-[-0.04em]">
          {percent}
        </span>
        <span className="font-display text-xl font-medium text-muted">%</span>
      </div>
      <p className="mt-2 text-sm text-muted">of today&rsquo;s tasks done</p>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-fill" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <span>{completedToday.length} done</span>
        <span>{pendingCount} left</span>
      </div>

      <div className="mt-7 border-t border-line pt-5">
        <p className="text-xs font-medium text-muted">Completed today</p>

        {completedToday.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nothing yet. Finish a task to see it here.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {completedToday.map((task) => (
              <li key={task.id} className="group flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-canvas"
                >
                  <Check className="h-3 w-3" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-muted line-through decoration-line">
                  {task.text}
                </span>
                <button
                  type="button"
                  onClick={() => onUndo(task)}
                  aria-label={`Move "${task.text}" back to tasks`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted opacity-100 transition-colors hover:bg-fill hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <Undo2 aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
