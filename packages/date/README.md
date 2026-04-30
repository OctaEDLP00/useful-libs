<details>
<summary>Quick navigation 📅</summary>

- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
  - [Class: NewDate](#class-newdate)
- [Types](#types)
- [Examples](#examples)
- [Notes & warnings](#notes--warnings)
- [Contributing](#contributing)
- [License](#license)

</details>

# @useful-libs/date 🕒

Tiny date utility providing a small `NewDate` wrapper with a couple of convenience helpers for locale-aware manipulation and simple token-based formatting.

<a id="installation"></a>
## 📦 Installation

Install with your package manager:

```bash
# npm
npm install @useful-libs/date

# pnpm
pnpm add @useful-libs/date

# yarn
yarn add @useful-libs/date
```

<a id="quick-start"></a>
## 🚀 Quick start

```js
import { NewDate } from '@useful-libs/date'

// Construct from a native Date:
const nd = new NewDate(new Date('2023-08-15T10:30:45'))

// Convert to a locale date:
const local = nd.localeDate('en-US') // returns a Date created using locale formatting

// Format using tokens:
const str = nd.format('YYYY-MM HH:mm:ss')
console.log(str) // e.g. '2023-08 10:30:45'

// Get native Date copy
const native = nd.toDate()
```

<a id="api"></a>
## 📚 API

Public exports:
- `NewDate` — class wrapper around a native `Date`.

<a id="class-newdate"></a>
### Class: `NewDate` ✨

Constructor:
```ts
new NewDate(date: Date)
```

Properties:
- `value: Date` — the original native `Date` passed to the constructor (readonly).

Instance Methods:
- `localeDate(optionsOrLocaleString?: Options | Locale, date?: Date): Date`
  - Returns a `Date` constructed from `toLocaleString(...)` using the provided locale or options.
  - Overloads:
    - `localeDate(localeString?: Locale, date?: Date)`
    - `localeDate({ localeString?: Locale, date?: Date })`
- `format(formatStr: string): string`
  - Simple token-based formatter. Supported tokens in the current implementation:
    - `YYYY` — full year (e.g. `2023`)
    - `MM` — month, zero-padded (01–12)
    - `DD` — (see Notes below)
    - `HH` — hours, zero-padded (00–23)
    - `mm` — minutes, zero-padded (00–59)
    - `ss` — seconds, zero-padded (00–59)
- `toDate(): Date`
  - Returns a new native `Date` instance copied from the internal `value`.

API signature table:

| Method | Signature | Returns |
|---|---:|---|
| constructor | `new NewDate(date: Date)` | `NewDate` |
| localeDate | `localeDate(optionsOrLocaleString?: Options \| Locale, date?: Date): Date` | `Date` |
| format | `format(formatStr: string): string` | `string` |
| toDate | `toDate(): Date` | `Date` |

<a id="types"></a>
## 🧾 Types

Type declarations are included with the package (see `src/index.d.ts`). Below are the most relevant public types, summarized.

Key types summary:

| Type | Definition / Notes |
|---|---|
| `Locale` | Union of locale string literals defined in the package (e.g. `'en-US'`, `'es-ES'`, ...). Use for `locale` parameters. |
| `Options` | `{ localeString?: Locale; date?: Date }` — used by `localeDate`. |
| `NewDate` | Class implementing `localeDate`, `format`, `toDate`. |
| `format` tokens | `YYYY`, `MM`, `DD` (see Notes), `HH`, `mm`, `ss` |

Example (TS import of types):
```ts
import type { Locale } from '@useful-libs/date'
```

> [!TIP]
> If you need full-featured formatting, consider using libraries such as `date-fns`, `luxon` or `Intl.DateTimeFormat` directly for more robust and configurable formatting options.

<a id="examples"></a>
## ✨ Examples

1) Create and format:

```js
import { NewDate } from '@useful-libs/date'

const nd = new NewDate(new Date('2023-08-15T09:05:03'))
console.log(nd.format('YYYY-MM HH:mm:ss')) // e.g. '2023-08 09:05:03'
```

2) Locale conversion using a locale string:

```js
const nd = new NewDate(new Date('2023-12-31T23:59:59'))
const d = nd.localeDate('es-ES')
console.log(d.toString())
```

3) Locale conversion using options object:

```js
const nd = new NewDate(new Date())
const d = nd.localeDate({ localeString: 'fr-FR', date: new Date() })
```

<a id="notes--warnings"></a>
## ⚠️ Notes & warnings

> [!WARNING]
> The current implementation of the `format` method uses `getDay()` for the `DD` token, which returns the weekday (0–6, Sunday=0) rather than the day-of-month (1–31). This appears to be a bug. Do not rely on `DD` for day-of-month values until this is fixed.

> [!NOTE]
> `localeDate` creates a `Date` by calling `toLocaleString` and constructing a new `Date` from that string. This can behave differently across environments and locales. If you rely on precise timezone or locale-sensitive parsing, prefer using `Intl` APIs or a robust date library.

> [!TIP]
> `NewDate` is intentionally minimal. Use it for small utilities and convenience; for production-ready parsing/formatting consider established libraries that handle edge cases, time zones, and locale intricacies.

<a id="contributing"></a>
## 🤝 Contributing

If you'd like to help improve this package:

- Fix the `DD` formatting behavior (replace `getDay()` with `getDate()` for day-of-month).
- Add unit tests for `format` tokens and `localeDate` behavior across locales.
- Open a PR with a clear description and tests.

<a id="license"></a>
## 📄 License

MIT
