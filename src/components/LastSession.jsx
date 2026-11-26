import Rating from './Rating'
import { RATING_LABELS, relativeDay } from '../lib/utils'

export default function LastSession({ session, pendingCount }) {
  if (!session) return null

  const openLabel = `${pendingCount} open task${pendingCount === 1 ? '' : 's'}`

  return (
    <section
      aria-labelledby="last-session-heading"
      className="rounded-card border border-line bg-surface p-6 transition-colors sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium text-muted">Last session</p>
            <span className="rounded-full bg-fill px-2 py-0.5 text-[11px] font-medium text-muted">
              {session.durationMinutes} min
            </span>
          </div>
          <h2
            id="last-session-heading"
            className="mt-1.5 line-clamp-2 break-words font-display text-xl font-semibold tracking-tight"
          >
            {session.taskText || 'Open focus session'}
          </h2>
          <p className="mt-1 text-sm text-muted">{relativeDay(session.finishedAt)}</p>
        </div>

        <div className="sm:text-right">
          <Rating
            value={session.rating || 0}
            size="sm"
            className="justify-start sm:justify-end"
          />
          <p className="mt-1 text-xs text-muted">
            {session.rating ? RATING_LABELS[session.rating - 1] : 'No rating'}
          </p>
        </div>
      </div>

      {session.note && (
        <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-ink/80">
          {session.note}
        </p>
      )}

      <p className="mt-4 text-xs text-muted">
        {pendingCount > 0
          ? `${openLabel} carried over from your plan.`
          : 'Your task plan is saved for next time.'}
      </p>
    </section>
  )
}
