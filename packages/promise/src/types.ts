/** Externally settled promise returned by {@link deferred}. */
interface Deferred<T> {
  /** The promise to await. */
  promise: Promise<T>
  /** Resolves {@link Deferred.promise}. */
  resolve: (value: T | PromiseLike<T>) => void
  /** Rejects {@link Deferred.promise}. */
  reject: (reason?: unknown) => void
}

export type { Deferred }
