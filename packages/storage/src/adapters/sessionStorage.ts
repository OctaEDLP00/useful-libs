import type { StorageAdapter } from '../core/types.js'
import { getWebStorageBackend } from './webStorage.js'

/**
 * Per-tab browser adapter over `sessionStorage`.
 *
 * @throws {Error} When `sessionStorage` is unavailable (SSR).
 * @example
 * ```ts
 * const storage = createStorage({ adapter: sessionStorageAdapter() })
 * ```
 */
export function sessionStorageAdapter(): StorageAdapter {
  const backend = getWebStorageBackend('sessionStorage')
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
