import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { PermissionAdapter, PermissionRequestResult } from '../core/types.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** `GeolocationPositionError.PERMISSION_DENIED`. */
const GEOLOCATION_PERMISSION_DENIED = 1

/**
 * Creates the geolocation adapter.
 *
 * `request(options)` calls `getCurrentPosition()` synchronously, preserving any
 * user activation, and resolves with the position. A `PERMISSION_DENIED`
 * failure resolves with `{ state: 'denied' }`; other failures reject with
 * {@link PermissionRequestError}.
 */
function createGeolocationAdapter(): PermissionAdapter<
  'geolocation',
  PositionOptions,
  GeolocationPosition
> {
  return {
    name: 'geolocation',
    requirements: ['secure-context'],
    isSupported: () => getNavigator()?.geolocation !== undefined,
    query: () => queryPermissionStatus('geolocation'),
    watch: listener => watchPermissionStatus('geolocation', listener),
    request(options = {}) {
      return new Promise<PermissionRequestResult<GeolocationPosition>>((resolve, reject) => {
        const geolocation = getNavigator()?.geolocation

        if (!geolocation) {
          resolve(unsupportedRequestResult('api-unavailable'))
          return
        }

        geolocation.getCurrentPosition(
          position => resolve(grantedRequestResult(position)),
          error => {
            if (error.code === GEOLOCATION_PERMISSION_DENIED) {
              resolve(deferredRequestResult('denied'))
              return
            }
            reject(
              new PermissionRequestError('Geolocation request failed', {
                permission: 'geolocation',
                cause: error,
              }),
            )
          },
          options,
        )
      })
    },
  }
}

export { createGeolocationAdapter }
