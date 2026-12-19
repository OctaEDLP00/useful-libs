import type { AnyFunction } from './types.js'

/**
 * Throttle a function so it executes at most once per `wait` ms.
 *
 * @param fn - The function to throttle.
 * @param wait - Minimum time between executions in milliseconds (default: 100).
 * @returns A throttled version of `fn` with a `.cancel()` method that resets the throttle window.
 *
 * @example
 * ```ts
 * const onScroll = throttle(() => console.log('scroll'), 100)
 * window.addEventListener('scroll', onScroll)
 * ```
 */
export function throttle<F extends AnyFunction>(
  fn: F,
  wait = 100,
): (...args: Parameters<F>) => void {
  let lastTime = 0

  const throttled = (...args: Parameters<F>): void => {
    const now = Date.now()
    if (now - lastTime >= wait) {
      lastTime = now
      fn(...args)
    }
  }

  throttled.cancel = () => {
    lastTime = 0
  }

  return throttled
}
