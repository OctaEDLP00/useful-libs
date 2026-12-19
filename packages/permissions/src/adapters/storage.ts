import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { PermissionAdapter } from '../core/types.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** Returns `navigator.storage` when available. */
function getStorageManager(): StorageManager | undefined {
  return getNavigator()?.storage
}

/**
 * Creates the persistent storage adapter.
 *
 * `request()` calls `navigator.storage.persist()`. The browser decides without
 * a prompt, so a `false` return resolves as `{ state: 'denied' }`.
 */
function createPersistentStorageAdapter(): PermissionAdapter<'persistent-storage', void, boolean> {
  return {
    name: 'persistent-storage',
    requirements: ['secure-context'],
    isSupported: () => typeof getStorageManager()?.persist === 'function',
    query: () => queryPermissionStatus('persistent-storage'),
    watch: listener => watchPermissionStatus('persistent-storage', listener),
    async request() {
      const storage = getStorageManager()

      if (!storage || typeof storage.persist !== 'function') {
        return unsupportedRequestResult('api-unavailable')
      }

      try {
        const persisted = await storage.persist()
        return persisted ? grantedRequestResult(true) : deferredRequestResult('denied')
      } catch (error) {
        throw new PermissionRequestError('navigator.storage.persist() failed', {
          permission: 'persistent-storage',
          cause: error,
        })
      }
    },
  }
}

export { createPersistentStorageAdapter }
