# @useful-libs/deep-equal

Dependency-free deep equality comparison for objects, arrays, and primitives.

## Install

```bash
npm install @useful-libs/deep-equal
pnpm add @useful-libs/deep-equal
```

## Usage

```ts
import { deepEqual } from '@useful-libs/deep-equal'

deepEqual({ a: 1, b: { c: 2 } }, { b: { c: 2 }, a: 1 }) // true
deepEqual([1, 2, 3], [1, 2, 3])                          // true
deepEqual(new Date(2024, 0, 1), new Date(2024, 0, 1))     // true
deepEqual(/abc/g, /abc/g)                                 // true

deepEqual(1, '1')          // false (strict comparison)
deepEqual(null, undefined) // false
deepEqual({}, [])          // false (different types)
deepEqual([1, 2], [2, 1])  // false (order matters for arrays)
```

## API

### `deepEqual(a: unknown, b: unknown): boolean`

Returns `true` if `a` and `b` are deeply equal.

- **Primitives** are compared with `===` (so `1` is never equal to `"1"`).
- **`null` / `undefined`** are only equal to themselves (`null === null` is true, `null === undefined` is false).
- **`Date`** objects are compared by their timestamp (`getTime()`).
- **`RegExp`** objects are compared by their string representation.
- **Arrays** must have the same length and equal elements at each index (order matters).
- **Plain objects** must have the same keys, and each value is compared recursively.
- Mixed types (e.g. `{}` vs `[]`) always return `false`.

## License

MIT
