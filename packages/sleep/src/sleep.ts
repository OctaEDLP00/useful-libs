import type { SleepOptions, SleepResult } from './types.js'

/**
 * Promise-based delay.
 *
 * Waits `ms` milliseconds, then runs `options.fn` (if provided) and resolves with its result.
 *
 * @param ms - Milliseconds to wait.
 * @param options - Optional `{ fn, timeout }` object; see {@link SleepOptions}.
 * @returns A promise resolving to the `fn` result, or `undefined` when no `fn` is given.
 *
 * @example
 * ```ts
 * await sleep(1000)
 * await sleep(20, { fn: () => 'done' })
 * ```
 */
export function sleep<T>(ms: number, options?: SleepOptions): Promise<SleepResult<T>> {
  return new Promise((resolve, reject) => {
    let done = false
    let timeoutTimer: ReturnType<typeof setTimeout> | undefined

    const cleanup = (): void => {
      if (timeoutTimer) clearTimeout(timeoutTimer)
    }

    const timer = setTimeout(() => {
      done = true
      cleanup()
      if (options?.fn) {
        try {
          const result = options.fn()
          Promise.resolve(result).then(r => resolve(r as SleepResult<T>))
        } catch (e) {
          reject(e)
        }
      } else {
        resolve(undefined as void as SleepResult<T>)
      }
    }, ms)

    if (options?.timeout) {
      timeoutTimer = setTimeout(() => {
        if (!done) {
          clearTimeout(timer)
          reject(new Error(`Sleep timed out after ${options.timeout}ms`))
        }
      }, options.timeout)
    }
  })
}
