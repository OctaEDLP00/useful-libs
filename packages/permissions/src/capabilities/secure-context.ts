import { isSecureContext as detectSecureContext } from '../utils/environment.js'

export { detectSecureContext }

/**
 * Describes the security of the current context without asserting whether an
 * individual API will succeed.
 *
 * @returns `true` for secure contexts (HTTPS or localhost).
 */
function isBrowserSecureContext(): boolean {
  return detectSecureContext()
}

export { isBrowserSecureContext }
