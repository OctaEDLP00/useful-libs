/**
 * Threads a value through functions left to right.
 *
 * @param value - Initial value.
 * @param fns - Functions applied in order.
 * @returns The result of the last function.
 * @example
 * ```ts
 * pipe(2, (n) => n + 1, (n) => n * 3) // 9
 * ```
 */
export function pipe<A>(value: A): A
export function pipe<A, B>(value: A, fn1: (input: A) => B): B
export function pipe<A, B, C>(value: A, fn1: (input: A) => B, fn2: (input: B) => C): C
export function pipe<A, B, C, D>(
  value: A,
  fn1: (input: A) => B,
  fn2: (input: B) => C,
  fn3: (input: C) => D,
): D
export function pipe<A, B, C, D, E>(
  value: A,
  fn1: (input: A) => B,
  fn2: (input: B) => C,
  fn3: (input: C) => D,
  fn4: (input: D) => E,
): E
export function pipe(value: unknown, ...fns: Array<(input: unknown) => unknown>): unknown {
  return fns.reduce((acc, fn) => fn(acc), value)
}

/**
 * Composes functions right to left into a reusable function.
 *
 * @param fns - Functions listed outermost-first.
 * @returns A function applying them right to left.
 * @example
 * ```ts
 * const f = compose((n: number) => n * 3, (n) => n + 1)
 * f(2) // 9
 * ```
 */
export function compose<A, B>(fn1: (input: A) => B): (input: A) => B
export function compose<A, B, C>(fn2: (input: B) => C, fn1: (input: A) => B): (input: A) => C
export function compose<A, B, C, D>(
  fn3: (input: C) => D,
  fn2: (input: B) => C,
  fn1: (input: A) => B,
): (input: A) => D
export function compose<A, B, C, D, E>(
  fn4: (input: D) => E,
  fn3: (input: C) => D,
  fn2: (input: B) => C,
  fn1: (input: A) => B,
): (input: A) => E
export function compose(...fns: Array<(input: unknown) => unknown>): (input: unknown) => unknown {
  return (input: unknown) => fns.reduceRight((acc, fn) => fn(acc), input)
}

/**
 * Composes functions left to right into a reusable function.
 *
 * @param fns - Functions applied in order.
 * @returns A function applying them left to right.
 * @example
 * ```ts
 * const f = flow((n: number) => n + 1, (n) => n * 3)
 * f(2) // 9
 * ```
 */
export function flow<A, B>(fn1: (input: A) => B): (input: A) => B
export function flow<A, B, C>(fn1: (input: A) => B, fn2: (input: B) => C): (input: A) => C
export function flow<A, B, C, D>(
  fn1: (input: A) => B,
  fn2: (input: B) => C,
  fn3: (input: C) => D,
): (input: A) => D
export function flow<A, B, C, D, E>(
  fn1: (input: A) => B,
  fn2: (input: B) => C,
  fn3: (input: C) => D,
  fn4: (input: D) => E,
): (input: A) => E
export function flow(...fns: Array<(input: unknown) => unknown>): (input: unknown) => unknown {
  return (input: unknown) => fns.reduce((acc, fn) => fn(acc), input)
}
