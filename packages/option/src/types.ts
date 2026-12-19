/** Present variant of {@link Option}. */
interface Some<T> {
  readonly some: true
  readonly value: T
}

/** Absent variant of {@link Option}. */
interface None {
  readonly some: false
}

/**
 * A value that is either `Some` or `None` — an alternative to
 * `null`/`undefined` that forces explicit handling.
 *
 * Discriminate with the `some` flag or the `isSome`/`isNone` guards.
 */
type Option<T> = Some<T> | None

export type { Some, None, Option }
