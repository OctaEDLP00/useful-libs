# @useful-libs/memoize

Dependency-free memoization utility with optional TTL and max cache size.

## Install

```bash
npm install @useful-libs/memoize
pnpm add @useful-libs/memoize
```

## Usage

```ts
import { memoize } from '@useful-libs/memoize'

// Basic memoization (the wrapper is always async)
const double = memoize((n: number) => n * 2)
await double(21) // => 42
await double(21) // => 42 (cached, fn called only once)

// With TTL and max cache size
const fib = memoize(
  (n: number): number => n < 2 ? n : fib(n - 1) + fib(n - 2),
  { ttl: 5000, max: 100 },
)

// Custom cache key
const fn = memoize(
  (obj: { x: number }) => obj.x,
  { key: (o: any) => String(o.x) },
)
await fn({ x: 1 }) // called
await fn({ x: 1 }) // cached (key is "1")
```

## API

### `memoize<Args, R>(fn: (...args: Args) => R, options?: MemoizeOptions<Args>): (...args: Args) => Promise<Awaited<R>>`

Wraps `fn` so that subsequent calls with the same arguments return the cached result instead of re-executing. The returned function is always `async`.

### `MemoizeOptions<Args>`

| Property | Type                        | Default              | Description                                        |
|----------|-----------------------------|----------------------|----------------------------------------------------|
| `ttl`    | `number`                    | `0` (no expiry)      | Time-to-live in ms. Expired entries are lazily evicted. |
| `max`    | `number`                    | `0` (unlimited)      | Maximum number of cached entries. Oldest entries are evicted first. |
| `key`    | `(...args: Args) => string` | stable serialization | Custom function to derive the cache key from arguments. |

### `AnyFunction`

```ts
type AnyFunction = (...args: unknown[]) => unknown
```

Storage mechanics (TTL, max, eviction) are provided by [`@useful-libs/cache`](https://github.com/OctaEDLP00/useful-libs/blob/master/packages/cache/README.md).

## Notes

- The memoized function always returns a `Promise`, even if the original is synchronous.
- TTL is checked lazily — only the entry being accessed is validated; other stale entries are swept only when the cache exceeds `max` (one expired entry per insert, then oldest-first eviction).
- When `max` is exceeded, one expired entry is dropped first, then the oldest live entry (by insertion order) is evicted until the size fits.
- The default cache key is a stable, order-independent serialization of the arguments: object keys are sorted, and `undefined`, `NaN`, `±Infinity`, `-0`, bigints and other primitives are handled. Use the `key` option if you need custom key semantics.

## License

MIT
