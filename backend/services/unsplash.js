// Ek hi search baar baar na ho, isliye chhota sa cache (server restart pe khaali ho jaata hai)
const cache = new Map()

const UTM = 'utm_source=hostelchef&utm_medium=referral'

// "masala bread upma bowl" → ["masala bread upma bowl", "masala bread", "masala"]
// Lamba search fail ho toh chhote search se try karenge
function buildQueries(query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const queries = [words.join(' ')]
  if (words.length > 2) queries.push(words.slice(0, 2).join(' '))
  if (words.length > 1) queries.push(words[0])
  return [...new Set(queries)]
}

// Ek search term se Unsplash pe photo dhoondho
async function searchOnce(term) {
  if (cache.has(term)) return cache.get(term)

  const url =
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(term + ' food')}` +
    '&per_page=1&content_filter=high'

  const response = await fetch(url, {
    headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` },
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    // 401 = key galat, 403 = ghante ki limit khatam
    console.warn('Unsplash error:', response.status)
    return null // cache mat karo, baad mein dobara try ho sake
  }

  const data = await response.json()
  const result = data.results?.[0]

  const photo = result
    ? {
        url: result.urls.regular,
        thumbUrl: result.urls.small,
        alt: result.alt_description || term,
        photographerName: result.user.name,
        photographerUrl: `${result.user.links.html}?${UTM}`,
      }
    : null

  cache.set(term, photo)
  return photo
}

// Main function: pehle poora search, na mile toh chhota search
export async function findFoodPhoto(query) {
  if (!process.env.UNSPLASH_ACCESS_KEY || !query) return null

  try {
    for (const term of buildQueries(query)) {
      const photo = await searchOnce(term)
      if (photo) return photo
    }
    return null // kuch nahi mila, recipe tile ke saath dikhegi
  } catch (error) {
    console.warn('Unsplash request failed:', error.message)
    return null
  }
}