import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Chef from '../components/Chef'
import RecipeCard from '../components/RecipeCard'
import SavingsCard from '../components/SavingsCard'
import UseSoonCard from '../components/UseSoonCard'
import { useAuth } from '../context/AuthContext'
import { getStats, getSavedRecipes } from '../api/recipes'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function Dashboard() {
  const { user } = useAuth()

  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(() => {
    return Promise.all([getStats(), getSavedRecipes()])
      .then(([statsData, recipes]) => {
        setStats(statsData)
        setRecent(recipes.slice(0, 3))
        setError('')
      })
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    loadData().finally(() => setLoading(false))
  }, [loadData])

  const statCards = stats
    ? [
        { label: 'Saved recipes', value: stats.savedCount },
        { label: 'Times cooked', value: stats.timesCooked },
        { label: 'Items in your pantry', value: stats.pantryCount },
      ]
    : []

  return (
    <div className="flex flex-col gap-10">
      {/* ===== Greeting ===== */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <Chef mood="happy" size={96} className="shrink-0" />
          <div>
            <h1 className="font-headline text-4xl">
              {getGreeting()}, {user.name}
            </h1>
            <p className="text-muted text-lg mt-1">What are we making today?</p>
          </div>
        </div>
        <Link
          to="/cook"
          className="self-start sm:self-auto bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors"
        >
          Cook now
        </Link>
      </header>

      {loading && (
        <div className="grid sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-card border border-line rounded-2xl p-5 animate-pulse">
              <div className="h-4 w-24 rounded bg-line/60" />
              <div className="h-9 w-12 rounded bg-line/60 mt-3" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      {stats && (
        <>
          {/* ===== Jaldi use karo (sabse upar, kyunki urgent hai) ===== */}
          <UseSoonCard items={stats.useSoon} />

          {/* ===== Stats ===== */}
          <section className="grid sm:grid-cols-3 gap-5">
            {statCards.map((stat) => (
              <div key={stat.label} className="bg-card border border-line rounded-2xl p-5">
                <p className="text-sm text-muted">{stat.label}</p>
                <p className="font-headline text-4xl mt-2">{stat.value}</p>
              </div>
            ))}
          </section>

          {/* ===== Paise bachaye ===== */}
          <SavingsCard savings={stats.savings} onChanged={loadData} />

          {/* ===== Recently saved ===== */}
          <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-2xl">Recently saved</h2>
              {recent.length > 0 && (
                <Link to="/saved" className="text-sm text-muted hover:text-terracotta underline underline-offset-4">
                  View all
                </Link>
              )}
            </div>

            {recent.length === 0 ? (
              <div className="bg-card border border-line rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                <Chef mood="empty" size={100} className="shrink-0" />
                <div className="flex flex-col gap-2">
                  <p className="font-headline text-xl">Your notebook is empty</p>
                  <p className="text-muted">
                    {stats.pantryCount === 0
                      ? 'Start by adding what you have in My Kitchen, then ask for recipe ideas.'
                      : 'Ask for recipe ideas and save the ones you like. They will show up here.'}
                  </p>
                  <Link
                    to={stats.pantryCount === 0 ? '/kitchen' : '/cook'}
                    className="self-center sm:self-start text-terracotta underline underline-offset-4"
                  >
                    {stats.pantryCount === 0 ? 'Set up my kitchen' : 'Find something to cook'}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recent.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            )}
          </section>

          {/* ===== Most used ingredients ===== */}
          {stats.mostUsedIngredients.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="font-headline text-2xl">Most used ingredients</h2>
              <div className="flex flex-wrap gap-2">
                {stats.mostUsedIngredients.map((item) => (
                  <span key={item} className="bg-card border border-line rounded-full px-4 py-1.5 text-sm capitalize">
                    {item}
                  </span>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

export default Dashboard