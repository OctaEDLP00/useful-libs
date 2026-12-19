import { CURRENCY_CODES, LOCALES } from './const.js'

/** BCP 47 locale tag supported by the package (see {@link LOCALES}). */
type Locale = (typeof LOCALES)[keyof typeof LOCALES]
/** ISO 4217 currency code (see {@link CURRENCY_CODES}). */
type CurrencyCode = (typeof CURRENCY_CODES)[keyof typeof CURRENCY_CODES]

/** Base props with a required locale and formatter options object. */
type PropsBase<Options> = {
  /** BCP 47 locale tag. */
  locales: Locale
  /** Options forwarded to the underlying `Intl` formatter. */
  options: Options
}

/**
 * Props wrapper that makes the keys in `K` optional.
 * @template T The base interface or type.
 * @template K The keys of T to make optional.
 */
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

/** Props wrapper with selected keys made optional. */
type Props<Options, Keys extends keyof PropsBase<Options> = never> = Optional<
  PropsBase<Options>,
  Keys
>

/** Props for {@link formatDate}. */
interface FormatDateProps extends Props<Intl.DateTimeFormatOptions, 'locales' | 'options'> {
  /** Date to format. */
  value: Date
}

/** Props for {@link formatCurrency}. */
interface FormatCurrencyProps extends Props<
  Omit<Intl.NumberFormatOptions, 'currency' | 'style'>,
  'locales' | 'options'
> {
  /** Numeric amount to format. */
  value: number
  /** ISO 4217 currency code. Default `'USD'`. */
  currency: CurrencyCode
}

/** Props for {@link formatList}. */
interface FormatListProps extends Props<Intl.ListFormatOptions, 'locales' | 'options'> {
  /** Strings to join. */
  list: Iterable<string>
}

/** Props for {@link formatRelativeTime}. */
interface FormatRelativeTimeProps extends Props<
  Intl.RelativeTimeFormatOptions,
  'locales' | 'options'
> {
  /** Numeric offset (negative = past, positive = future). */
  value: number
  /** Unit the value is expressed in. */
  unit: Intl.RelativeTimeFormatUnit
}

/**
 * Units accepted by {@link Intl.DurationFormat} (ECMA-402).
 */
type DurationFormatUnit =
  | 'years'
  | 'months'
  | 'weeks'
  | 'days'
  | 'hours'
  | 'minutes'
  | 'seconds'
  | 'milliseconds'
  | 'microseconds'
  | 'nanoseconds'

/** Display style for a single duration unit. */
type DurationFormatStyles = 'long' | 'short' | 'narrow' | 'numeric' | '2-digit'
/** Display style for sub-second duration units. */
type DurationFormatStylesFraction = 'long' | 'short' | 'narrow'

/**
 * Options for {@link Intl.DurationFormat} (ECMA-402), kept local so the
 * package builds on libs that don't ship the type yet.
 */
type DurationFormatOptions = {
  /** Overall duration style. Default `'short'`. */
  style?: 'long' | 'short' | 'narrow' | 'digital'
  /** Display style for years. */
  years?: DurationFormatStyles
  /** Display style for months. */
  months?: DurationFormatStyles
  /** Display style for weeks. */
  weeks?: DurationFormatStyles
  /** Display style for days. */
  days?: DurationFormatStyles
  /** Display style for hours. */
  hours?: DurationFormatStyles
  /** Display style for minutes. */
  minutes?: DurationFormatStyles
  /** Display style for seconds. */
  seconds?: DurationFormatStyles
  /** Display style for milliseconds. */
  milliseconds?: DurationFormatStylesFraction
  /** Display style for microseconds. */
  microseconds?: DurationFormatStylesFraction
  /** Display style for nanoseconds. */
  nanoseconds?: DurationFormatStylesFraction
  /** Number of fractional digits. */
  fractionalDigits?: number
  /** Locale matching algorithm. */
  localeMatcher?: 'lookup' | 'best fit'
  /** Numbering system identifier. */
  numberingSystem?: string
}

/** Props for {@link formatDuration}. */
interface FormatDurationProps extends Props<DurationFormatOptions, 'locales' | 'options'> {
  /** Duration parts keyed by {@link DurationFormatUnit}. */
  duration: Partial<Record<DurationFormatUnit, number>>
}

export type {
  Locale,
  CurrencyCode,
  PropsBase,
  Optional,
  Props,
  FormatDateProps,
  FormatCurrencyProps,
  FormatListProps,
  FormatRelativeTimeProps,
  FormatDurationProps,
  DurationFormatUnit,
  DurationFormatStyles,
  DurationFormatStylesFraction,
  DurationFormatOptions,
}
