# @useful-libs/intl

Thin wrappers around native `Intl` APIs for currency, date, list, relative-time, and duration formatting.

## Install

```bash
npm install @useful-libs/intl
pnpm add @useful-libs/intl
```

## Usage

```ts
import { formatCurrency, formatDate, formatList, formatRelativeTime, formatDuration } from '@useful-libs/intl'

formatCurrency({ value: 1234.5, locales: 'es-ES', currency: 'EUR' })
// "1234,50 €" (exact output depends on the runtime ICU data)

formatDate({
  value: new Date('2020-05-01T00:00:00Z'),
  locales: 'en-GB',
  options: { year: 'numeric', month: 'short', day: '2-digit' },
}) // "01 May 2020" (exact output depends on time zone / ICU data)

formatList({ 
  list: ['apples', 'oranges', 'bananas'],
  locales: 'en-US' 
}) // "apples, oranges, and bananas"

formatRelativeTime({ 
  value: -1, 
  unit: 'day', 
  locales: 'en-US' 
}) // "yesterday"

formatDuration({ 
  duration: { 
    hours: 1, 
    minutes: 30 
  }, 
  locales: 'en-US'
}) // "1 hr. 30 min." (requires `Intl.DurationFormat` in the runtime)
```

Invalid locale tags fall back to `'en-US'` instead of throwing (`RangeError`-safe).

## API

| Function | Signature | Description |
|---|---|---|
| `formatCurrency` | `formatCurrency({ value, locales?, currency, options? }): string` | `Intl.NumberFormat` wrapper with `style: 'currency'` |
| `formatDate` | `formatDate({ value, locales?, options? }): string` | `Intl.DateTimeFormat` wrapper |
| `formatList` | `formatList({ list, locales?, options? }): string` | `Intl.ListFormat` wrapper |
| `formatRelativeTime` | `formatRelativeTime({ value, unit, locales?, options? }): string` | `Intl.RelativeTimeFormat` wrapper |
| `formatDuration` | `formatDuration({ duration, locales?, options? }): string` | `Intl.DurationFormat` wrapper (throws if unsupported) |
| `formatters` | `{ formatCurrency, formatDate, formatList, formatRelativeTime, formatDuration }` | Object bundling all five formatters |

### Options

- `formatCurrency({ value: number, locales?: Locale, currency: CurrencyCode, options?: Omit<Intl.NumberFormatOptions, 'currency' | 'style'> })`
  - `locales` defaults to `'en-US'`, `currency` defaults to `'USD'`.
- `formatDate({ value: Date, locales?: Locale, options?: Intl.DateTimeFormatOptions })`
  - `locales` defaults to `'en-US'`.
- `formatList({ list: Iterable<string>, locales?: Locale, options?: Intl.ListFormatOptions })`
  - `locales` defaults to `'en-US'`.
- `formatRelativeTime({ value: number, unit: Intl.RelativeTimeFormatUnit, locales?: Locale, options?: Intl.RelativeTimeFormatOptions })`
  - `locales` defaults to `'en-US'`.
- `formatDuration({ duration: Partial<Record<DurationFormatUnit, number>>, locales?: Locale, options?: DurationFormatOptions })`
  - `locales` defaults to `'en-US'`. Throws `Error('Intl.DurationFormat is not supported in this runtime')` when the runtime lacks `Intl.DurationFormat`.
- `DurationFormatOptions`: `{ style?: 'long' | 'short' | 'narrow' | 'digital', years/months/weeks/days/hours/minutes/seconds?: 'long' | 'short' | 'narrow' | 'numeric' | '2-digit', milliseconds/microseconds/nanoseconds?: 'long' | 'short' | 'narrow', fractionalDigits?: number, localeMatcher?: 'lookup' | 'best fit', numberingSystem?: string }`
- `DurationFormatUnit`: `'years' | 'months' | 'weeks' | 'days' | 'hours' | 'minutes' | 'seconds' | 'milliseconds' | 'microseconds' | 'nanoseconds'`
- `Locale`: union of supported locale tags (e.g. `'en-US'`, `'es-ES'`, `'fr-FR'` — see `src/const.ts` `LOCALES`).
- `CurrencyCode`: union of ISO currency codes (e.g. `'USD'`, `'EUR'` — see `src/const.ts` `CURRENCY_CODES`).

## License

MIT
