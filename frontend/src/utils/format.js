// Display helpers. The backend sends money as numbers or decimal strings and
// times as ISO strings; these turn them into text for the UI.

const LOCALE = 'en-IN'

export const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString(LOCALE, { maximumFractionDigits: 2 })}`

// Short form for chart labels: ₹950, ₹45.5k, ₹2.3L (lakh).
export function formatCompactCurrency(value) {
  const amount = Number(value || 0)
  const trim = (n) => n.toFixed(1).replace(/\.0$/, '')
  if (amount >= 1e5) return `₹${trim(amount / 1e5)}L`
  if (amount >= 1e3) return `₹${trim(amount / 1e3)}k`
  return `₹${Math.round(amount)}`
}

// The last `count` months, oldest first, as "YYYY-MM" keys.
export function lastMonths(count, from = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const d = new Date(from.getFullYear(), from.getMonth() - (count - 1 - index), 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
}

// Round a chart maximum up to 1, 2 or 5 times a power of ten.
export function niceMax(value) {
  if (!(value > 0)) return 1
  const power = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 5, 10].map((step) => step * power).find((step) => step >= value)
}

const toDate = (value) => (value instanceof Date ? value : new Date(value))

// A bare date such as "2026-11-01" is parsed as UTC midnight, which can show
// as the previous day in timezones west of UTC; read it as a local date.
const toLocalDate = (value) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : toDate(value)

export const formatDate = (value) =>
  value
    ? toLocalDate(value).toLocaleDateString(LOCALE, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—'

export const formatTime = (value) =>
  value
    ? toDate(value).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })
    : '—'

export const formatDateTime = (value) =>
  value ? `${formatDate(value)} · ${formatTime(value)}` : '—'

export const formatMonth = (value) =>
  value
    ? toLocalDate(value).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
    : '—'

export const formatShortMonth = (value) =>
  toLocalDate(value).toLocaleDateString(LOCALE, { month: 'short' })

export const initialOf = (text) => (text || '?').trim().charAt(0).toUpperCase() || '?'

export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export const flatLabel = (item) =>
  item?.flat_number
    ? `${item.building_name ? `${item.building_name} · ` : ''}${item.flat_number}`
    : '—'

// "2026-11-28" + "17:30" in the browser's timezone -> ISO string with offset,
// so the backend stores the time the user picked.
export function toIsoDateTime(date, time) {
  const local = new Date(`${date}T${time}:00`)
  return local.toISOString()
}

// Map of id -> row, for showing names next to the ids the API returns.
export const indexBy = (rows, key) =>
  Object.fromEntries((rows || []).map((row) => [row[key], row]))
