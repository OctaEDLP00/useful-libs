import type { AnyFunction } from './types.js'

/**
 * Debounce a function so it executes only after `wait` ms of inactivity.
 *
 * @param fn - The function to debounce.
 * @param wait - Time to wait after the last call before executing (default: 100).
 * @returns A debounced version of `fn` with a `.cancel()` method.
 *
 * @example
 * ```ts
 * const onSearch = debounce(() => api.fetch(), 300)
 * input.addEventListener('input', onSearch)
 * ```
 */
export function debounce<F extends AnyFunction>(
  fn: F,
  wait = 100,
): ((...args: Parameters<F>) => void) & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  const debounced = (...args: Parameters<F>): void => {
    if (timeoutId !== null) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      timeoutId = null
      fn(...args)
    }, wait)
  }

  debounced.cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  return debounced
}
