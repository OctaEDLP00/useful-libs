/** Options accepted by {@link retry}. */
interface RetryOptions {
  /** Total attempts including the first try. Minimum `1`. @default 3 */
  attempts?: number
  /** Base wait in ms before the first retry. @default 100 */
  delay?: number
  /** Multiplier applied to the wait after each failure. @default 2 */
  backoff?: number
  /**
   * When `true`, each wait is randomized uniformly within
   * `[0, computedWait]`. @default false
   */
  jitter?: boolean
  /** Called with `(error, attempt)` before every retry. */
  onRetry?: (error: unknown, attempt: number) => void
  /**
   * Return `false` to stop retrying and throw immediately.
   * Called with `(error, attempt)`.
   */
  shouldRetry?: (error: unknown, attempt: number) => boolean
}

export type { RetryOptions }
