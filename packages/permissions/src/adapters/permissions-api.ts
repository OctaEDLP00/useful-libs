import {
  PermissionError,
  PermissionQueryError,
  PermissionUnsupportedError,
} from '../core/errors.js'
import { supportedQueryResult, toPermissionState, unsupportedQueryResult } from '../core/results.js'
import type {
  CapabilityRequirement,
  PermissionAdapter,
  PermissionQueryResult,
} from '../core/types.js'
import { getNavigator } from '../utils/environment.js'

/** Structural shape of `PermissionStatus` used for testing and mocking. */
interface PermissionStatusLike {
  readonly state: string
  addEventListener?(type: 'change', listener: () => void): void
  removeEventListener?(type: 'change', listener: () => void): void
  onchange?: ((event: unknown) => unknown) | null
}

/** Structural shape of `Permissions` used for testing and mocking. */
interface PermissionsApiLike {
  query(descriptor: { name: string } & Record<string, unknown>): Promise<PermissionStatusLike>
}

/** Configuration for the generic Permissions API adapter. */
interface PermissionsApiAdapterConfig {
  /** Descriptor name, e.g. `"geolocation"`. */
  readonly name: string
  /** Extra descriptor fields such as `{ sysex: true }`. */
  readonly descriptor?: Readonly<Record<string, unknown>>
  /** Environment requirements reported by `capability()`. */
  readonly requirements?: readonly CapabilityRequirement[]
}

/** Returns `navigator.permissions` when the Permissions API is usable. */
function getPermissionsApi(): PermissionsApiLike | undefined {
  const permissions = getNavigator()?.permissions as PermissionsApiLike | undefined
  return permissions && typeof permissions.query === 'function' ? permissions : undefined
}

/**
 * Queries a permission descriptor without prompting.
 *
 * Unsupported descriptors resolve to an `unsupported` result, including when
 * the Permissions API itself is unavailable.
 *
 * @param name - Descriptor name.
 * @param descriptor - Extra descriptor fields.
 */
async function queryPermissionStatus(
  name: string,
  descriptor: Readonly<Record<string, unknown>> = {},
): Promise<PermissionQueryResult> {
  const permissions = getPermissionsApi()
  if (!permissions) return unsupportedQueryResult('api-unavailable')

  try {
    const status = await permissions.query({ ...descriptor, name })
    return supportedQueryResult(toPermissionState(status.state))
  } catch (error) {
    if (error instanceof TypeError) return unsupportedQueryResult('descriptor-unsupported')
    if (error instanceof PermissionError) throw error
    throw new PermissionQueryError(`Failed to query permission "${name}"`, {
      permission: name,
      cause: error,
    })
  }
}

/**
 * Subscribes to a permission descriptor's `change` event.
 *
 * No initial snapshot is emitted; call {@link queryPermissionStatus} first to
 * obtain the current state.
 *
 * @throws {PermissionUnsupportedError} When the descriptor cannot be observed.
 */
async function watchPermissionStatus(
  name: string,
  listener: (result: PermissionQueryResult) => void,
  descriptor: Readonly<Record<string, unknown>> = {},
): Promise<() => void> {
  const permissions = getPermissionsApi()
  if (!permissions) {
    throw new PermissionUnsupportedError(`Cannot watch permission "${name}"`, {
      permission: name,
      reason: 'api-unavailable',
    })
  }

  let status: PermissionStatusLike
  try {
    status = await permissions.query({ ...descriptor, name })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new PermissionUnsupportedError(`Permission "${name}" cannot be observed`, {
        permission: name,
        reason: 'descriptor-unsupported',
        cause: error,
      })
    }
    throw new PermissionQueryError(`Failed to observe permission "${name}"`, {
      permission: name,
      cause: error,
    })
  }

  const onChange = (): void => {
    listener(supportedQueryResult(toPermissionState(status.state)))
  }

  return attachChangeListener(status, onChange, name)
}

/** Attaches a change listener, falling back to the `onchange` property. */
function attachChangeListener(
  status: PermissionStatusLike,
  onChange: () => void,
  name: string,
): () => void {
  if (typeof status.addEventListener === 'function') {
    status.addEventListener('change', onChange)
    let active = true

    return () => {
      if (!active) return
      active = false
      status.removeEventListener?.('change', onChange)
    }
  }

  if ('onchange' in status) {
    const previous = status.onchange
    let active = true
    const handler = (event: unknown): void => {
      if (typeof previous === 'function') previous.call(status, event)
      onChange()
    }

    status.onchange = handler

    return () => {
      if (!active) return
      active = false
      if (status.onchange === handler) status.onchange = previous ?? null
    }
  }

  throw new PermissionUnsupportedError(`Permission "${name}" changes cannot be observed`, {
    permission: name,
    reason: 'environment',
  })
}

/**
 * Creates an adapter backed by `navigator.permissions.query()`.
 *
 * @param config - Descriptor name, optional descriptor fields and requirements.
 * @example
 * ```ts
 * const bluetooth = createPermissionsApiAdapter({
 *   name: 'bluetooth',
 *   requirements: ['secure-context'],
 * })
 * ```
 */
function createPermissionsApiAdapter<TName extends string>(
  config: PermissionsApiAdapterConfig & { readonly name: TName },
): PermissionAdapter<TName> {
  const descriptor = config.descriptor ?? {}

  return {
    name: config.name,
    requirements: config.requirements,
    isSupported: () => getPermissionsApi() !== undefined,
    query: () => queryPermissionStatus(config.name, descriptor),
    watch: listener => watchPermissionStatus(config.name, listener, descriptor),
  }
}

export {
  getPermissionsApi,
  queryPermissionStatus,
  watchPermissionStatus,
  createPermissionsApiAdapter,
}
export type { PermissionStatusLike, PermissionsApiLike, PermissionsApiAdapterConfig }
