// Aaj ki date India ke time ke hisaab se: "2026-12-19"
export function todayInIndia() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

// Check: "YYYY-MM-DD" format ki sahi date hai?
export function isISODate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
}

// Aaj se kitne din baaki: kal = 1, aaj = 0, kal nikal gaya = -1
export function daysUntil(dateString, today = todayInIndia()) {
  return Math.round((Date.parse(dateString) - Date.parse(today)) / 86400000)
}