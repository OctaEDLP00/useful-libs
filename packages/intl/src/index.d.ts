import { CURRENCY_CODES, LOCALES } from './const.js'

type NumberFormatOptionsStyle = 'decimal' | 'currency' | 'percent'

type NumberFormatOptionsCurrencyDisplay = 'symbol' | 'code' | 'name'

interface NumberFormatOptionsUseGroupingRegistry {
  min2: never
  auto: never
  always: never
}

type NumberFormatOptionsUseGrouping = {} extends NumberFormatOptionsUseGroupingRegistry
  ? boolean
  : keyof NumberFormatOptionsUseGroupingRegistry | 'true' | 'false' | boolean

type NumberFormatOptionsSignDisplay = 'auto' | 'never' | 'always' | 'exceptZero'

interface NumberFormatOptions {
  /* lib.es5.d.ts */
  localeMatcher?: 'lookup' | 'best fit' | undefined
  style?: NumberFormatOptionsStyle | undefined
  currency?: string | undefined
  currencyDisplay?: NumberFormatOptionsCurrencyDisplay | undefined
  useGrouping?: NumberFormatOptionsUseGrouping | undefined
  minimumIntegerDigits?: number | undefined
  minimumFractionDigits?: number | undefined
  maximumFractionDigits?: number | undefined
  minimumSignificantDigits?: number | undefined
  maximumSignificantDigits?: number | undefined
  /* lib.es2023.intl.d.ts */
  roundingPriority?: 'auto' | 'morePrecision' | 'lessPrecision' | undefined
  roundingIncrement?:
    | 1
    | 2
    | 5
    | 10
    | 20
    | 25
    | 50
    | 100
    | 200
    | 250
    | 500
    | 1000
    | 2000
    | 2500
    | 5000
    | undefined
  roundingMode?:
    | 'ceil'
    | 'floor'
    | 'expand'
    | 'trunc'
    | 'halfCeil'
    | 'halfFloor'
    | 'halfExpand'
    | 'halfTrunc'
    | 'halfEven'
    | undefined
  trailingZeroDisplay?: 'auto' | 'stripIfInteger' | undefined
  /* lib.es2020.intl.d.ts */
  numberingSystem?: string | undefined
  compactDisplay?: 'short' | 'long' | undefined
  notation?: 'standard' | 'scientific' | 'engineering' | 'compact' | undefined
  signDisplay?: NumberFormatOptionsSignDisplay | undefined
  unit?: string | undefined
  unitDisplay?: 'short' | 'long' | 'narrow' | undefined
  currencySign?: 'standard' | 'accounting' | undefined
}

type DateTimeStyle = 'full' | 'long' | 'medium' | 'short'

interface DateTimeFormatOptions {
  /* lib.es2021.intl.d.ts */
  dateStyle?: DateTimeStyle | undefined
  timeStyle?: DateTimeStyle | undefined
  dayPeriod?: 'narrow' | 'short' | 'long' | undefined
  fractionalSecondDigits?: 1 | 2 | 3 | undefined
  /* lib.es5.d.ts */
  localeMatcher?: 'best fit' | 'lookup' | undefined
  weekday?: 'long' | 'short' | 'narrow' | undefined
  era?: 'long' | 'short' | 'narrow' | undefined
  year?: 'numeric' | '2-digit' | undefined
  month?: 'numeric' | '2-digit' | 'long' | 'short' | 'narrow' | undefined
  day?: 'numeric' | '2-digit' | undefined
  hour?: 'numeric' | '2-digit' | undefined
  minute?: 'numeric' | '2-digit' | undefined
  second?: 'numeric' | '2-digit' | undefined
  timeZoneName?:
    | 'short'
    | 'long'
    | 'shortOffset'
    | 'longOffset'
    | 'shortGeneric'
    | 'longGeneric'
    | undefined
  formatMatcher?: 'basic' | 'best fit' | undefined
  hour12?: boolean | undefined
  timeZone?: string | undefined
  /* lib.es2020.intl.d.ts */
  calendar?: string | undefined
  numberingSystem?: string | undefined
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24' | undefined
}

type Locale = (typeof LOCALES)[keyof typeof LOCALES]
type CurrencyCode = (typeof CURRENCY_CODES)[keyof typeof CURRENCY_CODES]

export {
  NumberFormatOptions,
  DateTimeFormatOptions,
  NumberFormatOptionsStyle,
  NumberFormatOptionsCurrencyDisplay,
  NumberFormatOptionsUseGrouping,
  DateTimeStyle,
  Locale,
  CurrencyCode,
}
