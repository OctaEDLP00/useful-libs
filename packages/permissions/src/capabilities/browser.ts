import type { CapabilityResult, PermissionAdapter } from '../core/types.js'
import { isSecureContext } from '../utils/environment.js'

/**
 * Resolves a capability result for an adapter.
 *
 * The check is conservative: it reports API availability and secure-context
 * requirements, but cannot prove that a specific operation will succeed
 * (user activation, Permissions-Policy, hardware, and document visibility are
 * not inspected here).
 *
 * @param adapter - Adapter to inspect. Omit when the name is unregistered.
 * @returns A {@link CapabilityResult}.
 */
function detectCapability(adapter?: PermissionAdapter): CapabilityResult {
  const secureContext = isSecureContext()

  if (!adapter) {
    return { supported: false, secureContext, reason: 'api-unavailable' }
  }

  if (!secureContext && adapter.requirements?.includes('secure-context')) {
    return { supported: false, secureContext, reason: 'insecure-context' }
  }

  try {
    if (!adapter.isSupported()) {
      return { supported: false, secureContext, reason: 'api-unavailable' }
    }
  } catch {
    return { supported: false, secureContext, reason: 'environment' }
  }

  return { supported: true, secureContext }
}

export { detectCapability }
