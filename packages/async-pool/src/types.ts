/** Concurrency-limited task runner created by {@link pLimit}. */
interface Limited {
  /**
   * Enqueues a task, starting it when a slot frees up.
   *
   * @param task - Sync or async work.
   * @returns Settles with the task outcome.
   */
  <T>(task: () => T | Promise<T>): Promise<T>
  /** Tasks currently executing. */
  readonly activeCount: number
  /** Tasks waiting for a slot. */
  readonly pendingCount: number
}

export type { Limited }
