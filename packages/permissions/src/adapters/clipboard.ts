import { PermissionRequestError } from '../core/errors.js'
import {
  deferredRequestResult,
  grantedRequestResult,
  unsupportedRequestResult,
} from '../core/results.js'
import type { ClipboardWriteOptions, PermissionAdapter } from '../core/types.js'
import { isPermissionDeniedError } from '../utils/dom.js'
import { getNavigator } from '../utils/environment.js'
import { queryPermissionStatus, watchPermissionStatus } from './permissions-api.js'

/** Returns `navigator.clipboard` when available. */
function getClipboard(): Clipboard | undefined {
  return getNavigator()?.clipboard
}

/**
 * Creates the clipboard read adapter.
 *
 * `request()` performs the actual `navigator.clipboard.read()` call, which may
 * require transient user activation, and resolves with the clipboard items.
 */
function createClipboardReadAdapter(): PermissionAdapter<'clipboard-read', void, ClipboardItems> {
  return {
    name: 'clipboard-read',
    requirements: ['secure-context'],
    isSupported: () => typeof getClipboard()?.read === 'function',
    query: () => queryPermissionStatus('clipboard-read'),
    watch: listener => watchPermissionStatus('clipboard-read', listener),
    async request() {
      const clipboard = getClipboard()

      if (!clipboard || typeof clipboard.read !== 'function') {
        return unsupportedRequestResult('api-unavailable')
      }

      try {
        return grantedRequestResult(await clipboard.read())
      } catch (error) {
        if (isPermissionDeniedError(error)) return deferredRequestResult('denied')
        throw new PermissionRequestError('navigator.clipboard.read() failed', {
          permission: 'clipboard-read',
          cause: error,
        })
      }
    },
  }
}

/**
 * Creates the clipboard write adapter.
 *
 * `request({ text })` calls `navigator.clipboard.writeText()` and discards the
 * written text. Pass the payload explicitly: this package never invents one.
 */
function createClipboardWriteAdapter(): PermissionAdapter<
  'clipboard-write',
  ClipboardWriteOptions,
  void
> {
  return {
    name: 'clipboard-write',
    requirements: ['secure-context'],
    isSupported: () => typeof getClipboard()?.writeText === 'function',
    query: () => queryPermissionStatus('clipboard-write'),
    watch: listener => watchPermissionStatus('clipboard-write', listener),
    async request(options) {
      const clipboard = getClipboard()

      if (!clipboard || typeof clipboard.writeText !== 'function') {
        return unsupportedRequestResult('api-unavailable')
      }

      if (!options || typeof options.text !== 'string') {
        throw new PermissionRequestError(
          'Clipboard write requests require an explicit { text } payload',
          { permission: 'clipboard-write' },
        )
      }

      try {
        await clipboard.writeText(options.text)
        return grantedRequestResult(undefined)
      } catch (error) {
        if (isPermissionDeniedError(error)) return deferredRequestResult('denied')
        throw new PermissionRequestError('navigator.clipboard.writeText() failed', {
          permission: 'clipboard-write',
          cause: error,
        })
      }
    },
  }
}

export { createClipboardReadAdapter, createClipboardWriteAdapter }
