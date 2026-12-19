import type { PermissionAdapter, QueryOnlyPermissionName } from '../core/types.js'
import { createCameraAdapter, createMicrophoneAdapter } from './media.js'
import { createClipboardReadAdapter, createClipboardWriteAdapter } from './clipboard.js'
import { createGeolocationAdapter } from './geolocation.js'
import { createMidiAdapter } from './midi.js'
import { createNotificationsAdapter } from './notifications.js'
import { createPermissionsApiAdapter } from './permissions-api.js'
import { createPushAdapter } from './push.js'
import { createPersistentStorageAdapter } from './storage.js'
import { createWakeLockAdapter } from './wake-lock.js'

/** Built-in descriptors without a request operation in this package. */
const QUERY_ONLY_PERMISSION_NAMES: readonly QueryOnlyPermissionName[] = [
  'local-fonts',
  'bluetooth',
  'accelerometer',
  'gyroscope',
  'magnetometer',
  'ambient-light-sensor',
  'window-management',
  'storage-access',
  'background-sync',
]

/**
 * Creates one adapter per built-in permission.
 *
 * The array is built on every call and never touches browser globals, so it is
 * safe to use during SSR.
 *
 * @example
 * ```ts
 * const manager = createPermissionManager({ adapters: createBuiltinAdapters() })
 * ```
 */
function createBuiltinAdapters(): Array<PermissionAdapter> {
  return [
    createGeolocationAdapter(),
    createCameraAdapter(),
    createMicrophoneAdapter(),
    createNotificationsAdapter(),
    createClipboardReadAdapter(),
    createClipboardWriteAdapter(),
    createMidiAdapter(),
    createPushAdapter(),
    createPersistentStorageAdapter(),
    createWakeLockAdapter(),
    ...QUERY_ONLY_PERMISSION_NAMES.map(name =>
      createPermissionsApiAdapter({ name, requirements: ['secure-context'] }),
    ),
  ]
}

export {
  createBuiltinAdapters,
  QUERY_ONLY_PERMISSION_NAMES,
  createCameraAdapter,
  createMicrophoneAdapter,
  createClipboardReadAdapter,
  createClipboardWriteAdapter,
  createGeolocationAdapter,
  createMidiAdapter,
  createNotificationsAdapter,
  createPermissionsApiAdapter,
  createPushAdapter,
  createPersistentStorageAdapter,
  createWakeLockAdapter,
}
