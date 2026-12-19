# @useful-libs/deep-merge

Dependency-free deep merge of objects with immutable results — inputs are never mutated.

## Install

```bash
npm install @useful-libs/deep-merge
pnpm add @useful-libs/deep-merge
```

## Usage

```ts
import { deepMerge } from '@useful-libs/deep-merge'

// Merge two objects
deepMerge({ a: 1, b: { x: 1 } }, { b: { y: 2 }, c: 3 })
// => { a: 1, b: { x: 1, y: 2 }, c: 3 }

// Later values win on conflicts
deepMerge({ a: 1, b: 2 }, { b: 3 })
// => { a: 1, b: 3 }

// Merge an array of objects
deepMerge([{ a: 1 }, { b: 2 }])
// => { a: 1, b: 2 }

// Concatenate arrays instead of replacing
deepMerge([{ a: [1, 2] }, { a: [3, 4] }], { arraysAsSets: true })
// => { a: [1, 2, 3, 4] }
```

## API

### `deepMerge(...values: unknown[]): unknown`

Merges two or more values (usually plain objects) deeply. `null`/`undefined` values are skipped. Returns `undefined` if no values remain. A single value is returned as a deep clone (plain objects and arrays are cloned; `Date`/`RegExp` are copied).

### `deepMerge(values: unknown[], options?: DeepMergeOptions): unknown`

Array overload — merges all objects in the array, with optional options. This is the only overload that accepts `options`:

```ts
deepMerge([{ a: [1, 2] }, { a: [3, 4] }], { arraysAsSets: true })
// => { a: [1, 2, 3, 4] }
```

### `DeepMergeOptions`

| Property      | Type      | Default | Description                                                |
|---------------|-----------|---------|------------------------------------------------------------|
| `arraysAsSets`| `boolean` | `false` | If `true`, arrays are concatenated. By default, arrays in object properties are merged by index (later items win). |

## Notes

- The result is always a **new object** — neither the inputs nor nested values are mutated.
- Plain objects (including nested ones) are recursively merged. Non-plain objects (e.g. `Date`, `RegExp`) and primitives are replaced by the later value.
- When `arraysAsSets` is `false`, arrays in object properties are merged by index: `deepMerge({ a: [1, 2, 3] }, { a: [4, 5] })` → `{ a: [4, 5] }`.
- Merging is safe against circular references: an object merged with itself keeps the existing reference instead of recursing forever.

## License

MIT
