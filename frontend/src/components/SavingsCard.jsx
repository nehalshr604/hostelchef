import { useState } from 'react'
import { PiggyBank, Pencil } from 'lucide-react'
import Chef from './Chef'
import { updateOrderCostRequest } from '../api/user'

// 2040 → "₹2,040" (Indian style commas)
function rupees(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`
}

function SavingsCard({ savings, onChanged }) {
  const { avgOrderCost, thisMonth, allTime } = savings

  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(String(avgOrderCost))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const monthName = new Date().toLocaleString('en-IN', { month: 'long' })

  async function handleSave(e) {
    e.preventDefault()
    const amount = Number(value)
    if (!Number.isInteger(amount) || amount < 50 || amount > 2000) {
      setError('Please enter a whole amount between ₹50 and ₹2000.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await updateOrderCostRequest(amount)
      setEditing(false)
      onChanged() // Dashboard stats dobara laao
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-labelledby="savings-heading" className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-sage-light flex items-center justify-center shrink-0">
          <PiggyBank className="w-5 h-5 text-sage" strokeWidth={1.75} />
        </div>
        <div>
          <h2 id="savings-heading" className="font-headline text-2xl">Money saved by cooking</h2>
          <p className="text-muted">Compared with ordering the same meals from a delivery app.</p>
        </div>
      </div>

      {thisMonth.cooks === 0 ? (
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <Chef mood="tasting" size={80} decorative className="shrink-0" />
          <p className="text-muted">
            Tap “I made this” on a recipe after you cook it, and we will show how much you saved in {monthName}.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1 bg-sage-light rounded-xl p-5">
            <p className="text-sm text-sage">Saved in {monthName}</p>
            <p className="font-headline text-4xl mt-1">{rupees(thisMonth.saved)}</p>
          </div>
          <div className="sm:col-span-2 flex flex-col justify-center gap-1">
            <p>
              You cooked <strong>{thisMonth.cooks}</strong> {thisMonth.cooks === 1 ? 'time' : 'times'} this month and
              spent about <strong>{rupees(thisMonth.spent)}</strong>.
            </p>
            <p className="text-muted">
              Ordering the same meals would have cost about {rupees(thisMonth.cooks * avgOrderCost)}.
            </p>
            {allTime.cooks > thisMonth.cooks && (
              <p className="text-muted text-sm">Total saved so far: {rupees(allTime.saved)}</p>
            )}
          </div>
        </div>
      )}

      {/* ===== Average order cost setting ===== */}
      <div className="border-t border-line pt-4">
        {editing ? (
          <form onSubmit={handleSave} noValidate className="flex flex-col gap-2">
            <label htmlFor="order-cost" className="text-sm text-muted">
              How much does one delivery order usually cost you?
            </label>
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">₹</span>
                <input
                  id="order-cost"
                  type="number"
                  inputMode="numeric"
                  min={50}
                  max={2000}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-32 bg-cream border border-line rounded-xl pl-7 pr-3 py-2.5 outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white px-5 py-2.5 rounded-xl transition-colors"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false)
                  setValue(String(avgOrderCost))
                  setError('')
                }}
                className="border border-line px-5 py-2.5 rounded-xl hover:bg-cream transition-colors"
              >
                Cancel
              </button>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <p>This is an estimate based on {rupees(avgOrderCost)} per delivery order.</p>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 underline underline-offset-4 hover:text-ink"
            >
              <Pencil className="w-3.5 h-3.5" /> Change
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default SavingsCard