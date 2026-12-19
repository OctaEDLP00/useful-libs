import type { RepeatHandle, RepeatOptions } from './types.js'

/**
 * Runs a task on the next tick and then repeatedly on an interval.
 *
 * The first run is scheduled (not synchronous) so the returned handle
 * is already available inside run 1. Each wait is `interval` after a
 * success, or `interval * backoff^(consecutiveFailures - 1)` after
 * failures (randomized within `[0, wait]` with `jitter`). The failure
 * streak resets on every success. Failures never stop the loop —
 * observe them with `onError` (which must not throw).
 *
 * @param fn - Task receiving the 1-based run number.
 * @param options - Interval, backoff, jitter, limits and hooks.
 * @example
 * ```ts
 * const handle = repeat(() => poll(), { interval: 5_000, maxRuns: 10 })
 * await handle.done
 * ```
 */
export function repeat(
  fn: (run: number) => void | Promise<void>,
  options: RepeatOptions = {},
): RepeatHandle {
  const { interval = 1000, backoff = 1, jitter = false, maxRuns = Infinity, onError } = options
  let runs = 0
  let failures = 0
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let resolveDone!: () => void
  const done = new Promise<void>(resolve => {
    resolveDone = resolve
  })

  const finish = (): void => {
    stopped = true
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    resolveDone()
  }

  const tick = async (): Promise<void> => {
    if (stopped || runs >= maxRuns) {
      finish()
      return
    }
    runs++
    try {
      await fn(runs)
      failures = 0
    } catch (error) {
      failures++
      onError?.(error, runs)
    }
    if (stopped || runs >= maxRuns) {
      finish()
      return
    }
    const exponent = failures > 0 ? failures - 1 : 0
    let ms = interval * backoff ** exponent
    if (jitter) ms *= Math.random()
    timer = setTimeout(() => {
      timer = undefined
      void tick()
    }, ms)
  }

  void schedule()

  function schedule(): void {
    timer = setTimeout(() => {
      timer = undefined
      void tick()
    }, 0)
  }

  return {
    stop: () => finish(),
    done,
    get runs(): number {
      return runs
    },
  }
}
