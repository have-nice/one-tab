import { useState } from 'react'
import { Star } from 'lucide-react'

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
}

export default function Rating({ value = 0, onChange, size = 'md', className = '' }) {
  const [hover, setHover] = useState(0)
  const interactive = typeof onChange === 'function'
  const active = interactive ? hover || value : value
  const starSize = SIZE_CLASSES[size] ?? SIZE_CLASSES.md

  const stars = [1, 2, 3, 4, 5].map((score) => {
    const filled = score <= active
    const icon = (
      <Star
        aria-hidden="true"
        className={`${starSize} ${filled ? 'fill-current text-accent' : 'fill-none text-muted/40'}`}
      />
    )

    if (!interactive) return <span key={score}>{icon}</span>

    return (
      <button
        key={score}
        type="button"
        onClick={() => onChange(score)}
        onMouseEnter={() => setHover(score)}
        onMouseLeave={() => setHover(0)}
        aria-label={`Rate ${score} out of 5`}
        aria-pressed={value === score}
        className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-fill sm:h-11 sm:w-11"
      >
        {icon}
      </button>
    )
  })

  return (
    <div
      role={interactive ? 'group' : undefined}
      aria-label={interactive ? 'Rate how much work you got done' : `Rated ${value} of 5`}
      className={`flex items-center gap-1 ${className}`}
    >
      {stars}
    </div>
  )
}
