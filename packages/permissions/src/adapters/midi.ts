import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { MidiAccessOptions, PermissionAdapter } from '../core/types.js'
import { isDomException, isPermissionDeniedError } from '../utils/dom.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** Narrow view of `Navigator` for environments without Web MIDI typings. */
interface MidiNavigator {
  requestMIDIAccess?(options?: { readonly sysex?: boolean }): Promise<MIDIAccess>
}

/** Returns `navigator` cast to the MIDI shape. */
function getMidiNavigator(): MidiNavigator | undefined {
  return getNavigator() as MidiNavigator | undefined
}

/**
 * Creates the Web MIDI adapter.
 *
 * `request({ sysex })` calls `requestMIDIAccess()`; requesting system-exclusive
 * access is what triggers a user prompt in supporting browsers.
 */
function createMidiAdapter(): PermissionAdapter<'midi', MidiAccessOptions, MIDIAccess> {
  return {
    name: 'midi',
    requirements: ['secure-context'],
    isSupported: () => typeof getMidiNavigator()?.requestMIDIAccess === 'function',
    query: () => queryPermissionStatus('midi'),
    watch: listener => watchPermissionStatus('midi', listener),
    async request(options = {}) {
      const navigator = getMidiNavigator()

      if (!navigator || typeof navigator.requestMIDIAccess !== 'function') {
        return unsupportedRequestResult('api-unavailable')
      }

      try {
        const access = await navigator.requestMIDIAccess({ sysex: options.sysex === true })
        return grantedRequestResult(access)
      } catch (error) {
        if (isPermissionDeniedError(error)) return deferredRequestResult('denied')
        if (isDomException(error, 'NotsdownportedError')) {
          return unsupportedRequestResult('api-unavailable')
        }
        throw new PermissionRequestError('MIDI access request failed', {
          permission: 'midi',
          cause: error,
        })
      }
    },
  }
}

export { createMidiAdapter }
export type { MidiNavigator }
