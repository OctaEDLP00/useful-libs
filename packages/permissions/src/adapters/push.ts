import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { PermissionAdapter, PushSubscribeOptions } from '../core/types.js'
import { isDomException, isPermissionDeniedError } from '../utils/dom.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** Descriptor accepted by Chromium when querying push permission. */
const PUSH_DESCRIPTOR: Readonly<Record<string, unknown>> = { userVisibleOnly: true }

/** Returns `navigator.serviceWorker` when available. */
function getServiceWorkerContainer(): ServiceWorkerContainer | undefined {
  return getNavigator()?.serviceWorker
}

/**
 * Creates the Push API adapter.
 *
 * `request()` subscribes the service worker's `pushManager`, which is the
 * operation that triggers the browser prompt. Pass `registration` when the
 * service worker is not ready yet; otherwise `getRegistration()` is used.
 */
function createPushAdapter(): PermissionAdapter<'push', PushSubscribeOptions, PushSubscription> {
  return {
    name: 'push',
    requirements: ['secure-context'],
    isSupported: () =>
      getServiceWorkerContainer() !== undefined && typeof PushManager !== 'undefined',
    query: () => queryPermissionStatus('push', PUSH_DESCRIPTOR),
    watch: listener => watchPermissionStatus('push', listener, PUSH_DESCRIPTOR),
    async request(options = {}) {
      const container = getServiceWorkerContainer()

      if (!container) return unsupportedRequestResult('api-unavailable')

      let registration = options.registration

      if (!registration) {
        try {
          registration = (await container.getRegistration()) ?? undefined
        } catch (error) {
          throw new PermissionRequestError('Could not resolve a service worker registration', {
            permission: 'push',
            cause: error,
          })
        }
      }

      if (!registration) {
        throw new PermissionRequestError(
          'No service worker registration is available; pass options.registration',
          { permission: 'push' },
        )
      }

      const subscribeOptions: PushSubscriptionOptionsInit = {
        userVisibleOnly: options.userVisibleOnly ?? true,
      }
      if (options.applicationServerKey !== undefined) {
        subscribeOptions.applicationServerKey = options.applicationServerKey
      }

      try {
        return grantedRequestResult(await registration.pushManager.subscribe(subscribeOptions))
      } catch (error) {
        if (isPermissionDeniedError(error)) return deferredRequestResult('denied')
        if (isDomException(error, 'NotsdownportedError')) {
          return unsupportedRequestResult('api-unavailable')
        }
        throw new PermissionRequestError('Push subscription failed', {
          permission: 'push',
          cause: error,
        })
      }
    },
  }
}

export { createPushAdapter }
