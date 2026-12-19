/** Error names that mean "the user or the browser refused access". */
const PERMISSION_DENIED_NAMES: ReadonlySet<string> = new Set([
  'NotAllowedError',
  'SecurityError',
  'PermissionDeniedError',
])

/** Extracts a string `name` from an unknown thrown value. */
function getErrorName(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  const name = (error as { readonly name?: unknown }).name
  return typeof name === 'string' ? name : undefined
}

/** Whether `error` is a DOMException-shaped error with one of `names`. */
function isDomException(error: unknown, ...names: Array<string>): boolean {
  const name = getErrorName(error)
  return name !== undefined && names.includes(name)
}

/**
 * Whether a thrown value represents a denied permission.
 *
 * Browsers reject access operations with `NotAllowedError`, `SecurityError`,
 * or the legacy `PermissionDeniedError`.
 */
function isPermissionDeniedError(error: unknown): boolean {
  const name = getErrorName(error)
  return name !== undefined && PERMISSION_DENIED_NAMES.has(name)
}

export { getErrorName, isDomException, isPermissionDeniedError }
