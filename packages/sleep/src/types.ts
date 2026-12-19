/**
 * Options for {@link sleep}.
 */
export interface SleepOptions {
  /** Callback run after the delay; its awaited result becomes the resolved value. */
  fn?: () => unknown
  /** Timeout in milliseconds; rejects with a timeout error when exceeded. */
  timeout?: number
}

/**
 * A promise that resolves to the result of `fn` (if provided) or `undefined`.
 * @typeParam T - The return type of the optional callback.
 */
export type SleepResult<T> =
  T extends (...args: Array<never>) => infer R ? R | Promise<R> : undefined
