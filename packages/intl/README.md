<details>
<summary>Quick navigation 🌍</summary>

- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
  - [formatCurrency](#formatcurrency)
  - [formatDate](#formatdate)
- [Types (exhaustive)](#types-exhaustive)
- [Examples](#examples)
- [Notes & compatibility](#notes--compatibility)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

</details>

# @useful-libs/intl 💱

Tiny, focused wrappers around the native `Intl` APIs to simplify common formatting tasks (currency and dates). Lightweight, zero-dependency, and ship with TypeScript types.

<a id="installation"></a>
## ⚙️ Installation

Use your package manager of choice:

```/dev/null/install.sh#L1-6
# npm
npm install @useful-libs/intl

# pnpm
pnpm add @useful-libs/intl

# yarn
yarn add @useful-libs/intl
```

> [!NOTE]
> This package is ESM-first. Make sure your runtime/bundler configuration supports ES modules (or transpile accordingly).

<a id="quick-start"></a>
## 🚀 Quick start

Basic usage examples are shown below. All helpers are pure wrappers over `Intl` and return formatted strings.

```useful-libs/packages/intl/src/format.ts#L1-80
import { formatCurrency, formatDate } from '@useful-libs/intl'

console.log(formatCurrency({ value: 1234.5, locale: 'es-ES', currency: 'EUR' }))
console.log(formatDate({ value: new Date(), locale: 'en-US' }))
```

<a id="api"></a>
## 📚 API

The package provides two main helpers:

- `formatCurrency(args)` — format numeric values as currency.
- `formatDate(args)` — format Date values using `Intl.DateTimeFormat`.

Both functions accept a small configuration object and return a localized string.

<a id="formatcurrency"></a>
### formatCurrency({ value, locale?, currency, options? }) → string

Description: Wraps `Intl.NumberFormat` for currency formatting.

Signature summary:
- `formatCurrency({ value: number, locale?: Locale, currency: CurrencyCode, options?: NumberFormatOptions }): string`

```useful-libs/packages/intl/src/format.ts#L1-40
const s = formatCurrency({
  value: 1000,
  locale: 'de-DE',
  currency: 'EUR'
})
console.log(s) // e.g. "1.000,00 €"
```

<a id="formatdate"></a>
### formatDate({ value, locale?, options? }) → string

Description: Wraps `Intl.DateTimeFormat` for date/time formatting.

Signature summary:
- `formatDate({ value: Date, locale?: Locale, options?: DateTimeFormatOptions }): string`

```useful-libs/packages/intl/src/format.ts#L40-80
const d = formatDate({
  value: new Date('2020-05-01T12:00:00Z'),
  locale: 'en-GB',
  options: { year: 'numeric', month: 'short', day: '2-digit' }
})
console.log(d) // e.g. "01 May 2020"
```

<a id="types-exhaustive"></a>
## 🧾 Types (exhaustive)

Types are declared in `src/index.d.ts`. The section below summarizes important exported types and options you can pass to the helpers.

```useful-libs/packages/intl/src/index.d.ts#L1-200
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
```

Key types (condensed):

| Type | Description |
|---|---|
| `NumberFormatOptions` | Options compatible with `Intl.NumberFormat` (style, currency, minimum/maximum digits, grouping, rounding, etc.) |
| `DateTimeFormatOptions` | Options for `Intl.DateTimeFormat` (year, month, day, hour, minute, second, dateStyle/timeStyle, timezone, etc.) |
| `Locale` | Union type of supported locale string constants used in the package (from internal `LOCALES` map) |
| `CurrencyCode` | Union type of supported currency ISO codes (from internal `CURRENCY_CODES`) |

Example: the `formatCurrency` function expects an object with:
- `value: number` (required)
- `locale?: Locale` (optional, default `'en-US'`)
- `currency: CurrencyCode` (required)
- `options?: NumberFormatOptions` (optional)

> [!TIP]
> If you use TypeScript, import the types from the package's types file (they are exported in `src/index.d.ts`) for better IDE/autocomplete support.

<a id="examples"></a>
## ✨ Examples

Formatting currency:

```useful-libs/packages/intl/src/format.ts#L1-40
import { formatCurrency } from '@useful-libs/intl'

console.log(formatCurrency({ value: 1234.5, locale: 'en-US', currency: 'USD' })) // $1,234.50
console.log(formatCurrency({ value: 1234.5, locale: 'de-DE', currency: 'EUR' })) // 1.234,50 €
```

Formatting dates:

```useful-libs/packages/intl/src/format.ts#L40-80
import { formatDate } from '@useful-libs/intl'

console.log(formatDate({ value: new Date(), locale: 'es-ES' }))
console.log(formatDate({ value: new Date(), locale: 'en-GB', options: { year: 'numeric', month: 'short', day: '2-digit' } }))
```

<a id="notes--compatibility"></a>
## ⚠️ Notes & compatibility

> [!NOTE]
> The helpers are thin wrappers — they create an `Intl` formatter per call and return the formatted result. This keeps the API simple and side-effect free.

> [!WARNING]
> In Node.js, available ICU locale data depends on how Node was built. Some Node builds include only a small subset of locales. If you need wide locale coverage, use a Node build with full ICU support or provide the full ICU data (e.g., `full-icu`).

> [!CAUTION]
> Passing invalid `locale` or `currency` values will cause the underlying `Intl` constructors to throw. Validate inputs in user-facing code if necessary.

> [!TIP]
> For repeated formatting of many values in hot code paths, consider reusing a created `Intl.NumberFormat` / `Intl.DateTimeFormat` instance rather than calling the helper repeatedly (the helper creates formatters per call for simplicity).

<a id="testing"></a>
## 🧪 Testing

Package tests (if included) use the monorepo test runner. From the package root you can run:

```/dev/null/test.sh#L1-3
# example (run in repo or use your monorepo scripts)
pnpm test
# or
npm test
```

> [!NOTE]
> When writing tests around locales, keep in mind Node's ICU data—tests depending on localized outputs may behave differently on Node builds with limited locales.

<a id="contributing"></a>
## 🤝 Contributing

Contributions are welcome. If you plan to add features or update types:

- Fork the repository and create a branch.
- Add/modify tests for new behavior.
- Keep changes small and focused; add README updates when behavior changes.
- Open a PR with a clear description.

> [!IMPORTANT]
> If you add locale/currency constants to the package, update `src/index.d.ts` to keep types in sync.

<a id="license"></a>
## 📄 License

MIT

> [!TIP]
> If you want this README translated to another language or to include runnable HTML/Node examples, tell me which format you prefer and I can add them.