import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import Rating from './Rating'
import { RATING_LABELS } from '../lib/utils'

export default function ReflectionModal({ open, session, onSave, onSkip }) {
  const dialogRef = useRef(null)
  const [rating, setRating] = useState(0)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!open) return
    setRating(0)
    setNote('')
  }, [open, session?.finishedAt])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const canSave = rating > 0 || note.trim().length > 0

  const handleCancel = (event) => {
    event.preventDefault()
    onSkip()
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      tabIndex={-1}
      aria-labelledby="reflection-title"
      className="reflection-dialog w-[calc(100%-2rem)] max-w-md rounded-card border border-line bg-surface p-0 text-ink shadow-2xl focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-canvas"
          >
            <Check className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2
              id="reflection-title"
              className="font-display text-xl font-semibold tracking-tight"
            >
              Session complete
            </h2>
            <p className="mt-1 text-sm text-muted">
              {session?.durationMinutes ?? 25} minutes focused
              {session?.taskText ? (
                <span className="mt-0.5 block truncate text-ink/80">{session.taskText}</span>
              ) : null}
            </p>
          </div>
        </div>

        <div className="mt-7">
          <h3 className="text-sm font-medium">How much work did you get done?</h3>
          <div className="mt-2 -ml-2">
            <Rating value={rating} onChange={setRating} size="lg" />
          </div>
          <p className="mt-1 h-4 text-xs text-accent">
            {rating > 0 ? RATING_LABELS[rating - 1] : ''}
          </p>
        </div>

        <label htmlFor="session-note" className="mt-5 block text-sm font-medium">
          Note <span className="font-normal text-muted">optional</span>
        </label>
        <textarea
          id="session-note"
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, 240))}
          rows={3}
          placeholder="What did you get done?"
          className="mt-2 w-full resize-none rounded-2xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        />

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onSkip}
            className="text-sm text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={() => onSave({ rating: rating || null, note: note.trim() })}
            disabled={!canSave}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-canvas transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:opacity-35"
          >
            Save session
          </button>
        </div>
      </div>
    </dialog>
  )
}
