import type { Err, Ok, Result } from './types.js'

/**
 * Wraps a value as `Ok`.
 *
 * @param value - Success value.
 * @example
 * ```ts
 * ok(42) // { ok: true, value: 42 }
 * ```
 */
export function ok<T>(value: T): Ok<T> {
  return { ok: true, value }
}

/**
 * Wraps a failure as `Err`.
 *
 * @param error - Failure value (any type, not necessarily `Error`).
 * @example
 * ```ts
 * err('boom') // { ok: false, error: 'boom' }
 * ```
 */
export function err<E>(error: E): Err<E> {
  return { ok: false, error }
}

/**
 * Narrows a {@link Result} to `Ok`.
 *
 * @param result - Result to check.
 */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.ok === true
}

/**
 * Narrows a {@link Result} to `Err`.
 *
 * @param result - Result to check.
 */
export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return result.ok === false
}

/**
 * Extracts the value of `Ok`, throwing the stored error of `Err`.
 *
 * @param result - Result to unwrap.
 * @throws The stored error when `Err`.
 * @example
 * ```ts
 * unwrap(ok(42)) // 42
 * unwrap(err('boom')) // throws 'boom'
 * ```
 */
export function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok === false) throw result.error
  return result.value
}

/**
 * Extracts the value of `Ok`, or a fallback for `Err`.
 *
 * @param result - Result to unwrap.
 * @param fallback - Value used when `Err`.
 * @example
 * ```ts
 * unwrapOr(err('boom'), 0) // 0
 * ```
 */
export function unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {
  return result.ok === true ? result.value : fallback
}

/**
 * Transforms the value of `Ok`, passing `Err` through untouched.
 *
 * @param result - Result to transform.
 * @param fn - Mapping applied to the `Ok` value.
 * @example
 * ```ts
 * map(ok(2), (n) => n * 3) // ok(6)
 * ```
 */
export function map<T, E, U>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return result.ok === true ? ok(fn(result.value)) : result
}

/**
 * Transforms the error of `Err`, passing `Ok` through untouched.
 *
 * @param result - Result to transform.
 * @param fn - Mapping applied to the `Err` error.
 * @example
 * ```ts
 * mapErr(err('boom'), (e) => `wrapped: ${e}`) // err('wrapped: boom')
 * ```
 */
export function mapErr<T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> {
  return result.ok === false ? err(fn(result.error)) : result
}

/**
 * Chains a computation returning a `Result`, short-circuiting on `Err`.
 *
 * @param result - Input result.
 * @param fn - Next step, run only when `Ok`.
 * @example
 * ```ts
 * andThen(ok(4), (n) => (n % 2 === 0 ? ok(n / 2) : err('odd'))) // ok(2)
 * ```
 */
export function andThen<T, E, U, F>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, F>,
): Result<U, E | F> {
  return result.ok === true ? fn(result.value) : result
}

/**
 * Runs a throwing function, capturing the outcome as a `Result`.
 *
 * @param fn - Function that may throw.
 * @param args - Arguments forwarded to `fn`.
 * @example
 * ```ts
 * fromThrowable(() => JSON.parse('nope')) // err(SyntaxError)
 * ```
 */
export function fromThrowable<T, A extends Array<unknown>>(
  fn: (...args: A) => T,
  ...args: A
): Result<T, unknown> {
  try {
    return ok(fn(...args))
  } catch (error) {
    return err(error)
  }
}
