/** A unit of work accepted by {@link Queue.add}. */
type QueueTask<T = unknown> = () => T | Promise<T>

/** Options accepted by {@link createQueue}. */
interface QueueOptions {
  /** Max tasks running at once (minimum `1`). @default 1 */
  concurrency?: number
}

/** FIFO task queue created by {@link createQueue}. */
interface Queue {
  /**
   * Enqueues a task, starting it when a slot frees up.
   *
   * @param task - Sync or async work.
   * @returns Settles with the task outcome.
   */
  add<T>(task: QueueTask<T>): Promise<T>
  /** Tasks waiting for a slot. */
  readonly size: number
  /** Tasks currently executing. */
  readonly running: number
  /**
   * Drops waiting tasks, rejecting them with `Error('Queue cleared')`.
   * Running tasks are unaffected.
   */
  clear(): void
  /**
   * Resolves once no tasks are waiting or running
   * (immediately when already idle).
   */
  onIdle(): Promise<void>
}

export type { QueueTask, QueueOptions, Queue }
