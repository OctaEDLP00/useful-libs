/** Success variant of {@link Result}. */
interface Ok<T> {
  readonly ok: true
  readonly value: T
}

/** Failure variant of {@link Result}. */
interface Err<E> {
  readonly ok: false
  readonly error: E
}

/**
 * A value that is either `Ok` or `Err` — an alternative to throwing.
 *
 * Discriminate with the `ok` flag or the `isOk`/`isErr` guards.
 */
type Result<T, E = Error> = Ok<T> | Err<E>

export type { Ok, Err, Result }
