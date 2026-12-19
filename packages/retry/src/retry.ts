import type { RetryOptions } from './types.js'

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Retries an async (or sync) function with exponential backoff.
 *
 * The wait before retry `r` (1-based) is `delay * backoff^(r - 1)`,
 * randomized within `[0, wait]` when `jitter` is enabled.
 *
 * @param fn - Function to run, receiving the 1-based attempt number.
 * @param options - Attempts, delay, backoff, jitter and hooks.
 * @returns The first successful result.
 * @throws The last error when attempts run out or `shouldRetry` refuses.
 * @example
 * ```ts
 * await retry(() => fetch('/api'), { attempts: 3, delay: 100 })
 * ```
 */
export async function retry<T>(
  fn: (attempt: number) => T | Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const { attempts = 3, delay = 100, backoff = 2, jitter = false, onRetry, shouldRetry } = options
  const total = Math.max(1, Math.floor(attempts))

  let attempt = 1
  for (; ; attempt++) {
    try {
      return await fn(attempt)
    } catch (error) {
      if (attempt >= total || shouldRetry?.(error, attempt) === false) throw error
      onRetry?.(error, attempt)
      let ms = delay * backoff ** (attempt - 1)
      if (jitter) ms *= Math.random()
      await wait(ms)
    }
  }
}
