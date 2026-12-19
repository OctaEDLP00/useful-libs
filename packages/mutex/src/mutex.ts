interface Waiter {
  resolve: (releaser: () => void) => void
  reject: (error: unknown) => void
  timer: ReturnType<typeof setTimeout> | undefined
}

/**
 * Tiny async mutex with FIFO fairness.
 *
 * Ownership transfers directly from releaser to the next waiter;
 * releasers are idempotent (double release is a no-op).
 *
 * @example
 * ```ts
 * const mutex = new Mutex()
 * const release = await mutex.acquire()
 * try {
 *   // critical section
 * } finally {
 *   release()
 * }
 * ```
 */
export class Mutex {
  private locked = false
  private readonly waiters: Array<Waiter> = []

  /** Whether the lock is currently held. */
  get isLocked(): boolean {
    return this.locked
  }

  /**
   * Acquires the lock, waiting in FIFO order when held.
   *
   * @param timeoutMs - Max wait in ms; rejects past the deadline
   * (the timed-out waiter leaves the queue, the owner keeps the lock).
   * @returns A releaser function (idempotent).
   * @throws {Error} `Mutex acquire timed out after ${timeoutMs}ms`.
   */
  acquire(timeoutMs?: number): Promise<() => void> {
    if (!this.locked) {
      this.locked = true
      return Promise.resolve(this.releaser())
    }
    return new Promise<() => void>((resolve, reject) => {
      const waiter: Waiter = { resolve, reject, timer: undefined }
      if (timeoutMs !== undefined) {
        waiter.timer = setTimeout(() => {
          const index = this.waiters.indexOf(waiter)
          if (index >= 0) this.waiters.splice(index, 1)
          reject(new Error(`Mutex acquire timed out after ${timeoutMs}ms`))
        }, timeoutMs)
      }
      this.waiters.push(waiter)
    })
  }

  /**
   * Runs a function with the lock held, always releasing afterwards.
   *
   * @param fn - Critical section (sync or async).
   * @returns The function result; rethrows its errors.
   * @example
   * ```ts
   * await mutex.runExclusive(() => writeFile(path, data))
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
      this.locked = false
    }
  }
}
