/**
 * @module @useful-libs/permissions
 *
 * Query, observe, and coordinate browser permissions and Web API capabilities.
 */

export { createPermissionManager, permissions } from './core/manager.js'
export { createRegistry } from './core/registry.js'
export {
  PermissionError,
  PermissionUnsupportedError,
  PermissionQueryError,
  PermissionRequestError,
  PermissionAdapterError,
} from './core/errors.js'
export {
  isPermissionState,
  toPermissionState,
  supportedQueryResult,
  unsupportedQueryResult,
  grantedRequestResult,
  deferredRequestResult,
  unsupportedRequestResult,
  isQuerySupported,
} from './core/results.js'

export {
  createPermissionsApiAdapter,
  getPermissionsApi,
  queryPermissionStatus,
  watchPermissionStatus,
} from './adapters/permissions-api.js'
export { createNotificationsAdapter } from './adapters/notifications.js'
export { createGeolocationAdapter } from './adapters/geolocation.js'
export {
  createCameraAdapter,
  createMicrophoneAdapter,
  createMediaAdapter,
} from './adapters/media.js'
export { createClipboardReadAdapter, createClipboardWriteAdapter } from './adapters/clipboard.js'
export { createMidiAdapter } from './adapters/midi.js'
export { createPushAdapter } from './adapters/push.js'
export { createPersistentStorageAdapter } from './adapters/storage.js'
export { createWakeLockAdapter } from './adapters/wake-lock.js'
export { createBuiltinAdapters, QUERY_ONLY_PERMISSION_NAMES } from './adapters/index.js'

export { detectCapability } from './capabilities/browser.js'
export { detectSecureContext, isBrowserSecureContext } from './capabilities/secure-context.js'
export {
  getNavigator,
  hasDocument,
  isSecureContext,
  hasBrowserGlobals,
} from './utils/environment.js'
export { isDomException, isPermissionDeniedError } from './utils/dom.js'

export type { CreatePermissionManagerOptions } from './core/manager.js'
export type { PermissionErrorOptions } from './core/errors.js'
export type {
  PermissionStatusLike,
  PermissionsApiLike,
  PermissionsApiAdapterConfig,
} from './adapters/permissions-api.js'
export type { NotificationConstructorLike } from './adapters/notifications.js'
export type { MediaPermissionName } from './adapters/media.js'
export type { MidiNavigator } from './adapters/midi.js'
export type * from './core/types.js'
