<details>
<summary>Quick navigation 🔎</summary>

- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
  - [isFalsy](#isfalsy)
- [Types (exhaustive)](#types-exhaustive)
- [Examples](#examples)
- [Notes & caveats](#notes--caveats)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

</details>

# falsify 🧪

Small utility that classifies a value as `'Falsy'` or `'Truthy'` using richer heuristics than JavaScript's built-in truthiness. Instead of returning a boolean, the function returns the string literal `'Falsy'` or `'Truthy'`, which can be convenient for validation messages, logging, or UX decisions.

<a id="installation"></a>
## 📦 Installation

```useful-libs/packages/falsify/README.md#L1-6
# npm
npm install @useful-libs/falsify

# pnpm
pnpm add @useful-libs/falsify

# yarn
yarn add @useful-libs/falsify
```

<a id="quick-start"></a>
## 🚀 Quick start

```useful-libs/packages/falsify/src/falsify.ts#L1-40
import { isFalsy } from '@useful-libs/falsify'

console.log(isFalsy(0))        // 'Falsy'
console.log(isFalsy('hello'))  // 'Truthy'
console.log(isFalsy([]))       // 'Falsy'
```

<a id="api"></a>
## 📚 API

### isFalsy(args: Args): 'Truthy' | 'Falsy' <a id="isfalsy"></a>

Determines whether `args` should be considered falsy according to the utility's extended rules.

- Signature: `isFalsy(args: Args): 'Truthy' | 'Falsy'`
- Returns: `'Falsy'` or `'Truthy'` (string literal)

Rules summary (high level):
- Numbers: `0`, `NaN` → `'Falsy'`
- BigInt: `0n` → `'Falsy'`
- Strings: empty string `''` → `'Falsy'`
- Boolean: `false` → `'Falsy'`
- `null` / `undefined` → `'Falsy'`
- Arrays: empty `[]` → `'Falsy'`; arrays where every element is `'Falsy'` → `'Falsy'`
- Objects: empty `{}` → `'Falsy'`; objects whose every value is `'Falsy'` → `'Falsy'`
- Functions & Symbols: considered `'Truthy'` unless their `.toString()` is empty
- Maps / Sets: `.size === 0` → `'Falsy'`
- Date: treated as an object (non-empty)

<a id="types-exhaustive"></a>
## 🧾 Types (exhaustive)

Types declared in `src/index.d.ts` (condensed):

```useful-libs/packages/falsify/src/index.d.ts#L1-40
type TruthyFalsy = 'Truthy' | 'Falsy'
type Args =
  | number
  | Function
  | symbol
  | string
  | boolean
  | undefined
  | null
  | Array<unknown>
  | object
  | bigint
  | Map<string, unknown>
  | Set<unknown>
  | Date

export type { TruthyFalsy, Args }
```

Type table:

| Name | Type | Description |
|---|---:|---|
| `Args` | union | Accepts number, bigint, string, boolean, Function, symbol, Array, object, Map, Set, Date, null/undefined |
| Return | `'Truthy' \| 'Falsy'` | String literal classification result |

<a id="examples"></a>
## ✨ Examples

Basic checks:

```useful-libs/packages/falsify/src/falsify.ts#L1-40
isFalsy(0)         // 'Falsy'
isFalsy(42)        // 'Truthy'
isFalsy('')        // 'Falsy'
isFalsy('text')    // 'Truthy'
```

Nested collections:

```useful-libs/packages/falsify/src/falsify.ts#L1-120
isFalsy([])                 // 'Falsy'
isFalsy([0, '', null])      // 'Falsy'  (all elements considered falsy)
isFalsy([0, 'ok'])          // 'Truthy' (not all elements are falsy)

isFalsy({})                 // 'Falsy'
isFalsy({ a: 0, b: '' })    // 'Falsy'
isFalsy({ a: 1, b: 0 })     // 'Truthy'
```

Maps and Sets:

```useful-libs/packages/falsify/src/falsify.ts#L120-200
isFalsy(new Map())           // 'Falsy'
isFalsy(new Set())           // 'Falsy'
isFalsy(new Map([['a', 1]])) // 'Truthy'
```

<a id="notes--caveats"></a>
## ⚠️ Notes & caveats

> [!NOTE]
> The function performs recursive checks for arrays and plain objects to determine if all contained values are falsy. This is useful for deep emptiness checks but be mindful of performance for very large structures.

> [!CAUTION]
> The implementation does not include cycle detection. Do not pass deeply nested circular objects unless you handle cycles externally — passing such values may cause a stack overflow.

> [!WARNING]
> For functions and symbols the utility treats them as `'Truthy'` unless `.toString()` returns an empty string (an extremely rare edge case).

> [!TIP]
> If you need a boolean instead of string labels, map `'Truthy'`/`'Falsy'` to `true`/`false` in your caller code.

<a id="testing"></a>
## 🧪 Testing

Run package tests (if available) with your monorepo test runner. Example:

```useful-libs/packages/falsify/README.md#L1-3
pnpm test
# or
npm test
```

When testing behavior on nested structures, add cases for arrays/objects containing mixed falsy and truthy items, and for Map/Set emptiness.

<a id="contributing"></a>
## 🤝 Contributing

Contributions are welcome! Suggested workflow:

1. Fork the repository and create a feature branch.
2. Add unit tests for any new behavior or edge cases.
3. Open a PR with a clear description and rationale.

> [!NOTE]
> If you change public types, update `src/index.d.ts` so TypeScript consumers receive accurate typings.

<a id="license"></a>
## 📄 License

MIT