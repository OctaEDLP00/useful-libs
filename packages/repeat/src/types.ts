/** Options accepted by {@link repeat}. */
interface RepeatOptions {
  /** Base wait in ms between runs. @default 1000 */
  interval?: number
  /** Multiplier applied to the wait per consecutive failure. @default 1 */
  backoff?: number
  /**
   * When `true`, each wait is randomized uniformly within
   * `[0, computedWait]`. @default false
   */
  jitter?: boolean
  /** Stop after this many runs (`Infinity` = forever). @default Infinity */
  maxRuns?: number
  /**
   * Called with `(error, run)` on failure; the loop continues.
   * Must not throw.
   */
  onError?: (error: unknown, run: number) => void
}

/** Handle returned by {@link repeat}. */
interface RepeatHandle {
  /** Stops scheduling (the in-flight run, if any, still settles). */
  stop(): void
  /** Resolves once the loop exits (limit reached or stopped). */
  readonly done: Promise<void>
  /** Runs started so far. */
  readonly runs: number
}

export type { RepeatOptions, RepeatHandle }
