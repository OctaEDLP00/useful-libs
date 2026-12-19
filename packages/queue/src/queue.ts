import type { Queue, QueueOptions, QueueTask } from './types.js'

interface Job {
  task: QueueTask<unknown>
  resolve: (value: unknown) => void
  reject: (reason?: unknown) => void
}

/**
 * Creates a FIFO task queue with configurable concurrency.
 *
 * Tasks start synchronously on `add` while a slot is free; completions
 * (values, sync throws and rejections) settle the returned promise and
 * pull the next waiting task.
 *
 * @param options - Concurrency limit.
 * @example
 * ```ts
 * const q = createQueue({ concurrency: 2 })
 * const [a, b] = await Promise.all([q.add(fetchA), q.add(fetchB)])
 * await q.onIdle()
 * ```
 */
export function createQueue(options: QueueOptions = {}): Queue {
  const concurrency = Math.max(1, Math.floor(options.concurrency ?? 1))
  const waiting: Array<Job> = []
  let running = 0
  const idleResolvers = new Set<() => void>()

  const checkIdle = (): void => {
    if (waiting.length === 0 && running === 0) {
      for (const resolve of idleResolvers) resolve()
      idleResolvers.clear()
    }
  }

  const settle = (job: Job, outcome: { value: unknown } | { error: unknown }): void => {
    running--
    if ('value' in outcome) job.resolve(outcome.value)
    else job.reject(outcome.error)
    checkIdle()
    pump()
  }

  const pump = (): void => {
    while (running < concurrency) {
      const job = waiting.shift()
      if (!job) break
      running++
      let result: unknown
      try {
        result = job.task()
      } catch (error) {
        settle(job, { error })
        continue
      }
      Promise.resolve(result).then(
        value => settle(job, { value }),
        error => settle(job, { error }),
      )
    }
  }

  return {
    add<T>(task: QueueTask<T>): Promise<T> {
      return new Promise<T>((resolve, reject) => {
        waiting.push({
          task: task as QueueTask<unknown>,
          resolve: resolve as (value: unknown) => void,
          reject,
        })
        pump()
      })
    },
    get size(): number {
      return waiting.length
    },
    get running(): number {
      return running
    },
    clear(): void {
      for (const job of waiting.splice(0)) job.reject(new Error('Queue cleared'))
      checkIdle()
    },
    onIdle(): Promise<void> {
      if (waiting.length === 0 && running === 0) return Promise.resolve()
      return new Promise<void>(resolve => {
        idleResolvers.add(resolve)
      })
    },
  }
}
