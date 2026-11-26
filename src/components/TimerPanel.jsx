import { useState } from 'react'
import { Pause, Pin, PinOff, Play, RotateCcw } from 'lucide-react'
import { DURATION_PRESETS, clamp, formatClock } from '../lib/utils'

const IDLE_SIZE = 'clamp(4.25rem, 19vw, 9rem)'
const FOCUS_SIZE = 'clamp(5rem, 24vw, 11rem)'

function describeTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes} minute${minutes === 1 ? '' : 's'} ${seconds} second${
    seconds === 1 ? '' : 's'
  } remaining`
}

function StatusPill({ running, finished }) {
  if (running) {
    return (
      <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse"
        />
        Running
      </span>
    )
  }

  if (finished) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-fill px-3 py-1.5 text-xs font-medium text-ink">
        Complete
      </span>
    )
  }

  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted">
      Ready
    </span>
  )
}

export default function TimerPanel({
  activeTask,
  remaining,
  running,
  total,
  duration,
  onDurationChange,
  onStart,
  onPause,
  onReset,
  showPin,
  pinned,
  onTogglePin,
}) {
  const [customDraft, setCustomDraft] = useState('')

  const finished = remaining === 0
  const isPreset = DURATION_PRESETS.includes(duration)
  const customValue = customDraft !== '' ? customDraft : isPreset ? '' : String(duration)
  const progress = total > 0 ? clamp(((total - remaining) / total) * 100, 0, 100) : 0

  const startLabel = running
    ? 'Pause'
    : finished
      ? 'Start again'
      : remaining < total
        ? 'Resume'
        : 'Start'

  const emptyHint = finished
    ? 'Session complete. Pick a task to go again.'
    : remaining < total
      ? 'Select a task below to resume the timer.'
      : 'Select a task below to start the timer.'

  const updateCustom = (event) => {
    const next = event.target.value.replace(/[^\d]/g, '').slice(0, 3)
    setCustomDraft(next)
    const minutes = Number(next)
    if (next && minutes >= 1 && minutes <= 180) onDurationChange(minutes)
  }

  return (
    <section
      aria-labelledby="focus-heading"
      className={`rounded-card border bg-surface p-6 transition-colors duration-500 sm:p-10 ${
        running ? 'border-accent/25' : 'border-line'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-muted">Focus session</p>
          <h2
            id="focus-heading"
            className={`mt-1 line-clamp-2 break-words font-display text-2xl font-semibold tracking-tight transition-colors sm:text-3xl ${
              activeTask ? 'text-ink' : 'text-muted'
            }`}
          >
            {activeTask ? activeTask.text : 'Nothing in focus'}
          </h2>
        </div>
        <StatusPill running={running} finished={finished} />
      </div>

      <p
        role="timer"
        aria-label={describeTime(remaining)}
        style={{ fontSize: running ? FOCUS_SIZE : IDLE_SIZE }}
        className="tabular mt-8 font-display font-semibold leading-[0.85] tracking-[-0.05em] text-ink transition-[font-size] duration-500 ease-out sm:mt-10"
      >
        {formatClock(remaining)}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={running ? onPause : onStart}
          disabled={!running && !activeTask}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-canvas transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:opacity-35"
        >
          {running ? (
            <Pause aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Play aria-hidden="true" className="h-4 w-4 fill-current" />
          )}
          {startLabel}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-fill"
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          Reset
        </button>

        {showPin && (running || pinned) && (
          <button
            type="button"
            onClick={onTogglePin}
            aria-pressed={pinned}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors ${
              pinned
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-line text-muted hover:bg-fill hover:text-ink'
            }`}
          >
            {pinned ? (
              <PinOff aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Pin aria-hidden="true" className="h-4 w-4" />
            )}
            {pinned ? 'Unpin clock' : 'Pin clock'}
          </button>
        )}

        {!activeTask && !running && <p className="text-sm text-muted">{emptyHint}</p>}
      </div>

      {pinned && (
        <p className="mt-3 text-xs text-muted">
          The clock stays above your other windows until the session ends.
        </p>
      )}

      <div
        id="session-length"
        className={`overflow-hidden transition-all duration-500 ease-out ${
          running ? 'max-h-0 opacity-0' : 'max-h-56 opacity-100'
        }`}
      >
        <div className="pt-7">
          <div className="border-t border-line pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs text-muted">Session length</span>

              {DURATION_PRESETS.map((minutes) => {
                const selected = duration === minutes
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => {
                      setCustomDraft('')
                      onDurationChange(minutes)
                    }}
                    aria-pressed={selected}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-accent text-canvas'
                        : 'border border-line text-muted hover:bg-fill hover:text-ink'
                    }`}
                  >
                    {minutes} min
                  </button>
                )
              })}

              <label
                htmlFor="custom-duration"
                className={`flex items-center gap-1 rounded-full border px-3 py-1.5 transition-colors ${
                  !isPreset ? 'border-accent text-accent' : 'border-line text-muted'
                }`}
              >
                <input
                  id="custom-duration"
                  type="text"
                  inputMode="numeric"
                  value={customValue}
                  onChange={updateCustom}
                  onBlur={() => setCustomDraft('')}
                  placeholder="Custom"
                  aria-label="Custom session length in minutes"
                  className="w-12 bg-transparent text-center text-xs font-medium text-ink placeholder:text-muted/70 focus:outline-none"
                />
                <span className="text-xs">min</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <div className="h-1 w-full overflow-hidden rounded-full bg-fill" aria-hidden="true">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-muted">
          <span>Session progress</span>
          <span className="tabular">{Math.round(progress)}%</span>
        </div>
      </div>
    </section>
  )
}
