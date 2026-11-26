import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import TimerPanel from './components/TimerPanel'
import TaskPanel from './components/TaskPanel'
import ProgressPanel from './components/ProgressPanel'
import LastSession from './components/LastSession'
import ReflectionModal from './components/ReflectionModal'
import Toast from './components/Toast'
import { useLocalStorage } from './hooks/useLocalStorage'
import { clamp, dayKey, formatClock, uid } from './lib/utils'

const DESKTOP = typeof window !== 'undefined' && Boolean(window.oneTab?.isDesktop)

export default function App() {
  const [theme, setTheme] = useLocalStorage('onetab.theme', 'dark')
  const [duration, setDuration] = useLocalStorage('onetab.duration', 25)
  const [tasks, setTasks] = useLocalStorage('onetab.tasks', [])
  const [activeId, setActiveId] = useLocalStorage('onetab.activeTask', null)
  const [timer, setTimer] = useLocalStorage('onetab.timer', {
    remaining: duration * 60,
    running: false,
    endAt: null,
    total: duration * 60,
  })
  const [sessions, setSessions] = useLocalStorage('onetab.sessions', [])
  const [toast, setToast] = useState(null)
  const [reflection, setReflection] = useState(null)
  const [pinned, setPinned] = useState(false)
  const finishHandled = useRef(false)
  const pinInitialized = useRef(false)

  const totalSeconds = timer.total ?? duration * 60
  const pending = useMemo(() => tasks.filter((task) => !task.completed), [tasks])
  const completedToday = useMemo(() => {
    const today = dayKey()
    return tasks.filter(
      (task) => task.completed && task.completedAt && dayKey(task.completedAt) === today,
    )
  }, [tasks])
  const activeTask = tasks.find((task) => task.id === activeId && !task.completed) ?? null
  const totalToday = pending.length + completedToday.length
  const percent = totalToday === 0 ? 0 : Math.round((completedToday.length / totalToday) * 100)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme !== 'light')
  }, [theme])

  // Restore an in-flight timer accurately after a refresh or relaunch.
  useEffect(() => {
    setTimer((current) => {
      const total = current.total ?? duration * 60
      if (current.running && current.endAt) {
        const remaining = Math.max(0, Math.ceil((current.endAt - Date.now()) / 1000))
        return {
          ...current,
          total,
          remaining,
          running: remaining > 0,
          endAt: remaining > 0 ? current.endAt : null,
        }
      }
      return current.total == null ? { ...current, total } : current
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!timer.running || !timer.endAt) return
    const total = timer.total ?? duration * 60
    const endAt = timer.endAt

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      if (remaining <= 0) {
        if (finishHandled.current) return
        finishHandled.current = true
        setTimer({ remaining: 0, running: false, endAt: null, total })
        setPinned(false)
        window.oneTab?.sessionFinished?.()
        setReflection({
          finishedAt: Date.now(),
          durationMinutes: Math.max(1, Math.round(total / 60)),
          taskText: activeTask?.text ?? null,
        })
      } else {
        setTimer((current) =>
          current.remaining === remaining ? current : { ...current, remaining },
        )
      }
    }

    tick()
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [timer.running, timer.endAt, timer.total, duration, activeTask, setTimer])

  useEffect(() => {
    document.title = timer.running ? `${formatClock(timer.remaining)} · One Tab` : 'One Tab'
  }, [timer.running, timer.remaining])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 6000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const miniState = useMemo(
    () => ({
      remaining: timer.remaining,
      running: timer.running,
      total: totalSeconds,
      taskText: activeTask?.text ?? null,
      theme,
    }),
    [timer.remaining, timer.running, totalSeconds, activeTask?.text, theme],
  )

  useEffect(() => {
    if (!DESKTOP) return
    if (pinned) window.oneTab.openMini(miniState)
    else if (pinInitialized.current) window.oneTab.closeMini()
    pinInitialized.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DESKTOP, pinned])

  useEffect(() => {
    if (!DESKTOP || !pinned) return
    window.oneTab.syncMini(miniState)
  }, [DESKTOP, pinned, miniState])

  useEffect(() => {
    if (!DESKTOP) return undefined
    return window.oneTab.onMiniClosed(() => setPinned(false))
  }, [])

  const addTask = (text) => {
    const task = {
      id: uid(),
      text,
      completed: false,
      createdAt: Date.now(),
      completedAt: null,
    }
    setTasks((current) => [task, ...current])
    setActiveId((current) => current ?? task.id)
  }

  const pauseIfFocused = (id) => {
    if (activeId !== id || !timer.running) return
    const remaining = timer.endAt
      ? Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000))
      : timer.remaining
    setTimer({ ...timer, remaining, running: false, endAt: null })
  }

  const deleteTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id))
    if (activeId === id) {
      pauseIfFocused(id)
      setActiveId(null)
    }
  }

  const completeTask = (task) => {
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, completed: true, completedAt: Date.now() } : item,
      ),
    )
    if (activeId === task.id) {
      pauseIfFocused(task.id)
      setActiveId(null)
    }
  }

  const undoTask = (task) => {
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, completed: false, completedAt: null } : item,
      ),
    )
  }

  const changeDuration = (minutes) => {
    const next = clamp(Math.round(minutes), 1, 180)
    setDuration(next)
    if (!timer.running) {
      finishHandled.current = false
      setTimer({ remaining: next * 60, running: false, endAt: null, total: next * 60 })
    }
  }

  const startTimer = () => {
    if (!activeTask) return
    finishHandled.current = false
    const fresh = timer.remaining <= 0
    const total = fresh ? duration * 60 : (timer.total ?? duration * 60)
    const remaining = fresh ? total : timer.remaining
    setTimer({
      remaining,
      running: true,
      endAt: Date.now() + remaining * 1000,
      total,
    })
  }

  const pauseTimer = () => {
    const remaining = timer.endAt
      ? Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000))
      : timer.remaining
    setTimer({ ...timer, remaining, running: false, endAt: null })
  }

  const resetTimer = () => {
    finishHandled.current = false
    setTimer({ remaining: duration * 60, running: false, endAt: null, total: duration * 60 })
  }

  const saveReflection = ({ rating, note }) => {
    if (!reflection) return
    const entry = {
      id: uid(),
      finishedAt: reflection.finishedAt,
      durationMinutes: reflection.durationMinutes,
      taskText: reflection.taskText,
      rating,
      note,
    }
    setSessions((current) => [entry, ...current].slice(0, 100))
    setReflection(null)
    setToast({ id: Date.now(), message: 'Session saved. Ready for the next one.' })
  }

  return (
    <div className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 py-6 sm:px-8 sm:py-10">
        <Header
          theme={theme}
          onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        />

        <main className="page-in mt-10 flex flex-1 flex-col gap-5 sm:mt-14">
          <TimerPanel
            activeTask={activeTask}
            remaining={timer.remaining}
            running={timer.running}
            total={totalSeconds}
            duration={duration}
            onDurationChange={changeDuration}
            onStart={startTimer}
            onPause={pauseTimer}
            onReset={resetTimer}
            showPin={DESKTOP}
            pinned={pinned}
            onTogglePin={() => setPinned((current) => !current)}
          />

          <div className="grid gap-5 md:grid-cols-5">
            <div className="md:col-span-3">
              <TaskPanel
                tasks={pending}
                activeId={activeId}
                onAdd={addTask}
                onDelete={deleteTask}
                onComplete={completeTask}
                onActivate={(id) => setActiveId((current) => (current === id ? null : id))}
              />
            </div>
            <div className="md:col-span-2">
              <ProgressPanel
                completedToday={completedToday}
                pendingCount={pending.length}
                percent={percent}
                onUndo={undoTask}
              />
            </div>
          </div>

          <LastSession session={sessions[0] ?? null} pendingCount={pending.length} />
        </main>

        <footer className="mt-10 text-center text-xs text-muted">
          One task at a time. Saved on this device.
        </footer>
      </div>

      <ReflectionModal
        open={Boolean(reflection)}
        session={reflection}
        onSave={saveReflection}
        onSkip={() => setReflection(null)}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
