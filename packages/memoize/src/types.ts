/**
 * Function that gets memoized.
 */
export type AnyFunction = (...args: Array<unknown>) => unknown

/**
 * Options for {@link memoize}.
 */
export interface MemoizeOptions<Args extends Array<unknown> = Array<unknown>> {
  /** Time-to-live in ms; `0` means no expiry. */
  ttl?: number
  /** Maximum number of entries to cache; `0` means unlimited. */
  max?: number
  /**
   * Custom cache key resolver. Defaults to a stable, order-independent
   * serialization of the arguments (object keys are sorted, and primitives
   * like `undefined`, `NaN`, `Infinity` and bigints are handled).
   */
  key?: (...args: Args) => string
}
