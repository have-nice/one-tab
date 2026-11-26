import { Check, X } from 'lucide-react'

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="toast-in pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2.5 pl-4 pr-2.5 text-canvas shadow-[0_12px_40px_-12px_rgba(0,0,0,0.45)]"
      >
        <span
          aria-hidden="true"
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas/15"
        >
          <Check className="h-3.5 w-3.5" />
        </span>
        <p className="text-sm">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-canvas/70 transition-colors hover:bg-canvas/10 hover:text-canvas"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
