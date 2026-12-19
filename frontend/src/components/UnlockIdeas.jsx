import { useState } from 'react'
import { ShoppingBasket, Check, IndianRupee } from 'lucide-react'
import Chef from './Chef'
import { suggestUnlocks } from '../api/recipes'
import { updateKitchen } from '../api/kitchen'

function UnlockIdeas({ kitchen, filters, onKitchenChange }) {
  const [status, setStatus] = useState('idle') // idle | loading | done
  const [suggestions, setSuggestions] = useState([])
  const [error, setError] = useState('')
  const [addingItem, setAddingItem] = useState(null)
  const [message, setMessage] = useState('')

  async function handleShow() {
    setStatus('loading')
    setError('')
    setMessage('')
    try {
      const result = await suggestUnlocks(filters)
      setSuggestions(result)
      setStatus('done')
    } catch (err) {
      setError(err.message)
      setStatus(suggestions.length > 0 ? 'done' : 'idle')
    }
  }

  // "I bought this": item ko pantry mein jodo
  async function handleBought(item) {
    setAddingItem(item)
    setError('')
    try {
      const data = await updateKitchen({
        pantry: [...kitchen.pantry, item],
        tools: kitchen.tools,
        isVeg: kitchen.isVeg,
      })
      onKitchenChange(data)
      setMessage(`Added ${item} to your pantry. Tap “Suggest new recipes” to see what you can make now.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setAddingItem(null)
    }
  }

  return (
    <section aria-labelledby="unlock-heading" className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-terracotta-light flex items-center justify-center shrink-0">
            <ShoppingBasket className="w-5 h-5 text-terracotta" strokeWidth={1.75} />
          </div>
          <div>
            <h2 id="unlock-heading" className="font-headline text-2xl">One quick shop away</h2>
            <p className="text-muted">See which single item from a nearby shop would unlock new dishes.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleShow}
          disabled={status === 'loading'}
          className="self-start sm:self-auto border border-terracotta text-terracotta-dark hover:bg-terracotta-light disabled:opacity-60 px-5 py-2.5 rounded-xl transition-colors"
        >
          {status === 'loading' ? 'Thinking…' : status === 'done' ? 'Show new ideas' : 'Show ideas'}
        </button>
      </div>

      {status === 'loading' && (
        <div className="flex items-center gap-4 py-2">
          <Chef mood="thinking" size={70} decorative />
          <p className="text-muted">Checking what one extra item could unlock…</p>
        </div>
      )}

      {error && (
        <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </p>
      )}

      {status === 'done' && suggestions.length > 0 && (
        <ul className="grid md:grid-cols-3 gap-4">
          {suggestions.map((s) => {
            const added = kitchen.pantry.includes(s.ingredient)
            return (
              <li key={s.ingredient} className="bg-cream border border-line rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-headline text-xl capitalize">{s.ingredient}</p>
                  <span className="flex items-center text-sm text-muted shrink-0">
                    ~<IndianRupee className="w-3.5 h-3.5" />{s.approxCostRupees}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-muted mb-1.5">Unlocks</p>
                  <ul className="flex flex-col gap-1">
                    {s.unlocks.map((dish) => (
                      <li key={dish} className="text-sm">• {dish}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleBought(s.ingredient)}
                  disabled={added || addingItem === s.ingredient}
                  className="mt-auto flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  {added && <Check className="w-4 h-4" />}
                  {added ? 'In your pantry' : addingItem === s.ingredient ? 'Adding…' : 'I bought this'}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p aria-live="polite" className="text-sm text-sage font-medium">{message}</p>
    </section>
  )
}

export default UnlockIdeas