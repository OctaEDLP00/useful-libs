# @useful-libs/date 🕒

Tiny date utility providing a small `NewDate` wrapper with a couple of convenience helpers for locale-aware manipulation and simple token-based formatting.

<details>
<summary>Quick navigation 📅</summary>

- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
  - [Class: NewDate](#class-newdate)
  - [LOCALE_TYPE](#locale-type)
- [Types](#types)
- [Examples](#examples)
- [Notes & warnings](#notes--warnings)
- [Contributing](#contributing)
- [License](#license)

</details>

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

// Convert a date to a locale date:
const local = nd.localeDate('en-US', new Date('2023-08-15T10:30:45'))

// Format using tokens:
const str = nd.format('YYYY-MM-DD HH:mm:ss')
console.log(str) // e.g. '2023-08-15 10:30:45'

// Get native Date copy of the wrapped value
const native = nd.toDate()
```

<a id="api"></a>
## 📚 API

Public exports:
- `NewDate` — class wrapper around a native `Date` (also available as the default export: `export default { NewDate }`).
- `LOCALE_TYPE` — constant mapping country names to locale strings (e.g. `LOCALE_TYPE.SPAIN` → `'es-ES'`).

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
  - Returns a `Date` constructed from `toLocaleString(...)` using the provided locale.
  - When no `date` is given (neither as second argument nor via the options object), the current date (`new Date()`) is used. Defaults to locale `'en-US'`.
  - Overloads:
    - `localeDate(localeString?: Locale, date?: Date)`
    - `localeDate({ localeString?: Locale, date?: Date })`
- `format(formatStr: string): string`
  - Simple token-based formatter. Supported tokens:
    - `YYYY` — full year (e.g. `2023`)
    - `MM` — month, zero-padded (01–12)
    - `DD` — day of month, zero-padded (01–31)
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

<a id="locale-type"></a>
### `LOCALE_TYPE` 🌍

Constant object mapping country names to locale strings:

```ts
import { LOCALE_TYPE } from '@useful-libs/date'

LOCALE_TYPE.SPAIN // 'es-ES'
LOCALE_TYPE.JAPAN // 'ja-JP'
LOCALE_TYPE.UNITED_STATES // 'en-US'
```

<a id="types"></a>
## 🧾 Types

Type declarations are included with the package (see `src/index.d.ts`). Below are the most relevant public types, summarized.

Key types summary:

| Type | Definition / Notes |
|---|---|
| `Locale` | Union of locale string literals (the values of `LOCALE_TYPE`, e.g. `'en-US'`, `'es-ES'`, ...). Use for `locale` parameters. |
| `Options` | `{ localeString?: Locale; date?: Date }` — used by `localeDate`. |
| `NewDateImpl` | Interface implemented for `localeDate` and `format`. |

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
console.log(nd.format('YYYY-MM-DD HH:mm:ss')) // e.g. '2023-08-15 09:05:03'
```

2) Locale conversion using a locale string:

```js
const nd = new NewDate(new Date('2023-12-31T23:59:59'))
const d = nd.localeDate('es-ES', new Date('2023-12-31T23:59:59'))
console.log(d.toString())
```

3) Locale conversion using options object:

```js
const nd = new NewDate(new Date())
const d = nd.localeDate({ localeString: 'fr-FR', date: new Date() })
```

<a id="notes--warnings"></a>
## ⚠️ Notes & warnings

> [!NOTE]
> `localeDate` creates a `Date` by calling `toLocaleString` and constructing a new `Date` from that string. This can behave differently across environments and locales. If you rely on precise timezone or locale-sensitive parsing, prefer using `Intl` APIs or a robust date library.

> [!TIP]
> `NewDate` is intentionally minimal. Use it for small utilities and convenience; for production-ready parsing/formatting consider established libraries that handle edge cases, time zones, and locale intricacies.

<a id="contributing"></a>
## 🤝 Contributing

If you'd like to help improve this package:

- Add unit tests for `format` tokens and `localeDate` behavior across locales.
- Open a PR with a clear description and tests.

<a id="license"></a>
## 📄 License

MIT
