import type {
  FormatCurrencyProps,
  FormatDateProps,
  FormatListProps,
  FormatRelativeTimeProps,
  FormatDurationProps,
  DurationFormatOptions,
  DurationFormatUnit,
  Locale,
} from './types.js'

/** Default locale used when none is provided or the tag is invalid. */
const DEFAULT_LOCALE = 'en-US'

/**
 * Constructor shape of {@link Intl.DurationFormat}, declared locally so the
 * package compiles on libs that don't ship the type yet.
 */
type IntlDurationFormatConstructor = new (
  locales?: string | Array<string>,
  options?: DurationFormatOptions,
) => { format(duration: Partial<Record<DurationFormatUnit, number>>): string }

const IntlDurationFormat = (
  Intl as unknown as {
    DurationFormat?: IntlDurationFormatConstructor
  }
).DurationFormat

/**
 * Canonicalize a locale tag, falling back to {@link DEFAULT_LOCALE} for empty/invalid tags.
 * @param locales - BCP 47 locale tag to validate.
 * @returns The canonical locale tag, or `'en-US'` when invalid.
 */
const safeLocales = (locales: Locale): Locale => {
  if (typeof locales !== 'string' || locales.trim() === '') return DEFAULT_LOCALE
  try {
    const canonical = Intl.getCanonicalLocales(locales)
    return canonical[0] as Locale
  } catch {
    return DEFAULT_LOCALE
  }
}

/**
 * Format a number as currency via `Intl.NumberFormat`.
 * @param props - {@link FormatCurrencyProps} (`value`, `currency`, optional `locales` defaulting to `'en-US'`, and `options`).
 * @returns The formatted currency string.
 * @example
 * ```ts
 * formatCurrency({ value: 1234.56, currency: 'USD' }) // => '$1,234.56'
 * ```
 */
const formatCurrency = ({
  value,
  locales = 'en-US',
  currency = 'USD',
  options,
}: FormatCurrencyProps) => {
  locales = safeLocales(locales)
  return new Intl.NumberFormat(locales, { currency, style: 'currency', ...options }).format(value)
}

/**
 * Format a date via `Intl.DateTimeFormat`.
 * @param props - {@link FormatDateProps} (`value` as `Date`, optional `locales` defaulting to `'en-US'`, and `options`).
 * @returns The formatted date string.
 * @example
 * ```ts
 * formatDate({ value: new Date('2024-01-15'), locales: 'en-US', options: { dateStyle: 'long' } })
 * ```
 */
const formatDate = ({ locales = 'en-US', value, options }: FormatDateProps) => {
  locales = safeLocales(locales)
  return new Intl.DateTimeFormat(locales, options).format(value)
}

/**
 * Join a list of strings via `Intl.ListFormat`.
 * @param props - {@link FormatListProps} (`list`, optional `locales` defaulting to `'en-US'`, and `options`).
 * @returns The joined list string.
 */
const formatList = ({ locales = 'en-US', list, options }: FormatListProps) => {
  locales = safeLocales(locales)
  return new Intl.ListFormat(locales, options).format(list)
}

/**
 * Format a relative time value via `Intl.RelativeTimeFormat`.
 * @param props - {@link FormatRelativeTimeProps} (`value`, `unit`, optional `locales` defaulting to `'en-US'`, and `options`).
 * @returns The formatted relative-time string.
 */
const formatRelativeTime = ({
  locales = 'en-US',
  options,
  value,
  unit,
}: FormatRelativeTimeProps) => {
  locales = safeLocales(locales)
  return new Intl.RelativeTimeFormat(locales, options).format(value, unit)
}

/**
 * Format a duration via `Intl.DurationFormat`; throws when the runtime lacks it.
 * @param props - {@link FormatDurationProps} (`duration`, optional `locales` defaulting to `'en-US'`, and `options`).
 * @returns The formatted duration string.
 */
const formatDuration = ({ locales = 'en-US', duration, options }: FormatDurationProps) => {
  locales = safeLocales(locales)
  if (typeof IntlDurationFormat !== 'function') {
    throw new Error('Intl.DurationFormat is not supported in this runtime')
  }
  return new IntlDurationFormat(locales, options).format(duration)
}

/**
 * Grouped formatter functions (`formatCurrency`, `formatDate`, `formatList`, `formatRelativeTime`, `formatDuration`).
 */
const formatters = {
  formatCurrency,
  formatDate,
  formatList,
  formatRelativeTime,
  formatDuration,
}

export { formatCurrency, formatDate, formatList, formatRelativeTime, formatDuration, formatters }
