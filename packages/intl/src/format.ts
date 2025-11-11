import type { DateTimeFormatOptions, Locale, NumberFormatOptions, CurrencyCode } from './index.d.js'

function formatCurrency({
  value,
  locale = 'en-US',
  currency = 'USD',
  options,
}: {
  value: number
  locale?: Locale
  currency: CurrencyCode
  options?: Omit<NumberFormatOptions, 'currency' | 'style'>
}) {
  const formatter = new Intl.NumberFormat(locale, {
    currency,
    style: 'currency',
    ...options
  })
  return formatter.format(value)
}

function formatDate({
  locale = 'en-US',
  value,
  options,
}: {
  locale: Locale
  value: Date
  options?: DateTimeFormatOptions
}) {
  const formatter = new Intl.DateTimeFormat(locale, options)
  return formatter.format(value)
}

export { formatCurrency, formatDate }
export default { formatCurrency, formatDate }
