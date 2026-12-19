import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { MediaAccessOptions, PermissionAdapter } from '../core/types.js'
import { isDomException, isPermissionDeniedError } from '../utils/dom.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** Media permission names handled by this module. */
type MediaPermissionName = 'camera' | 'microphone'

/** Default constraints requested when the caller provides none. */
function defaultConstraints(name: MediaPermissionName): MediaStreamConstraints {
  return name === 'camera' ? { video: true } : { audio: true }
}

/**
 * Creates a camera or microphone adapter.
 *
 * `request({ constraints })` calls `getUserMedia()` and resolves with the
 * stream. The caller owns the stream and must stop its tracks.
 *
 * @param name - `"camera"` requests video, `"microphone"` requests audio.
 */
function createMediaAdapter<TName extends MediaPermissionName>(
  name: TName,
): PermissionAdapter<TName, MediaAccessOptions, MediaStream> {
  return {
    name,
    requirements: ['secure-context'],
    isSupported: () => typeof getNavigator()?.mediaDevices?.getUserMedia === 'function',
    query: () => queryPermissionStatus(name),
    watch: listener => watchPermissionStatus(name, listener),
    async request(options = {}) {
      const mediaDevices = getNavigator()?.mediaDevices

      if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
        return unsupportedRequestResult('api-unavailable')
      }

      const constraints: MediaStreamConstraints = {
        ...defaultConstraints(name),
        ...options.constraints,
      }

      try {
        const stream = await mediaDevices.getUserMedia(constraints)
        return grantedRequestResult(stream)
      } catch (error) {
        if (isPermissionDeniedError(error)) return deferredRequestResult('denied')
        if (isDomException(error, 'NotsdownportedError')) {
          return unsupportedRequestResult('api-unavailable')
        }
        throw new PermissionRequestError(`getUserMedia() failed for "${name}"`, {
          permission: name,
          cause: error,
        })
      }
    },
  }
}

/** Creates the camera adapter (`video: true` by default). */
function createCameraAdapter(): PermissionAdapter<'camera', MediaAccessOptions, MediaStream> {
  return createMediaAdapter('camera')
}

/** Creates the microphone adapter (`audio: true` by default). */
function createMicrophoneAdapter(): PermissionAdapter<
  'microphone',
  MediaAccessOptions,
  MediaStream
> {
  return createMediaAdapter('microphone')
}

export { createCameraAdapter, createMicrophoneAdapter, createMediaAdapter }
export type { MediaPermissionName }
