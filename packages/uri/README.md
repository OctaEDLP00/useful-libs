<details>
<summary>Quick navigation 🌐</summary>

- [Installation](#installation)
- [Quick usage](#quick-usage)
- [API](#api)
  - [Class: URLManager](#class-urlmanager)
  - [Static Utilities](#static-utilities)
- [Methods & Signatures](#methods--signatures)
- [Exhaustive Types](#exhaustive-types)
- [Error Handling](#error-handling)
- [Notes & Recommendations](#notes--recommendations)
- [Contributing](#contributing)
- [License](#license)

</details>

# URLManager 🔗

Expert URL manipulation for modern environments. A lightweight, chainable class wrapper around the native Web URL API, designed for clean parameter management, path joining, and URL normalization.

## 📦 Installation <a id="installation"></a>

```bash
# npm
npm install @useful-libs/uri

# pnpm
pnpm add @useful-libs/uri

# yarn
yarn add @useful-libs/uri
```

> [!NOTE]
> The package.json in this repository currently lists the name `@useful-libs/meocolors` (typo). Verify the package name before publishing or installing.

## 🚀 Quick usage <a id="quick-usage"></a>

```js
import { URLManager } from '@useful-lib/url'

const url = new URLManager('https://WWW.Example.Com/PATH?utm_source=ad&id=123')
  .normalize() // => [https://example.com/path](https://example.com/path)
  .clearTracking() // removes utm_source
  .setParams({ lang: 'en', theme: 'dark' })
  .toString()

console.log(url)
// => '[https://example.com/path?id=123&lang=en&theme=dark](https://example.com/path?id=123&lang=en&theme=dark)'

// Check internal domains
const isInternal = new URLManager('[https://blog.mysite.com](https://blog.mysite.com)').isInternal(
  'mysite.com',
) // true
```

## 📚 API <a id="api"></a>

Public exports:

- `URLManager` — The core chainable class.
- `URLParserError` — Custom error thrown on invalid URL input.

### Class: `URLManager` <a id="class-neocolors"></a>

Constructor

```ts
new URLManager(url: string | URL)
```

Purpose: Wraps a URL and provides chainable methods for mutation. Methods that modify the URL state return the same `URLManager` instance for fluent API usage.

Representative usage:

```js
const manager = new URLManager(window.location.href)
manager.toggleParam('view', 'grid').setParams({ page: 1 })
```

### Static Utilities <a id="utilities"></a>

- `URLManager.joinPath(...segments)` — Reliably joins path fragments without double slashes.

## 🧾 Methods & Signatures <a id="methods--signatures"></a>

Class methods — return `URLManager` (this) for chaining unless noted:

| Method            | Parameters         | Returns                | Description                                                               |
| ----------------- | ------------------ | ---------------------- | ------------------------------------------------------------------------- |
| constructor       | url: string \| URL | URLManager             | Initializes the instance. Throws URLParserError if the URL is invalid.    |
| getParams()       | —                  | Record<string, string> | Returns all search parameters as a plain object.                          |
| setParams()       | params: URLParams  | this                   | Updates or deletes multiple parameters. Use null or undefined to delete.  |
| toggleParam()     | key, value         | this                   | Adds the parameter if it doesn't exist; removes it if the value matches.  |
| isSecure()        | —                  | boolean                | Returns true if the protocol is https.                                    |
| clearTracking()   | —                  | this                   | Removes common tracking parameters (UTM, fbclid, gclid).                  |
| normalize()       | options?           | this                   | Fixes casing, removes www. and manages trailing slashes based on options. |
| getNumericParam() | key, default?      | number                 | Parses a parameter as a number with an optional fallback.                 |
| isInternal()      | baseDomain         | boolean                | Checks if the hostname belongs to the specified domain or its subdomains. |
| getDomain()       | —                  | string                 | Extracts the root domain (e.g., sub.example.com → example.com).           |
| static joinPath() | ...segments        | string                 | Utility to join path segments reliably without double slashes.            |
| matchPath()       | pattern            | MatchPathResult        | Matches the pathname against a pattern (e.g., /:id) and extracts params.  |
| toString()        | —                  | string                 | Returns the final URL as a string.                                        |

## 🧾 Exhaustive Types (from `src/types.d.ts`) <a id="exhaustive-types-from-typesdts"></a>

This library ships with full TypeScript support.

### `URLParams`

```ts
type URLParams = Record<string, string | number | boolean | null | undefined>
```

### `NormalizeOptions`

```ts
interface NormalizeOptions {
  readonly removeWWW?: boolean // Default: true
  readonly trailingSlash?: boolean // Default: false
  readonly lowercase?: boolean // Default: true
}
```

### `MatchPathResult`

```ts
interface MatchPathResult {
  readonly matches: boolean
  readonly params: Record<string, string>
}
```

## Notes & Recommendations <a id="notes--recommendations"></a>

> [!TIP]
> Use `setParams({ key: null })` to explicitly remove a parameter from the URL in a chain.

> [!IMPORTANT]
> The `normalize()` method by default converts the entire URL to lowercase and removes `www.`. Adjust `NormalizeOptions` if you need to preserve subdomain or path casing.

> [!NOTE]
> `matchPath` is a lightweight implementation. For complex routing needs (regex, optional segments), consider specialized routers.

## 🤝 Contributing <a id="contributing"></a>

Contributions welcome:

- Add new named styles or correct ANSI code pairs if needed.
- Add tests for hex/truecolor behavior and NO_COLOR handling.
- If you add public API changes, update `src/types.d.ts` and this README.

When opening a PR:

1. Keep changes focused.
2. Add tests for behavior changes.
3. Update README examples if public behavior or method names change.

## 📄 License <a id="license"></a>

MIT
