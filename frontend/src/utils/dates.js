const pad = (n) => String(n).padStart(2, '0')

// Aaj ki date: "2026-12-19" (user ke apne time ke hisaab se)
export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Aaj se N din baad ki date
export function addDaysISO(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Aaj se kitne din baaki
export function daysUntil(dateString) {
  return Math.round((Date.parse(dateString) - Date.parse(todayISO())) / 86400000)
}

// Badge ka text
export function expiryLabel(days) {
  if (days < 0) return 'Past use-by date'
  if (days === 0) return 'Use today'
  if (days === 1) return 'Use by tomorrow'
  return `${days} days left`
}

// Badge ka rang: nikal gaya / aaj = laal, 1-3 din = terracotta, baaki = halka
export function expiryBadgeClass(days) {
  if (days <= 0) return 'bg-red-500/15 text-red-600'
  if (days <= 3) return 'bg-terracotta-light text-terracotta-dark'
  return 'bg-line text-muted'
}