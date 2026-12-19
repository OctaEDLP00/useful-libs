import type { MemoizeOptions } from './types.js'
import { Cache } from '@useful-libs/cache'

/**
 * Serializes a value into a stable, order-independent cache-key fragment.
 * @param value - Value to serialize.
 * @param seen - Objects on the current recursion path for circular detection.
 * @returns Stable string representation of the value.
 */
function stableSerialize(value: unknown, seen: Set<object> = new Set()): string {
  if (value === null) return 'null'

  switch (typeof value) {
    case 'string':
      return JSON.stringify(value)
    case 'number':
      if (Object.is(value, -0)) return 'number:-0'
      if (Number.isNaN(value)) return 'number:NaN'
      if (!Number.isFinite(value)) {
        return value > 0 ? 'number:Infinity' : 'number:-Infinity'
      }
      return `number:${value}`
    case 'boolean':
      return `boolean:${value}`
    case 'bigint':
      return `bigint:${value}n`
    case 'symbol':
      return `symbol:${value.description ?? ''}`
    case 'undefined':
      return 'undefined'
    case 'function':
      return `function:${value.name}`
  }

  if (seen.has(value)) return '[Circular]'
  seen.add(value)

  let result: string
  if (value instanceof Date) {
    result = Number.isNaN(value.getTime()) ? 'date:Invalid' : `date:${value.toISOString()}`
  } else if (value instanceof RegExp) {
    result = `regexp:${value.source}:${value.flags}`
  } else if (Array.isArray(value)) {
    result = `array:[${value.map(item => stableSerialize(item, seen)).join(',')}]`
  } else if (value instanceof Map) {
    result = `map:{${[...value.entries()]
      .sort(([a], [b]) => stableSerialize(a).localeCompare(stableSerialize(b)))
      .map(([k, v]) => `${stableSerialize(k, seen)}:${stableSerialize(v, seen)}`)
      .join(',')}}`
  } else if (value instanceof Set) {
    result = `set:[${[...value]
      .map(item => stableSerialize(item, seen))
      .sort()
      .join(',')}]`
  } else {
    const entries = Object.entries(value).sort(([a], [b]) =>
      a < b ? -1
      : a > b ? 1
      : 0,
    )
    result = `object:{${entries
      .map(([k, v]) => `${JSON.stringify(k)}:${stableSerialize(v, seen)}`)
      .join(',')}}`
  }

  seen.delete(value)
  return result
}

/**
 * Default cache-key resolver joining stable serializations with `'|'`.
 * @param args - Function arguments to key on.
 * @returns Cache key string.
 */
const defaultKey = (...args: Array<unknown>): string =>
  args.map(arg => stableSerialize(arg)).join('|')

/**
 * Memoize a function with optional TTL and max cache size.
 *
 * @param fn - The function to memoize.
 * @param options - Optional configuration (`ttl`, `max`, `key`).
 * @returns A new function with the same signature but memoized.
 *
 * @example
 * ```ts
 * const double = memoize((n) => n * 2) // n is contextually typed
 * await double(21) // => 42
 *
 * const fib = memoize(
 *   (n: number): number => n < 2 ? n : fib(n - 1) + fib(n - 2),
 *   { ttl: 5000, max: 100 },
 * )
 * ```
 */
export function memoize<Args extends Array<unknown>, R>(
  fn: (...args: Args) => R,
  options: MemoizeOptions<Args> = {},
): (...args: Args) => Promise<Awaited<R>> {
  const { ttl = 0, max = 0, key = defaultKey } = options

  type Value = Awaited<R>

  // Storage mechanics (TTL, max, eviction) live in @useful-libs/cache;
  // memoize only adds key resolution and the async wrapper.
  // `max: 0` (unlimited) maps to `Infinity`, matching the option docs.
  const cache = new Cache<string, Value>({ ttl, max: max > 0 ? max : Infinity })

  const memoized = async (...args: Args): Promise<Value> => {
    const cacheKey = key(...args)

    const existing = cache.get(cacheKey)
    if (existing !== undefined) return existing

    const result = (await fn(...args)) as Value

    cache.set(cacheKey, result)

    return result
  }

  return memoized
}
