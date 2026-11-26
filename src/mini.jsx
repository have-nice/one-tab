import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { X } from 'lucide-react'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-600.css'
import { clamp, formatClock } from './lib/utils'
import './index.css'
import './mini.css'

function MiniClock() {
  const [state, setState] = useState({
    remaining: 25 * 60,
    running: false,
    total: 25 * 60,
    taskText: null,
    theme: 'dark',
  })

  useEffect(() => {
    if (!window.oneTab?.onMiniTimer) return undefined
    return window.oneTab.onMiniTimer((next) => setState(next))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme !== 'light')
  }, [state.theme])

  const progress =
    state.total > 0 ? clamp(((state.total - state.remaining) / state.total) * 100, 0, 100) : 0

  return (
    <div className="drag group relative h-full w-full overflow-hidden rounded-[22px] border border-line bg-surface text-ink shadow-2xl">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-fill" aria-hidden="true">
        <div
          className="h-full bg-accent transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        type="button"
        onClick={() => window.oneTab?.closeMini?.()}
        aria-label="Close pinned clock"
        className="no-drag absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full text-muted opacity-0 transition-opacity hover:bg-fill hover:text-ink group-hover:opacity-100 focus-visible:opacity-100"
      >
        <X aria-hidden="true" className="h-3.5 w-3.5" />
      </button>

      <div className="flex h-full flex-col justify-center px-4">
        <div className="flex items-center gap-1.5 pr-6">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              state.running ? 'bg-accent motion-safe:animate-pulse' : 'bg-muted'
            }`}
          />
          <p className="truncate text-[11px] font-medium text-muted">
            {state.taskText || 'One Tab'}
          </p>
        </div>

        <p className="tabular mt-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em]">
          {formatClock(state.remaining)}
        </p>

        <p className="mt-1.5 text-[10px] text-muted">
          {state.running ? 'Focusing' : 'Paused'}
        </p>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MiniClock />
  </React.StrictMode>,
)
