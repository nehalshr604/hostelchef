import { Link } from 'react-router-dom'
import { Hourglass } from 'lucide-react'
import { expiryLabel, expiryBadgeClass } from '../utils/dates'

function UseSoonCard({ items }) {
  if (!items || items.length === 0) return null

  const hasExpired = items.some((i) => i.daysLeft < 0)
  const hasFresh = items.some((i) => i.daysLeft >= 0)

  return (
    <section aria-labelledby="use-soon-heading" className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-terracotta-light flex items-center justify-center shrink-0">
          <Hourglass className="w-5 h-5 text-terracotta" strokeWidth={1.75} />
        </div>
        <div>
          <h2 id="use-soon-heading" className="font-headline text-2xl">Use these soon</h2>
          <p className="text-muted">These items in your pantry are close to their use-by date.</p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={i.item} className="flex items-center gap-2 bg-cream border border-line rounded-full pl-4 pr-1.5 py-1.5 text-sm">
            <span className="capitalize">{i.item}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${expiryBadgeClass(i.daysLeft)}`}>{expiryLabel(i.daysLeft)}</span>
          </li>
        ))}
      </ul>

      {hasExpired && (
        <p className="text-sm text-muted">
          Some items are past their use-by date. Please check them before cooking, or remove them in My Kitchen.
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {hasFresh && (
          <Link to="/cook" className="bg-terracotta hover:bg-terracotta-dark text-white px-5 py-2.5 rounded-xl transition-colors">
            Find recipes that use them
          </Link>
        )}
        <Link to="/kitchen" className="border border-line px-5 py-2.5 rounded-xl hover:bg-cream transition-colors">
          Update my kitchen
        </Link>
      </div>
    </section>
  )
}

export default UseSoonCard