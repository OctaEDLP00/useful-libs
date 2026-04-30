import type { Locale, CurrencyCode } from './index.d.js'

type PropsBase<Options> = {
  locales: Locale
  options: Options
}

/**
 * Makes specific keys of a type optional.
 * @template T The base interface or type.
 * @template K The keys of T to make optional.
 */
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

type Props<Options, Keys extends keyof PropsBase<Options> = never> = Optional<
  PropsBase<Options>,
  Keys
>

export interface FormatDateProps extends Props<Intl.DateTimeFormatOptions, 'locales' | 'options'> {
  value: Date
}

export interface FormatCurrencyProps extends Props<
  Omit<Intl.NumberFormatOptions, 'currency' | 'style'>,
  'locales' | 'options'
> {
  value: number
  currency: CurrencyCode
}

export interface FormatListProps extends Props<Intl.ListFormatOptions, 'locales' | 'options'> {
  list: Iterable<string>
}

export interface FormatRelativeTimeProps extends Props<
  Intl.RelativeTimeFormatOptions,
  'locales' | 'options'
> {
  value: number
  unit: Intl.RelativeTimeFormatUnit
}

export interface FormatDurationProps extends Props<
  Intl.DurationFormatOptions,
  'locales' | 'options'
> {
  duration: Partial<Record<Intl.DurationFormatUnit, number>>
}

const formatCurrency = ({
  value,
  locales = 'en-US',
  currency = 'USD',
  options,
}: FormatCurrencyProps) =>
  new Intl.NumberFormat(locales, { currency, style: 'currency', ...options }).format(value)

const formatDate = ({ locales = 'en-US', value, options }: FormatDateProps) =>
  new Intl.DateTimeFormat(locales, options).format(value)

const formatList = ({ locales = 'en-US', list, options }: FormatListProps) =>
  new Intl.ListFormat(locales, options).format(list)

const formatRelativeTime = ({ locales = 'en-US', options, value, unit }: FormatRelativeTimeProps) =>
  new Intl.RelativeTimeFormat(locales, options).format(value, unit)

const formatDuration = ({ locales = 'en-US', options, duration }: FormatDurationProps) =>
  new Intl.DurationFormat(locales, options).format(duration)

const formatters = {
  formatCurrency,
  formatDate,
  formatList,
  formatRelativeTime,
  formatDuration,
}

export { formatCurrency, formatDate, formatList, formatRelativeTime, formatDuration, formatters }
export default {
  formatCurrency,
  formatDate,
  formatList,
  formatRelativeTime,
  formatDuration,
  formatters,
}
