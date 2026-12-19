import type { Deferred } from './types.js'

/**
 * Error thrown by {@link timeout} when the deadline passes first.
 */
export class TimeoutError extends Error {
  constructor(message = 'Timed out') {
    super(message)
    this.name = 'TimeoutError'
  }
}

/**
 * Creates a promise with externally accessible settle functions.
 *
 * @returns `{ promise, resolve, reject }`.
 * @example
 * ```ts
 * const d = deferred<string>()
 * d.resolve('hi')
 * await d.promise // 'hi'
 * ```
 */
export function deferred<T>(): Deferred<T> {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/**
 * Races a promise against a deadline, clearing the timer either way.
 *
 * @param promise - Promise to await.
 * @param ms - Deadline in milliseconds.
 * @param message - Rejection message on timeout. Defaults to `` `Timed out after ${ms}ms` ``.
 * @returns The promise value, or throws {@link TimeoutError}.
 * @example
 * ```ts
 * await timeout(fetch('/api'), 5000)
 * ```
 */
export function timeout<T>(promise: Promise<T>, ms: number, message?: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(message ?? `Timed out after ${ms}ms`)), ms)
  })
  return Promise.race([promise, deadline]).finally(() => {
    if (timer !== undefined) clearTimeout(timer)
  })
}

/**
 * Narrows unknown values to promises (including thenables).
 *
 * @param value - Value to check.
 * @example
 * ```ts
 * isPromise(fetch('/api')) // true
 * ```
 */
export function isPromise(value: unknown): value is Promise<unknown> {
  return (
    value instanceof Promise ||
    (typeof value === 'object' &&
      value !== null &&
      typeof (value as { then?: unknown }).then === 'function')
  )
}
