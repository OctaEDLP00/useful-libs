import { CURRENCY_CODES, LOCALES } from './const.js'

type NumberFormatOptionsStyle = 'decimal' | 'currency' | 'percent'

type NumberFormatOptionsCurrencyDisplay = 'symbol' | 'code' | 'name'

interface NumberFormatOptionsUseGroupingRegistry {
  min2: never
  auto: never
  always: never
}

type NumberFormatOptionsUseGrouping =
  {} extends NumberFormatOptionsUseGroupingRegistry ? boolean
  : keyof NumberFormatOptionsUseGroupingRegistry | 'true' | 'false' | boolean

type DateTimeStyle = 'full' | 'long' | 'medium' | 'short'

type Locale = (typeof LOCALES)[keyof typeof LOCALES]
type CurrencyCode = (typeof CURRENCY_CODES)[keyof typeof CURRENCY_CODES]

export {
  NumberFormatOptionsStyle,
  NumberFormatOptionsCurrencyDisplay,
  NumberFormatOptionsUseGrouping,
  DateTimeStyle,
  Locale,
  CurrencyCode,
}
