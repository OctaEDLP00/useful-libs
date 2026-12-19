import type { StorageAdapter } from '../core/types.js'
import { getWebStorageBackend } from './webStorage.js'

/**
 * Persistent browser adapter over `localStorage`.
 *
 * @throws {Error} When `localStorage` is unavailable (SSR, Node
 * without `--localstorage-file`, blocked storage).
 * @example
 * ```ts
 * const storage = createStorage({ adapter: localStorageAdapter() })
 * ```
 */
export function localStorageAdapter(): StorageAdapter {
  const backend = getWebStorageBackend('localStorage')
  return {
    async get(key: string): Promise<string | null> {
      return backend.getItem(key)
    },
    async set(key: string, value: string): Promise<void> {
      backend.setItem(key, value)
    },
    async remove(key: string): Promise<void> {
      backend.removeItem(key)
    },
  }
}
