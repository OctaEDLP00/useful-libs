import type { StorageAdapter } from '../core/types.js'

/**
 * Map-backed adapter. Each call returns an isolated store;
 * share one instance to share data.
 *
 * @example
 * ```ts
 * const adapter = memoryAdapter()
 * const a = createStorage({ adapter })
 * const b = createStorage({ adapter }) // sees a's data
 * ```
 */
export function memoryAdapter(): StorageAdapter {
  const store = new Map<string, string>()
  return {
    async get(key: string): Promise<string | null> {
      const value = store.get(key)
      return value === undefined ? null : value
    },
    async set(key: string, value: string): Promise<void> {
      store.set(key, value)
    },
    async remove(key: string): Promise<void> {
      store.delete(key)
    },
  }
}
