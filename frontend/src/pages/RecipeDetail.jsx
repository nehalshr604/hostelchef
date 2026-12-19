import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, IndianRupee, UtensilsCrossed, Star, Check, ChefHat } from 'lucide-react'
import Chef from '../components/Chef'
import CookingMode from '../components/CookingMode'
import { getRecipeById, saveRecipe, markCooked, rateRecipe } from '../api/recipes'
import { ALL_TOOLS } from '../data/constants'

function RecipeDetail() {
  const { id } = useParams()

  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [checked, setChecked] = useState([])

  const [savedId, setSavedId] = useState(null)
  const [cookedCount, setCookedCount] = useState(0)
  const [rating, setRating] = useState(0)
  const [madeIt, setMadeIt] = useState(false)

  const [cooking, setCooking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    getRecipeById(id).then((data) => {
      setRecipe(data)
      if (data?.createdAt) {
        setSavedId(data.id)
        setCookedCount(data.cookedCount || 0)
        setRating(data.rating || 0)
      }
      setLoading(false)
    })
  }, [id])

  function toggleIngredient(name) {
    setChecked((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]))
  }

  async function ensureSaved() {
    if (savedId) return savedId
    const data = await saveRecipe(recipe)
    setSavedId(data.recipe.id)
    setCookedCount(data.recipe.cookedCount || 0)
    setRating(data.recipe.rating || 0)
    return data.recipe.id
  }

  async function handleSave() {
    setBusy(true)
    setError('')
    try {
      const wasSaved = Boolean(savedId)
      await ensureSaved()
      setMessage(wasSaved ? 'Already in your notebook.' : 'Saved to your notebook.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleMadeIt() {
    setBusy(true)
    setError('')
    try {
      const recipeId = await ensureSaved()
      const updated = await markCooked(recipeId)
      setCookedCount(updated.cookedCount)
      setMadeIt(true)
      setMessage('Nice! We have added this to your cooking count.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleRate(value) {
    if (!savedId) return
    const previous = rating
    setRating(value)
    setError('')
    try {
      await rateRecipe(savedId, value)
      setMessage('Thanks for rating this recipe.')
    } catch (err) {
      setRating(previous)
      setError(err.message)
    }
  }

  // ===== Loading =====
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <Chef mood="thinking" size={120} />
        <p className="text-muted">Opening the recipe…</p>
      </div>
    )
  }

  // ===== Not found =====
  if (!recipe) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20">
        <Chef mood="empty" size={130} />
        <h1 className="font-headline text-3xl">Recipe not found</h1>
        <p className="text-muted">This recipe may have been removed, or the suggestions have expired.</p>
        <Link to="/cook" className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors">
          Find something to cook
        </Link>
      </div>
    )
  }

  const toolLabels = ALL_TOOLS.filter((t) => recipe.toolsUsed.includes(t.id)).map((t) => t.label)
  const backTo = recipe.createdAt ? '/saved' : '/cook'
  const backLabel = recipe.createdAt ? 'Back to Saved Recipes' : 'Back to Cook Now'
  const photo = recipe.photo

  return (
    <article className="flex flex-col gap-8">
      <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink self-start">
        <ArrowLeft className="w-4 h-4" /> {backLabel}
      </Link>

      {/* ===== Photo ya tile ===== */}
      {photo?.url ? (
        <figure className="flex flex-col gap-2">
          <img
            src={photo.url}
            alt={photo.alt || recipe.title}
            className="w-full h-64 sm:h-80 object-cover rounded-2xl border border-line bg-terracotta-light"
          />
          <figcaption className="text-xs text-muted">
            Photo for illustration by{' '}
            <a href={photo.photographerUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
              {photo.photographerName}
            </a>{' '}
            on{' '}
            <a
              href="https://unsplash.com/?utm_source=hostelchef&utm_medium=referral"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-ink"
            >
              Unsplash
            </a>
          </figcaption>
        </figure>
      ) : (
        <div className="w-full h-56 rounded-2xl bg-terracotta-light flex items-center justify-center">
          <UtensilsCrossed className="w-14 h-14 text-terracotta/60" strokeWidth={1.5} />
        </div>
      )}

      {/* ===== Title + info ===== */}
      <header className="flex flex-col gap-4 border-b border-line pb-8">
        <h1 className="font-headline text-4xl">{recipe.title}</h1>

        <div className="flex flex-wrap gap-2 text-sm">
          <span className="flex items-center gap-1 bg-card border border-line rounded-full px-3 py-1">
            <Clock className="w-4 h-4" /> {recipe.timeMinutes} min
          </span>
          <span className="flex items-center gap-0.5 bg-card border border-line rounded-full px-3 py-1">
            approx <IndianRupee className="w-4 h-4 ml-1" />{recipe.costRupees}
          </span>
          {toolLabels.map((label) => (
            <span key={label} className="bg-card border border-line rounded-full px-3 py-1">{label}</span>
          ))}
          <span className={`rounded-full px-3 py-1 ${recipe.isVeg ? 'bg-sage-light text-sage' : 'bg-terracotta-light text-terracotta-dark'}`}>
            {recipe.isVeg ? 'Veg' : 'Non-veg'}
          </span>
          {cookedCount > 0 && (
            <span className="bg-card border border-line rounded-full px-3 py-1">
              Cooked {cookedCount} {cookedCount === 1 ? 'time' : 'times'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setCooking(true)}
            className="flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors"
          >
            <ChefHat className="w-4 h-4" /> Start cooking
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy || Boolean(savedId)}
            className="flex items-center gap-2 border border-terracotta text-terracotta-dark hover:bg-terracotta-light disabled:opacity-70 px-6 py-3 rounded-xl transition-colors"
          >
            {savedId && <Check className="w-4 h-4" />}
            {savedId ? 'Saved' : 'Save recipe'}
          </button>
          <button
            type="button"
            onClick={handleMadeIt}
            disabled={busy || madeIt}
            className="border border-line bg-card hover:border-muted px-6 py-3 rounded-xl transition-colors disabled:opacity-60"
          >
            {madeIt ? 'Marked as made' : 'I made this'}
          </button>
        </div>

        <div aria-live="polite" className="text-sm">
          {message && <p className="text-sage font-medium">{message}</p>}
          {error && <p className="text-red-600">{error}</p>}
        </div>

        {savedId && (madeIt || cookedCount > 0) && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted">How was it?</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleRate(value)}
                  aria-label={`Rate ${value} out of 5`}
                  aria-pressed={value === rating}
                  className="p-0.5"
                >
                  <Star
                    className={`w-6 h-6 ${value <= rating ? 'fill-terracotta text-terracotta' : 'text-line'}`}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ===== Ingredients + Method ===== */}
      <div className="grid lg:grid-cols-5 gap-6">
        <section className="lg:col-span-2 bg-card border border-line rounded-2xl p-6 flex flex-col gap-4 self-start">
          <h2 className="font-headline text-2xl">Ingredients</h2>
          <ul className="flex flex-col gap-3">
            {recipe.ingredients.map((ing) => (
              <li key={ing.name}>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked.includes(ing.name)}
                    onChange={() => toggleIngredient(ing.name)}
                    className="mt-1 w-4 h-4 accent-terracotta"
                  />
                  <span className={checked.includes(ing.name) ? 'line-through text-muted' : ''}>
                    {ing.qty} {ing.name}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-3 bg-card border border-line rounded-2xl p-6 flex flex-col gap-5">
          <h2 className="font-headline text-2xl">Method</h2>
          <ol className="flex flex-col gap-5">
            {recipe.steps.map((step, index) => (
              <li key={index} className="flex gap-4">
                <span className="shrink-0 w-8 h-8 rounded-full border border-line bg-cream flex items-center justify-center text-sm">
                  {index + 1}
                </span>
                <p className="pt-1 leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>

          {recipe.tip && (
            <aside className="mt-2 bg-cream border border-line rounded-xl p-4 flex items-center gap-4">
              <Chef mood="tasting" size={64} decorative className="shrink-0" />
              <p className="text-muted">
                <span className="font-medium text-ink">Chef's tip: </span>
                {recipe.tip}
              </p>
            </aside>
          )}
        </section>
      </div>

      {/* ===== Cooking mode (full screen) ===== */}
      {cooking && (
        <CookingMode
          recipe={recipe}
          alreadyMade={madeIt}
          onClose={() => setCooking(false)}
          onFinish={handleMadeIt}
        />
      )}
    </article>
  )
}

export default RecipeDetail