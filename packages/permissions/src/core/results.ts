import { PermissionAdapterError } from './errors.js'
import type {
  PermissionQueryResult,
  PermissionQuerySupportedResult,
  PermissionQueryUnsupportedResult,
  PermissionRequestDeferredResult,
  PermissionRequestGrantedResult,
  PermissionRequestUnsupportedResult,
  PermissionState,
  UnsupportedReason,
} from './types.js'

const PERMISSION_STATES = new Set<string>(['granted', 'denied', 'prompt'])

/** Whether `value` is a native {@link PermissionState}. */
function isPermissionState(value: unknown): value is PermissionState {
  return typeof value === 'string' && PERMISSION_STATES.has(value)
}

/**
 * Normalizes a raw browser state.
 *
 * @throws {PermissionAdapterError} When the browser reports an unknown state.
 */
function toPermissionState(value: unknown): PermissionState {
  if (!isPermissionState(value)) {
    throw new PermissionAdapterError(`Unexpected permission state: ${String(value)}`)
  }
  return value
}

/** Builds a supported query result. */
function supportedQueryResult(state: PermissionState): PermissionQuerySupportedResult {
  return { state, supported: true }
}

/** Builds an unsupported query result. */
function unsupportedQueryResult(reason: UnsupportedReason): PermissionQueryUnsupportedResult {
  return { state: 'unsupported', supported: false, reason }
}

/** Builds a granted request result carrying the API-specific value. */
function grantedRequestResult<TValue>(value: TValue): PermissionRequestGrantedResult<TValue> {
  return { state: 'granted', supported: true, value }
}

/** Builds a denied or prompt request result. */
function deferredRequestResult(state: 'denied' | 'prompt'): PermissionRequestDeferredResult {
  return { state, supported: true }
}

/** Builds an unsupported request result. */
function unsupportedRequestResult(reason: UnsupportedReason): PermissionRequestUnsupportedResult {
  return { state: 'unsupported', supported: false, reason }
}

/** Type guard for a non-unsupported query result. */
function isQuerySupported(result: PermissionQueryResult): result is PermissionQuerySupportedResult {
  return result.supported === true
}

export {
  isPermissionState,
  toPermissionState,
  supportedQueryResult,
  unsupportedQueryResult,
  grantedRequestResult,
  deferredRequestResult,
  unsupportedRequestResult,
  isQuerySupported,
}
