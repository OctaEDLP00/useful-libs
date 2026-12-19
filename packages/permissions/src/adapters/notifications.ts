import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  supportedQueryResult,
  unsupportedQueryResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type {
  NotificationPermissionState,
  PermissionAdapter,
  PermissionQueryResult,
} from '../core/types.js'
import { watchPermissionStatus } from './permissions-api.js'

/** Structural shape of the `Notification` constructor used by the adapter. */
interface NotificationConstructorLike {
  readonly permission: string
  requestPermission(callback?: (permission: string) => void): Promise<unknown> | void
}

/** Returns `Notification` when it exists, without touching globals at import time. */
function getNotificationConstructor(): NotificationConstructorLike | undefined {
  const notification = (globalThis as { readonly Notification?: NotificationConstructorLike })
    .Notification
  return typeof notification === 'undefined' ? undefined : notification
}

/** Maps `Notification.permission` to a normalized value. */
function toNotificationPermission(value: string): NotificationPermissionState {
  return value === 'granted' || value === 'denied' ? value : 'default'
}

/** Promisifies `Notification.requestPermission()`, supporting legacy callbacks. */
function requestNotificationPermission(notification: NotificationConstructorLike): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const result = notification.requestPermission(permission => resolve(permission))

      if (result && typeof (result as Promise<unknown>).then === 'function') {
        ;(result as Promise<string>).then(resolve, reject)
      }
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * Creates the notifications adapter.
 *
 * `query()` reads `Notification.permission`; `request()` calls
 * `Notification.requestPermission()`; `watch()` relies on the Permissions API
 * descriptor and throws {@link PermissionUnsupportedError} without it.
 */
function createNotificationsAdapter(): PermissionAdapter<
  'notifications',
  void,
  NotificationPermissionState
> {
  return {
    name: 'notifications',
    isSupported: () => getNotificationConstructor() !== undefined,
    async query(): Promise<PermissionQueryResult> {
      const notification = getNotificationConstructor()
      if (!notification) return unsupportedQueryResult('api-unavailable')

      const permission = toNotificationPermission(notification.permission)
      return supportedQueryResult(permission === 'default' ? 'prompt' : permission)
    },
    watch: listener => watchPermissionStatus('notifications', listener),
    async request() {
      const notification = getNotificationConstructor()
      if (!notification) {
        return unsupportedRequestResult('api-unavailable')
      }

      let permission: string
      try {
        permission = await requestNotificationPermission(notification)
      } catch (error) {
        throw new PermissionRequestError('Notification.requestPermission() failed', {
          permission: 'notifications',
          cause: error,
        })
      }

      const state = toNotificationPermission(permission)
      if (state === 'granted') return grantedRequestResult(state)
      return deferredRequestResult(state === 'denied' ? 'denied' : 'prompt')
    },
  }
}

export { createNotificationsAdapter, getNotificationConstructor }
export type { NotificationConstructorLike }
