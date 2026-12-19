interface Waiter {
  resolve: (releaser: () => void) => void
  reject: (error: unknown) => void
  timer: ReturnType<typeof setTimeout> | undefined
}

/**
 * Tiny async semaphore with configurable capacity.
 *
 * Permits transfer directly from releaser to the next waiter;
 * releasers are idempotent (double release is a no-op).
 *
 * @example
 * ```ts
 * const sem = new Semaphore(2)
 * const release = await sem.acquire()
 * try {
 *   // at most 2 holders here
 * } finally {
 *   release()
 * }
 * ```
 */
export class Semaphore {
  /** Max simultaneous holders. */
  readonly capacity: number
  private used = 0
  private readonly waiters: Array<Waiter> = []

  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new TypeError(`Expected capacity to be a positive integer, got ${capacity}`)
    }
    this.capacity = capacity
  }

  /** Free slots (`capacity` minus held). */
  get available(): number {
    return this.capacity - this.used
  }

  /**
   * Acquires a slot, waiting in FIFO order when full.
   *
   * @param timeoutMs - Max wait in ms; rejects past the deadline
   * (the timed-out waiter leaves the queue, held slots are kept).
   * @returns A releaser function (idempotent).
   * @throws {Error} `Semaphore acquire timed out after ${timeoutMs}ms`.
   */
  acquire(timeoutMs?: number): Promise<() => void> {
    if (this.used < this.capacity) {
      this.used++
      return Promise.resolve(this.releaser())
    }
    return new Promise<() => void>((resolve, reject) => {
      const waiter: Waiter = { resolve, reject, timer: undefined }
      if (timeoutMs !== undefined) {
        waiter.timer = setTimeout(() => {
          const index = this.waiters.indexOf(waiter)
          if (index >= 0) this.waiters.splice(index, 1)
          reject(new Error(`Semaphore acquire timed out after ${timeoutMs}ms`))
        }, timeoutMs)
      }
      this.waiters.push(waiter)
    })
  }

  /**
   * Runs a function with a slot held, always releasing afterwards.
   *
   * @param fn - Critical section (sync or async).
   * @returns The function result; rethrows its errors.
   * @example
   * ```ts
   * await sem.runExclusive(() => writeFile(path, data))
   * ```
   */
  async runExclusive<T>(fn: () => T | Promise<T>): Promise<T> {
    const release = await this.acquire()
    try {
      return await fn()
    } finally {
      release()
    }
  }

  private releaser(): () => void {
    let released = false
    return () => {
      if (released) return
      released = true
      this.release()
    }
  }

  private release(): void {
    const next = this.waiters.shift()
    if (next) {
      if (next.timer !== undefined) clearTimeout(next.timer)
      next.resolve(this.releaser())
    } else {
      this.used--
    }
  }
}
