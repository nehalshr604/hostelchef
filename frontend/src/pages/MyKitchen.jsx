import { useEffect, useState } from 'react'
import { X, Check, CalendarClock } from 'lucide-react'
import Chef from '../components/Chef'
import { ALL_TOOLS } from '../data/constants'
import { getKitchen, updateKitchen } from '../api/kitchen'
import { todayISO, addDaysISO, daysUntil, expiryLabel, expiryBadgeClass } from '../utils/dates'

const QUICK_DAYS = [
  { days: 1, label: 'Tomorrow' },
  { days: 3, label: 'In 3 days' },
  { days: 7, label: 'In a week' },
]

function MyKitchen() {
  const [pantry, setPantry] = useState([])
  const [tools, setTools] = useState([])
  const [isVeg, setIsVeg] = useState(false)
  const [expiries, setExpiries] = useState([]) // [{ item, expiresOn }]

  const [newItem, setNewItem] = useState('')
  const [itemError, setItemError] = useState('')
  const [editingItem, setEditingItem] = useState(null) // kis item ki date badal rahe hain

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    getKitchen()
      .then((data) => {
        setPantry(data.pantry)
        setTools(data.tools)
        setIsVeg(data.isVeg)
        setExpiries(data.expiries || [])
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function markChanged() {
    setSaveMessage('')
    setSaveError('')
  }

  // Kisi item ki date dhoondho
  function getExpiry(item) {
    return expiries.find((e) => e.item === item)?.expiresOn || ''
  }

  // ===== Pantry =====
  function addItem(e) {
    e.preventDefault()
    const item = newItem.trim().toLowerCase()

    if (!item) {
      setItemError('Please type an ingredient first.')
      return
    }
    if (item.length > 40) {
      setItemError('Please keep the name under 40 characters.')
      return
    }
    if (pantry.includes(item)) {
      setItemError(`"${item}" is already in your pantry.`)
      return
    }

    setPantry([...pantry, item])
    setNewItem('')
    setItemError('')
    markChanged()
  }

  function removeItem(itemToRemove) {
    setPantry(pantry.filter((item) => item !== itemToRemove))
    setExpiries(expiries.filter((e) => e.item !== itemToRemove))
    if (editingItem === itemToRemove) setEditingItem(null)
    markChanged()
  }

  // ===== Use-by dates =====
  function setExpiry(item, date) {
    const others = expiries.filter((e) => e.item !== item)
    setExpiries(date ? [...others, { item, expiresOn: date }] : others)
    markChanged()
  }

  // ===== Tools =====
  function toggleTool(toolId) {
    setTools(tools.includes(toolId) ? tools.filter((t) => t !== toolId) : [...tools, toolId])
    markChanged()
  }

  function changeVeg(value) {
    setIsVeg(value)
    markChanged()
  }

  // ===== Save =====
  async function handleSave() {
    setSaving(true)
    markChanged()
    try {
      const data = await updateKitchen({ pantry, tools, isVeg, expiries })
      setPantry(data.pantry)
      setTools(data.tools)
      setIsVeg(data.isVeg)
      setExpiries(data.expiries || [])
      setEditingItem(null)
      setSaveMessage('Your kitchen has been saved.')
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // ===== Loading / error =====
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <Chef mood="thinking" size={120} />
        <p className="text-muted">Opening your kitchen…</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20">
        <Chef mood="empty" size={130} />
        <h1 className="font-headline text-3xl">We could not load your kitchen</h1>
        <p className="text-muted">{loadError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors"
        >
          Try again
        </button>
      </div>
    )
  }

  const editingDate = editingItem ? getExpiry(editingItem) : ''

  return (
    <div className="flex flex-col gap-8">
      {/* ===== Header ===== */}
      <header className="flex items-center gap-5">
        <Chef mood="happy" size={80} className="shrink-0" />
        <div>
          <h1 className="font-headline text-4xl">My Kitchen</h1>
          <p className="text-muted text-lg mt-1">We only suggest recipes you can make with these.</p>
        </div>
      </header>

      {/* ===== My Pantry ===== */}
      <section className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-2xl">My Pantry</h2>
          <p className="text-muted mt-1">
            Add the groceries and staples you currently have in your room. Tap an item to add a use-by date.
          </p>
        </div>

        <form onSubmit={addItem} className="flex flex-col gap-1.5">
          <label htmlFor="new-item" className="sr-only">Add an ingredient</label>
          <div className="flex gap-3">
            <input
              id="new-item"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add an ingredient (e.g. tomato, chilli flakes)"
              className="flex-1 min-w-0 bg-cream border border-line rounded-xl px-4 py-3 outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
            <button
              type="submit"
              className="bg-terracotta hover:bg-terracotta-dark text-white px-6 rounded-xl transition-colors"
            >
              Add
            </button>
          </div>
          {itemError && <p className="text-sm text-red-600">{itemError}</p>}
        </form>

        {pantry.length === 0 ? (
          <p className="text-muted text-sm">Your pantry is empty. Add a few items to get recipe ideas.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {pantry.map((item) => {
              const expiresOn = getExpiry(item)
              const days = expiresOn ? daysUntil(expiresOn) : null
              const isEditing = editingItem === item

              return (
                <li
                  key={item}
                  className={`flex items-center gap-1 bg-cream border rounded-full pl-1 pr-2 py-1 text-sm ${
                    isEditing ? 'border-terracotta' : 'border-line'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingItem(isEditing ? null : item)}
                    aria-expanded={isEditing}
                    aria-label={`Set use-by date for ${item}`}
                    className="flex items-center gap-2 pl-3 pr-1 py-0.5 rounded-full hover:text-terracotta"
                  >
                    <span className="capitalize">{item}</span>
                    {days !== null && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${expiryBadgeClass(days)}`}>
                        {expiryLabel(days)}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item)}
                    aria-label={`Remove ${item}`}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-muted hover:bg-line hover:text-ink"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {/* ===== Date editor (jab kisi item pe click kiya ho) ===== */}
        {editingItem && (
          <div className="bg-cream border border-line rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-terracotta" />
              <p className="font-medium">
                Use-by date for <span className="capitalize">{editingItem}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {QUICK_DAYS.map((q) => (
                <button
                  key={q.days}
                  type="button"
                  onClick={() => setExpiry(editingItem, addDaysISO(q.days))}
                  className="px-3 py-1.5 rounded-full text-sm border border-line bg-card hover:border-terracotta"
                >
                  {q.label}
                </button>
              ))}
              <label htmlFor="expiry-date" className="sr-only">Pick a date</label>
              <input
                id="expiry-date"
                type="date"
                min={todayISO()}
                value={editingDate}
                onChange={(e) => setExpiry(editingItem, e.target.value)}
                className="bg-card border border-line rounded-lg px-3 py-1.5 text-sm outline-none focus:border-terracotta"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-muted">
                {editingDate ? expiryLabel(daysUntil(editingDate)) : 'No date set. That is fine for long-lasting items.'}
              </p>
              <div className="flex gap-3">
                {editingDate && (
                  <button type="button" onClick={() => setExpiry(editingItem, '')} className="text-muted underline hover:text-ink">
                    Remove date
                  </button>
                )}
                <button type="button" onClick={() => setEditingItem(null)} className="text-terracotta underline">
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ===== My Tools ===== */}
      <section className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-2xl">My Tools</h2>
          <p className="text-muted mt-1">Select the appliances you can actually cook with in your hostel room.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ALL_TOOLS.map((tool) => {
            const selected = tools.includes(tool.id)
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => toggleTool(tool.id)}
                aria-pressed={selected}
                className={`relative flex items-center gap-3 px-4 py-4 rounded-xl border text-left transition-colors ${
                  selected
                    ? 'border-terracotta bg-terracotta-light/50 text-ink'
                    : 'border-line bg-cream text-muted hover:border-muted'
                }`}
              >
                <tool.icon className={`w-5 h-5 ${selected ? 'text-terracotta' : ''}`} strokeWidth={1.75} />
                {tool.label}
                {selected && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-terracotta flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* ===== Food preference ===== */}
      <section className="bg-card border border-line rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-2xl">Food preference</h2>
          <p className="text-muted mt-1">Choose whether to include egg and meat dishes.</p>
        </div>
        <div className="flex bg-cream border border-line rounded-xl p-1 self-start">
          <button
            type="button"
            onClick={() => changeVeg(true)}
            aria-pressed={isVeg}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${isVeg ? 'bg-card shadow-sm text-ink' : 'text-muted'}`}
          >
            Vegetarian
          </button>
          <button
            type="button"
            onClick={() => changeVeg(false)}
            aria-pressed={!isVeg}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${!isVeg ? 'bg-card shadow-sm text-ink' : 'text-muted'}`}
          >
            Non-vegetarian
          </button>
        </div>
      </section>

      {/* ===== Save ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4">
        <div aria-live="polite" className="text-sm">
          {saveMessage && <p className="text-sage font-medium">{saveMessage}</p>}
          {saveError && <p className="text-red-600">{saveError}</p>}
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white px-8 py-3 rounded-xl transition-colors"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}

export default MyKitchen