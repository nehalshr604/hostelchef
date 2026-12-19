import { Link } from 'react-router-dom'
import { Clock, IndianRupee, UtensilsCrossed } from 'lucide-react'

function RecipeCard({ recipe, children }) {
  const photo = recipe.photo

  return (
    <article className="bg-card border border-line rounded-2xl p-3 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow">
      {/* Photo ho toh photo + credit, warna warm tile */}
      {photo?.thumbUrl ? (
        <div className="flex flex-col gap-1">
          <img
            src={photo.thumbUrl}
            alt={photo.alt || recipe.title}
            loading="lazy"
            className="w-full aspect-[4/3] object-cover rounded-xl bg-terracotta-light"
          />
          <p className="text-[11px] text-muted px-1 truncate">
            Photo by{' '}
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
          </p>
        </div>
      ) : (
        <div className="w-full aspect-[4/3] rounded-xl bg-terracotta-light flex items-center justify-center">
          <UtensilsCrossed className="w-10 h-10 text-terracotta/60" strokeWidth={1.5} />
        </div>
      )}

      <div className="px-1 pb-1 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-headline text-lg leading-snug">
            <Link to={`/recipe/${recipe.id}`} className="hover:text-terracotta transition-colors">
              {recipe.title}
            </Link>
          </h3>
          {recipe.isVeg && (
            <span className="shrink-0 bg-sage-light text-sage text-xs px-2 py-0.5 rounded-full">Veg</span>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" /> {recipe.timeMinutes} min
          </span>
          <span className="flex items-center gap-0.5">
            <IndianRupee className="w-4 h-4" />{recipe.costRupees}
          </span>
        </div>
      </div>

      {children && <div className="mx-1 pt-3 border-t border-line">{children}</div>}
    </article>
  )
}

export default RecipeCard