import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import Chef from '../components/Chef'
import RecipeCard from '../components/RecipeCard'
import { getSavedRecipes, deleteRecipe } from '../api/recipes'

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'veg', label: 'Veg', test: (r) => r.isVeg },
  { id: 'quick', label: 'Under 15 min', test: (r) => r.timeMinutes < 15 },
  { id: 'cheap', label: 'Under ₹50', test: (r) => r.costRupees < 50 },
]

function SavedRecipes() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [removingId, setRemovingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getSavedRecipes()
      .then(setRecipes)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleRemove(id) {
    setRemovingId(id)
    setError('')
    try {
      await deleteRecipe(id)
      setRecipes((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err.message)
    } finally {
      setRemovingId(null)
    }
  }

  const filterTest = FILTERS.find((f) => f.id === activeFilter).test
  const visibleRecipes = recipes
    .filter(filterTest)
    .filter((r) => r.title.toLowerCase().includes(search.trim().toLowerCase()))

  // ===== Loading =====
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <Chef mood="thinking" size={120} />
        <p className="text-muted">Opening your notebook…</p>
      </div>
    )
  }

  // ===== Load error =====
  if (loadError) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20">
        <Chef mood="empty" size={130} />
        <h1 className="font-headline text-3xl">We could not load your recipes</h1>
        <p className="text-muted">{loadError}</p>
      </div>
    )
  }

  // ===== Ek bhi recipe saved nahi =====
  if (recipes.length === 0) {
    return (
      <div className="flex flex-col gap-8">
        <h1 className="font-headline text-4xl">Saved Recipes</h1>
        <div className="max-w-md mx-auto w-full bg-card border border-line rounded-2xl p-10 flex flex-col items-center text-center gap-4 shadow-sm">
          <Chef mood="empty" size={150} />
          <h2 className="font-headline text-2xl">No saved recipes yet</h2>
          <p className="text-muted">
            Save dishes you want to make again and they will stay ready in your notebook here.
          </p>
          <Link to="/cook" className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors">
            Find something to cook
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {/* ===== Header ===== */}
      <header className="flex items-center gap-5">
        <Chef mood="happy" size={80} className="shrink-0" />
        <div>
          <h1 className="font-headline text-4xl">Saved Recipes</h1>
          <p className="text-muted mt-1">
            {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'} in your notebook
          </p>
        </div>
      </header>

      {/* ===== Search + filters ===== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <label htmlFor="search" className="sr-only">Search your recipes</label>
          <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your recipes"
            className="w-full bg-card border border-line rounded-xl pl-11 pr-4 py-3 outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter recipes">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFilter(f.id)}
              aria-pressed={activeFilter === f.id}
              className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                activeFilter === f.id
                  ? 'bg-terracotta-light border-terracotta text-terracotta-dark'
                  : 'bg-card border-line text-muted hover:border-muted'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      {/* ===== Grid ===== */}
      {visibleRecipes.length === 0 ? (
        <p className="text-center text-muted py-12">No recipes match your search. Try a different filter.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">
                  Cooked {recipe.cookedCount} {recipe.cookedCount === 1 ? 'time' : 'times'}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(recipe.id)}
                  disabled={removingId === recipe.id}
                  aria-label={`Remove ${recipe.title}`}
                  className="flex items-center gap-1.5 text-muted hover:text-red-600 disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  {removingId === recipe.id ? 'Removing…' : 'Remove'}
                </button>
              </div>
            </RecipeCard>
          ))}
        </div>
      )}
    </div>
  )
}

export default SavedRecipes