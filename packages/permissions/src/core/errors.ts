import type { UnsupportedReason } from './types.js'

/** Options accepted by every permission error. */
interface PermissionErrorOptions extends ErrorOptions {
  /** Permission or feature name the error refers to. */
  readonly permission?: string
}

/**
 * Base class for every error thrown by the package.
 *
 * The original browser exception is preserved through `cause`.
 */
class PermissionError extends Error {
  /** Permission or feature name, when known. */
  readonly permission?: string

  constructor(message = 'Permission operation failed', options: PermissionErrorOptions = {}) {
    super(message, options)
    this.name = 'PermissionError'
    if (options.permission !== undefined) this.permission = options.permission
  }
}

/** Thrown when a descriptor or adapter is unavailable in the current environment. */
class PermissionUnsupportedError extends PermissionError {
  /** Machine-readable reason, when known. */
  readonly reason?: UnsupportedReason

  constructor(
    message = 'Permission is not supported',
    options: PermissionErrorOptions & { readonly reason?: UnsupportedReason } = {},
  ) {
    super(message, options)
    this.name = 'PermissionUnsupportedError'
    if (options.reason !== undefined) this.reason = options.reason
  }
}

/** Thrown when querying permission state fails unexpectedly. */
class PermissionQueryError extends PermissionError {
  constructor(message = 'Permission query failed', options: PermissionErrorOptions = {}) {
    super(message, options)
    this.name = 'PermissionQueryError'
  }
}

/** Thrown when an API-specific access operation fails unexpectedly. */
class PermissionRequestError extends PermissionError {
  constructor(message = 'Permission request failed', options: PermissionErrorOptions = {}) {
    super(message, options)
    this.name = 'PermissionRequestError'
  }
}

/** Thrown when an adapter is invalid, duplicated, or violates its contract. */
class PermissionAdapterError extends PermissionError {
  constructor(message = 'Permission adapter error', options: PermissionErrorOptions = {}) {
    super(message, options)
    this.name = 'PermissionAdapterError'
  }
}

export {
  PermissionError,
  PermissionUnsupportedError,
  PermissionQueryError,
  PermissionRequestError,
  PermissionAdapterError,
}
export type { PermissionErrorOptions }
