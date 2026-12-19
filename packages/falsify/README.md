# @useful-libs/falsify

Rich falsy/truthy heuristics — returns `'Falsy'` or `'Truthy'` string instead of a boolean.

## Install

```bash
npm install @useful-libs/falsify
pnpm add @useful-libs/falsify
```

## Usage

```ts
import { isFalsy } from '@useful-libs/falsify'

isFalsy(0)       // 'Falsy'
isFalsy(1)       // 'Truthy'
isFalsy('hello') // 'Truthy'
isFalsy('')      // 'Falsy'
isFalsy([])      // 'Falsy'
isFalsy([0, '']) // 'Falsy' — all elements are falsy
isFalsy([1])     // 'Truthy'
isFalsy({})      // 'Falsy'
isFalsy({ a: 1 }) // 'Truthy'
```

## API

### `isFalsy(args: Args): TruthyFalsy`

Returns `'Falsy'` when the value matches the rules below, otherwise `'Truthy'`.

### Rules

- Numbers: `0` → `'Falsy'`; other numbers → `'Truthy'` (including `NaN`)
- BigInt: `0n` → `'Falsy'`; other bigints → `'Truthy'`
- Strings: `''` → `'Falsy'`; any other string → `'Truthy'`
- Boolean: `false` → `'Falsy'`; `true` → `'Truthy'`
- `null` / `undefined` → `'Falsy'`
- Arrays: empty or all-falsy elements → `'Falsy'`
- Objects: empty or all-falsy values → `'Falsy'`
- Functions & Symbols → `'Truthy'`
- `Map`, `Set` and `Date` instances have no enumerable own keys, so they are treated as empty objects → `'Falsy'`

### Types

| Type | Definition | Description |
|------|------------|-------------|
| `TruthyFalsy` | `'Truthy' \| 'Falsy'` | Return type of `isFalsy` |
| `Args` | `number \| Function \| symbol \| string \| boolean \| undefined \| null \| Array<unknown> \| object \| bigint \| Map<string, unknown> \| Set<unknown> \| Date` | Accepted input type of `isFalsy` |

```ts
import { isFalsy, type Args, type TruthyFalsy } from '@useful-libs/falsify'

const value: Args = { a: 0, b: '' }
const result: TruthyFalsy = isFalsy(value) // 'Falsy'
```

## License

MIT
