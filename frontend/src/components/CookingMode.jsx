import { useEffect, useRef, useState } from 'react'
import { X, ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from 'lucide-react'
import Chef from './Chef'

// Step ke text se minutes nikalo: "2-3 minutes" → 3, "10 mins" → 10, "5 मिनट" → 5
function getStepMinutes(step) {
  const match = step.match(/(\d+)(?:\s*(?:-|–|to|से)\s*(\d+))?\s*(?:minutes?|mins?|मिनट)/i)
  if (!match) return null
  const minutes = Number(match[2] || match[1])
  return minutes >= 1 && minutes <= 60 ? minutes : null
}

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const s = String(totalSeconds % 60).padStart(2, '0')
  return `${m}:${s}`
}

function playAlert() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioCtx()
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.frequency.value = 880
    gain.gain.value = 0.2
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start()
    oscillator.stop(ctx.currentTime + 0.6)
    oscillator.onended = () => ctx.close()
  } catch {
    // Kuch browsers sound allow nahi karte, koi baat nahi
  }
  navigator.vibrate?.([200, 100, 200])
}

function CookingMode({ recipe, onClose, onFinish, alreadyMade }) {
  const steps = recipe.steps
  const total = steps.length
  const lang = recipe.language === 'hi' ? 'hi' : 'en'

  const [index, setIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [running, setRunning] = useState(false)
  const [finishing, setFinishing] = useState(false)

  const closeButtonRef = useRef(null)

  const isDone = index === total
  const stepMinutes = isDone ? null : getStepMinutes(steps[index])

  // ===== Khulte hi: focus, page scroll band, screen jagti rahe =====
  useEffect(() => {
    closeButtonRef.current?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    let wakeLock = null
    let cancelled = false
    navigator.wakeLock
      ?.request('screen')
      .then((lock) => {
        if (cancelled) lock.release()
        else wakeLock = lock
      })
      .catch(() => {})

    return () => {
      document.body.style.overflow = previousOverflow
      cancelled = true
      wakeLock?.release().catch(() => {})
    }
  }, [])

  // ===== Step badla toh timer reset =====
  useEffect(() => {
    setRunning(false)
    setSecondsLeft(stepMinutes ? stepMinutes * 60 : null)
  }, [index, stepMinutes])

  // ===== Timer chalao =====
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  // ===== Timer 0 pe pahuncha =====
  useEffect(() => {
    if (running && secondsLeft === 0) {
      setRunning(false)
      playAlert()
    }
  }, [running, secondsLeft])

  // ===== Keyboard: ← → aur Esc =====
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(total, i + 1))
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [total, onClose])

  async function handleFinish() {
    setFinishing(true)
    try {
      await onFinish()
      onClose()
    } finally {
      setFinishing(false)
    }
  }

  const progress = Math.round((Math.min(index, total) / total) * 100)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cooking mode: ${recipe.title}`}
      className="fixed inset-0 z-50 bg-cream text-ink flex flex-col"
    >
      {/* ===== Top bar ===== */}
      <header className="border-b border-line bg-card">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-muted">Cooking mode</p>
            <p lang={lang} className="font-headline text-xl truncate">{recipe.title}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close cooking mode"
            className="w-11 h-11 rounded-full border border-line flex items-center justify-center hover:bg-cream shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="h-1.5 bg-line" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-terracotta transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </header>

      {/* ===== Step ya Done ===== */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-5 py-10 flex flex-col gap-8 min-h-full justify-center">
          {!isDone ? (
            <>
              <p className="text-terracotta font-medium">
                Step {index + 1} of {total}
              </p>
              <p lang={lang} aria-live="polite" className="font-headline text-3xl sm:text-4xl leading-snug">
                {steps[index]}
              </p>

              {secondsLeft !== null && (
                <div className="bg-card border border-line rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted">Timer</p>
                    <p className={`font-headline text-5xl tabular-nums ${secondsLeft === 0 ? 'text-terracotta' : ''}`}>
                      {formatTime(secondsLeft)}
                    </p>
                    {secondsLeft === 0 && <p className="text-sm text-terracotta mt-1">Time is up!</p>}
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setRunning((r) => !r)}
                      disabled={secondsLeft === 0}
                      className="flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-50 text-white px-5 py-3 rounded-xl transition-colors"
                    >
                      {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {running ? 'Pause' : 'Start timer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRunning(false)
                        setSecondsLeft(stepMinutes * 60)
                      }}
                      aria-label="Reset timer"
                      className="w-12 h-12 rounded-xl border border-line flex items-center justify-center hover:bg-cream"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center text-center gap-4">
              <Chef mood="happy" size={140} />
              <p className="font-headline text-4xl">All done!</p>
              <p className="text-muted text-lg">Enjoy your food. You made it with what you already had.</p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {!alreadyMade && (
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={finishing}
                    className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white px-6 py-3 rounded-xl transition-colors"
                  >
                    {finishing ? 'Saving…' : 'I made this'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-line bg-card hover:border-muted px-6 py-3 rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ===== Bottom navigation ===== */}
      {!isDone && (
        <footer className="border-t border-line bg-card">
          <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="flex items-center gap-2 border border-line px-5 py-3 rounded-xl hover:bg-cream disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" /> Previous
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(total, i + 1))}
              className="flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors"
            >
              {index === total - 1 ? 'Finish' : 'Next'} <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}

export default CookingMode