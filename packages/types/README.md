# @useful-libs/types

TypeScript utility types: prettify, merge, dot-paths, branding, type filters and exclusive-union helpers. Types only — zero runtime code, zero dependencies.

## Install

```bash
npm install @useful-libs/types
pnpm add @useful-libs/types
```

## Usage

```ts
import type { Merge, Path, PathType, Brand, RequireExactlyOne } from '@useful-libs/types'

// U wins on conflicting keys
type Config = Merge<{ port: number; host: string }, { host: 'localhost' }>
// { port: number; host: 'localhost' }

// Dot-separated paths of a nested object
type User = { id: string; profile: { name: string; age: number } }
type UserPath = Path<User>
// 'id' | 'profile' | 'profile.name' | 'profile.age'

type Age = PathType<User, 'profile.age'> // number

// Nominal typing (brands)
type UserId = Brand<string, 'UserId'>

// Exactly one of the keys
type Render = RequireExactlyOne<{ light?: true; dark?: true }>
```

Nothing runs at runtime: the package compiles to an empty module. Always import with `import type`.

## API

| Type | Description |
|---|---|
| `Prettify<T>` | Flattens an intersection into a single object type (readable tooltips). |
| `Merge<T, U>` | `Omit<T, keyof U> & U` prettified — keys of `U` win. |
| `MergeAll<T>` | Merges a tuple of objects left to right (later elements win). |
| `MergeAllWith<T, U>` | Like `MergeAll`, with `U` as the highest-precedence layer. |
| `MergeAllWithDefault<T, U>` | Same shape as `MergeAllWith`; returns `U` for an empty tuple. |
| `Path<T>` | Union of every dot-separated path in a nested object. |
| `PathType<T, P>` | Value type at the dot path `P` of `T`. |
| `Brand<T, S>` | Nominal typing: `T` intersected with a unique symbol keyed by `S`. |
| `WithRequired<T, K>` | `T` with the keys `K` forced to required. |
| `OmitedByType<T, ValueType>` | Drops every key whose value matches `ValueType`. |
| `PickedByType<T, ValueType>` | Keeps only the keys whose value matches `ValueType`. |
| `ExclusiveUnion<T>` | Union where exactly one key of `T` is set and the rest are `never`. |
| `RequireAtLeastOne<T>` | Union requiring at least one key; the others stay optional. |
| `RequireExactlyOne<T>` | Like `RequireAtLeastOne`, but only one key may be set. |
| `DataOnly<T>` | Recursively removes functions; `Date`/`RegExp`/`Error` are kept as-is. |
| `ValueOf<T>` | Union of every value of a record. |

### Notes

- `Brand` relies on the exported `_: unique symbol`. It exists only in the type space — nothing is emitted at runtime.
- Avoid arrays inside `Path<T>`: array members (`push`, `length`, …) are object keys too, so the union gets noisy. Use `Path` on plain nested objects.

## License

MIT
