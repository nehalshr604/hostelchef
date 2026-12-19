import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Chef from '../components/Chef'
import RecipeCard from '../components/RecipeCard'
import UnlockIdeas from '../components/UnlockIdeas'
import { generateRecipes, getLastGenerated } from '../api/recipes'
import { getKitchen } from '../api/kitchen'
import { getMyRoom } from '../api/rooms'
import { ALL_TOOLS } from '../data/constants'

const TIME_OPTIONS = [10, 20, 30]
const BUDGET_OPTIONS = [
  { value: 50, label: 'Under ₹50' },
  { value: 100, label: 'Under ₹100' },
  { value: 0, label: 'Any budget' },
]

const selectClass =
  'bg-cream border border-line rounded-xl px-3 py-2.5 outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20'

function CookNow() {
  const [kitchen, setKitchen] = useState(null)
  const [room, setRoom] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [useRoom, setUseRoom] = useState(false)

  const [maxTime, setMaxTime] = useState(20)
  const [maxBudget, setMaxBudget] = useState(50)
  const [vegOnly, setVegOnly] = useState(false)

  const [recipes, setRecipes] = useState(() => getLastGenerated())
  const [status, setStatus] = useState(() => (getLastGenerated().length > 0 ? 'results' : 'idle'))
  const [error, setError] = useState('')

  useEffect(() => {
    // Kitchen aur room dono ek saath lao
    Promise.all([getKitchen(), getMyRoom()])
      .then(([kitchenData, roomData]) => {
        setKitchen(kitchenData)
        setVegOnly(kitchenData.isVeg)
        setRoom(roomData)
        if (roomData && roomData.members.length > 1) setUseRoom(true)
      })
      .catch((err) => setLoadError(err.message))
  }, [])

  async function handleSuggest() {
    setStatus('loading')
    setError('')
    try {
      const result = await generateRecipes({ maxTime, maxBudget, vegOnly, useRoom: Boolean(room && useRoom) })
      setRecipes(result)
      setStatus('results')
    } catch (err) {
      setError(err.message)
      setStatus(recipes.length > 0 ? 'results' : 'idle')
    }
  }

  // ===== Load ho raha hai =====
  if (!kitchen && !loadError) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <Chef mood="thinking" size={120} />
        <p className="text-muted">Checking your kitchen…</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20">
        <Chef mood="empty" size={130} />
        <h1 className="font-headline text-3xl">We could not load your kitchen</h1>
        <p className="text-muted">{loadError}</p>
      </div>
    )
  }

  // ===== Na apne tools, na room =====
  if (kitchen.tools.length === 0 && !room) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20 max-w-md mx-auto">
        <Chef mood="empty" size={150} />
        <h1 className="font-headline text-3xl">Let's set up your kitchen first</h1>
        <p className="text-muted">
          Select at least one cooking tool, so we only suggest recipes you can actually make.
        </p>
        <Link to="/kitchen" className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors">
          Go to My Kitchen
        </Link>
      </div>
    )
  }

  const cookingWithRoom = Boolean(room && useRoom)
  const active = cookingWithRoom ? room.combined : kitchen
  const filters = { maxTime, maxBudget, vegOnly }
  const canGenerate = active.pantry.length > 0 && active.tools.length > 0
  const toolNames = ALL_TOOLS.filter((t) => active.tools.includes(t.id)).map((t) => t.label)
  const isLoading = status === 'loading'

  return (
    <div className="flex flex-col gap-8">
      {/* ===== Header ===== */}
      <header className="flex items-center gap-5">
        <Chef mood="tasting" size={80} className="shrink-0" />
        <div>
          <h1 className="font-headline text-4xl">What can I make right now?</h1>
          <p className="text-muted mt-1">
            Using {active.pantry.length} pantry {active.pantry.length === 1 ? 'item' : 'items'} and {toolNames.length}{' '}
            {toolNames.length === 1 ? 'tool' : 'tools'}
            {toolNames.length > 0 && `: ${toolNames.join(', ')}`}
            {cookingWithRoom ? ` from ${room.name}.` : '.'}{' '}
            <Link to={cookingWithRoom ? '/room' : '/kitchen'} className="underline underline-offset-4 hover:text-terracotta">
              {cookingWithRoom ? 'View room' : 'Edit'}
            </Link>
          </p>
        </div>
      </header>

      {/* ===== Filters ===== */}
      <section
        aria-label="Recipe filters"
        className="bg-card border border-line rounded-2xl p-5 flex flex-wrap items-end justify-between gap-5 shadow-sm"
      >
        <div className="flex flex-wrap items-end gap-5">
          {/* Room toggle (sirf jab room ho) */}
          {room && (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">Cook with</span>
              <div className="flex bg-cream border border-line rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setUseRoom(false)}
                  aria-pressed={!useRoom}
                  className={`px-3 py-1.5 rounded-lg text-sm ${!useRoom ? 'bg-card shadow-sm' : 'text-muted'}`}
                >
                  Just me
                </button>
                <button
                  type="button"
                  onClick={() => setUseRoom(true)}
                  aria-pressed={useRoom}
                  className={`px-3 py-1.5 rounded-lg text-sm ${useRoom ? 'bg-card shadow-sm' : 'text-muted'}`}
                >
                  My room ({room.members.length})
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="time" className="text-sm text-muted">Time available</label>
            <select id="time" value={maxTime} onChange={(e) => setMaxTime(Number(e.target.value))} className={selectClass}>
              {TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>{t} min</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="budget" className="text-sm text-muted">Budget</label>
            <select id="budget" value={maxBudget} onChange={(e) => setMaxBudget(Number(e.target.value))} className={selectClass}>
              {BUDGET_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm text-muted">Preference</span>
            <div className="flex bg-cream border border-line rounded-xl p-1">
              <button
                type="button"
                onClick={() => setVegOnly(true)}
                aria-pressed={vegOnly}
                className={`px-3 py-1.5 rounded-lg text-sm ${vegOnly ? 'bg-card shadow-sm' : 'text-muted'}`}
              >
                Veg
              </button>
              <button
                type="button"
                onClick={() => setVegOnly(false)}
                aria-pressed={!vegOnly}
                className={`px-3 py-1.5 rounded-lg text-sm ${!vegOnly ? 'bg-card shadow-sm' : 'text-muted'}`}
              >
                All
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSuggest}
          disabled={isLoading || !canGenerate}
          title={!canGenerate ? 'Add at least one ingredient and one tool first' : undefined}
          className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl transition-colors"
        >
          {isLoading ? 'Finding recipes…' : status === 'results' ? 'Suggest new recipes' : 'Suggest recipes'}
        </button>
      </section>

      {error && (
        <div role="alert" className="bg-card border border-line rounded-2xl p-5 flex items-center gap-4">
          <Chef mood="empty" size={70} decorative className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* ===== Results area ===== */}
      <section aria-live="polite" className="flex flex-col gap-6">
        {status === 'idle' && !error && (
          <div className="flex flex-col items-center text-center gap-3 py-10">
            <Chef mood={canGenerate ? 'happy' : 'empty'} size={110} />
            <p className="font-headline text-2xl">{canGenerate ? 'Ready when you are' : 'Nothing to cook with yet'}</p>
            <p className="text-muted max-w-sm">
              {canGenerate
                ? cookingWithRoom
                  ? 'We will combine everyone’s pantry and tools in your room.'
                  : 'Pick your time and budget, then tap “Suggest recipes”. We will only use what is in your kitchen.'
                : 'Add a few ingredients and a tool in My Kitchen, or see below what one quick shop could unlock.'}
            </p>
          </div>
        )}

        {status === 'loading' && (
          <>
            <div className="flex flex-col items-center gap-2 py-4">
              <Chef mood="thinking" size={150} />
              <p className="text-muted">
                {cookingWithRoom ? 'Combining your room’s pantry…' : 'Finding recipes from your pantry…'}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-card border border-line rounded-2xl p-3 flex flex-col gap-3 animate-pulse">
                  <div className="w-full aspect-[4/3] rounded-xl bg-line/60" />
                  <div className="h-5 w-3/4 rounded bg-line/60" />
                  <div className="h-4 w-1/3 rounded bg-line/60" />
                </div>
              ))}
            </div>
          </>
        )}

        {status === 'results' && (
          <>
            <h2 className="font-headline text-2xl">Here is what you can make</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* ===== Bas ek cheez le aao (apni kitchen ke liye) ===== */}
      {kitchen.tools.length > 0 && <UnlockIdeas kitchen={kitchen} filters={filters} onKitchenChange={setKitchen} />}
    </div>
  )
}

export default CookNow