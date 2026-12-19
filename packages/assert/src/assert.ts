/**
 * Error thrown by {@link assert} and {@link assertDefined} when the
 * condition fails.
 */
export class AssertionError extends Error {
  constructor(message = 'Assertion failed') {
    super(message)
    this.name = 'AssertionError'
  }
}

/**
 * Asserts a condition, narrowing its type on success.
 *
 * @param condition - Value that must be truthy.
 * @param message - Error message when falsy. @default 'Assertion failed'
 * @throws {AssertionError} When `condition` is falsy.
 * @example
 * ```ts
 * assert(user != null, 'user must exist')
 * ```
 */
export function assert(condition: unknown, message = 'Assertion failed'): asserts condition {
  if (!condition) throw new AssertionError(message)
}

/**
 * Asserts a value is neither `null` nor `undefined`, narrowing it out.
 *
 * @param value - Value that must be defined.
 * @param message - Error message when nullish. @default 'Expected a defined value'
 * @throws {AssertionError} When `value` is `null` or `undefined`.
 * @example
 * ```ts
 * const name = assertDefined(process.env.NAME)
 * ```
 */
export function assertDefined<T>(
  value: T,
  message = 'Expected a defined value',
): asserts value is NonNullable<T> {
  if (value === null || value === undefined) throw new AssertionError(message)
}
