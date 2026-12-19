import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { PermissionAdapter } from '../core/types.js'
import { isDomException, isPermissionDeniedError } from '../utils/dom.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** Returns `navigator.wakeLock` when available. */
function getWakeLock(): WakeLock | undefined {
  return getNavigator()?.wakeLock
}

/**
 * Creates the Screen Wake Lock adapter.
 *
 * `request()` acquires a screen wake lock and resolves with the sentinel. The
 * caller owns the lock and must call `release()` when done.
 */
function createWakeLockAdapter(): PermissionAdapter<'screen-wake-lock', void, WakeLockSentinel> {
  return {
    name: 'screen-wake-lock',
    requirements: ['secure-context'],
    isSupported: () => typeof getWakeLock()?.request === 'function',
    query: () => queryPermissionStatus('screen-wake-lock'),
    watch: listener => watchPermissionStatus('screen-wake-lock', listener),
    async request() {
      const wakeLock = getWakeLock()

      if (!wakeLock || typeof wakeLock.request !== 'function') {
        return unsupportedRequestResult('api-unavailable')
      }

      try {
        return grantedRequestResult(await wakeLock.request('screen'))
      } catch (error) {
        if (isPermissionDeniedError(error)) return deferredRequestResult('denied')
        if (isDomException(error, 'NotsdownportedError')) {
          return unsupportedRequestResult('api-unavailable')
        }
        throw new PermissionRequestError('Screen wake lock request failed', {
          permission: 'screen-wake-lock',
          cause: error,
        })
      }
    },
  }
}

export { createWakeLockAdapter }
