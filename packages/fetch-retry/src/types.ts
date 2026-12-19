/** Options accepted by {@link fetchRetry}. */
interface FetchRetryOptions {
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
  /**
   * Decides whether a received response triggers a retry.
   * @default status `>= 500` or `429`
   */
  retryOn?: (response: Response) => boolean
  /** Called with `(error, response, attempt)` before every retry. */
  onRetry?: (error: unknown, response: Response | null, attempt: number) => void
}

export type { FetchRetryOptions }
