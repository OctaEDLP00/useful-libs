import type { Limited } from './types.js'

/**
 * Limits how many async tasks run at once (p-limit style).
 *
 * @param concurrency - Max parallel tasks (positive integer).
 * @returns A `limited(task)` runner plus `activeCount`/`pendingCount`.
 * @throws {TypeError} When `concurrency` is not a positive integer.
 * @example
 * ```ts
 * const limit = pLimit(2)
 * const [a, b] = await Promise.all([limit(fetchA), limit(fetchB)])
 * ```
 */
export function pLimit(concurrency: number): Limited {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new TypeError(`Expected concurrency to be a positive integer, got ${concurrency}`)
  }
  const waiting: Array<() => void> = []
  let active = 0

  const next = (): void => {
    if (active >= concurrency) return
    const run = waiting.shift()
    if (!run) return
    active++
    run()
  }

  const limited = (<T>(task: () => T | Promise<T>): Promise<T> => {
    return new Promise<T>((resolve, reject) => {
      waiting.push(() => {
        Promise.resolve()
          .then(task)
          .then(
            value => {
              active--
              resolve(value)
              next()
            },
            error => {
              active--
              reject(error)
              next()
            },
          )
      })
      next()
    })
  }) as Limited

  Object.defineProperties(limited, {
    activeCount: { get: () => active },
    pendingCount: { get: () => waiting.length },
  })

  return limited
}
