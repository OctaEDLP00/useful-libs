import type { None, Option, Some } from './types.js'

/**
 * Wraps a value as `Some`.
 *
 * @param value - Present value.
 * @example
 * ```ts
 * some(42) // { some: true, value: 42 }
 * ```
 */
export function some<T>(value: T): Some<T> {
  return { some: true, value }
}

/**
 * Builds the absent `None` value.
 *
 * @example
 * ```ts
 * none() // { some: false }
 * ```
 */
export function none(): None {
  return { some: false }
}

/**
 * Narrows an {@link Option} to `Some`.
 *
 * @param option - Option to check.
 */
export function isSome<T>(option: Option<T>): option is Some<T> {
  return option.some === true
}

/**
 * Narrows an {@link Option} to `None`.
 *
 * @param option - Option to check.
 */
export function isNone<T>(option: Option<T>): option is None {
  return option.some === false
}

/**
 * Extracts the value of `Some`, throwing on `None`.
 *
 * @param option - Option to unwrap.
 * @throws {Error} When `None`.
 * @example
 * ```ts
 * unwrap(some(42)) // 42
 * unwrap(none()) // throws
 * ```
 */
export function unwrap<T>(option: Option<T>): T {
  if (option.some === false) throw new Error('Called unwrap on None')
  return option.value
}

/**
 * Extracts the value of `Some`, or a fallback for `None`.
 *
 * @param option - Option to unwrap.
 * @param fallback - Value used when `None`.
 * @example
 * ```ts
 * unwrapOr(none(), 0) // 0
 * ```
 */
export function unwrapOr<T>(option: Option<T>, fallback: T): T {
  return option.some === true ? option.value : fallback
}

/**
 * Transforms the value of `Some`, passing `None` through untouched.
 *
 * @param option - Option to transform.
 * @param fn - Mapping applied to the `Some` value.
 * @example
 * ```ts
 * map(some(2), (n) => n * 3) // some(6)
 * ```
 */
export function map<T, U>(option: Option<T>, fn: (value: T) => U): Option<U> {
  return option.some === true ? some(fn(option.value)) : option
}

/**
 * Chains a computation returning an `Option`, short-circuiting on `None`.
 *
 * @param option - Input option.
 * @param fn - Next step, run only when `Some`.
 * @example
 * ```ts
 * andThen(some(4), (n) => (n % 2 === 0 ? some(n / 2) : none())) // some(2)
 * ```
 */
export function andThen<T, U>(option: Option<T>, fn: (value: T) => Option<U>): Option<U> {
  return option.some === true ? fn(option.value) : option
}

/**
 * Converts a nullable value into an `Option`.
 *
 * @param value - Value that may be `null` or `undefined`.
 * @example
 * ```ts
 * fromNullable('hi') // some('hi')
 * fromNullable(null) // none()
 * ```
 */
export function fromNullable<T>(value: T | null | undefined): Option<NonNullable<T>> {
  return value === null || value === undefined ? none() : some(value as NonNullable<T>)
}
