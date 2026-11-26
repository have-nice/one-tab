import { Moon, Sun } from 'lucide-react'

export default function Header({ theme, onToggleTheme }) {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid h-9 w-9 place-items-center rounded-xl bg-ink font-display text-lg font-semibold text-canvas"
        >
          1
        </span>
        <span className="font-display text-lg font-semibold tracking-tight">One Tab</span>
      </div>

      <div className="flex items-center gap-3">
        <p className="hidden text-sm text-muted sm:block">{today}</p>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:bg-fill hover:text-ink"
        >
          {theme === 'dark' ? (
            <Sun aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Moon aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  )
}
