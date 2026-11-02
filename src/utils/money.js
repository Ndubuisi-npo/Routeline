/**
 * The API sends money as two-decimal strings ("12500.00") with a currency.
 * Arithmetic is done in integer kobo so values never drift.
 */
export function toMoney(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '0.00'
  return (Math.round(n * 100) / 100).toFixed(2)
}

function toKobo(value) {
  return Math.round(Number(value) * 100)
}

export function sumMoney(values) {
  const kobo = values.reduce((acc, v) => acc + toKobo(v || 0), 0)
  return (kobo / 100).toFixed(2)
}

export function scaleMoney(value, factor) {
  // Fares are rounded to the nearest 50 naira, as operators price them.
  const naira = Math.round((toKobo(value) * factor) / 100 / 50) * 50
  return naira.toFixed(2)
}

/** "₦12,500" (whole naira) or "₦12,500.50" when there are kobo. */
export function formatMoney(value, currency = 'NGN') {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  const symbol = currency === 'NGN' ? '₦' : `${currency} `
  const hasKobo = Math.round(n * 100) % 100 !== 0
  return (
    symbol +
    n.toLocaleString('en-NG', {
      minimumFractionDigits: hasKobo ? 2 : 0,
      maximumFractionDigits: 2
    })
  )
}

/** "₦1.2M", "₦450K" or "₦900" for tight spaces such as chart labels. */
export function formatCompactMoney(value, currency = 'NGN') {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  const symbol = currency === 'NGN' ? '₦' : `${currency} `
  const abs = Math.abs(n)
  if (abs >= 1e9) return `${symbol}${(n / 1e9).toFixed(1).replace(/\.0$/, '')}B`
  if (abs >= 1e6) return `${symbol}${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`
  if (abs >= 1e3) return `${symbol}${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`
  return `${symbol}${Math.round(n)}`
}
