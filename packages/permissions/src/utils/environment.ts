type SecureContextGlobal = typeof globalThis & { readonly isSecureContext?: boolean }

/**
 * Returns `navigator` when it exists, without touching globals at import time.
 *
 * @example
 * ```ts
 * getNavigator()?.geolocation
 * ```
 */
function getNavigator(): Navigator | undefined {
  const global = globalThis as { readonly navigator?: Navigator }
  return global.navigator
}

/** Whether a DOM document exists (browser-like environment). */
function hasDocument(): boolean {
  return typeof document !== 'undefined'
}

/**
 * Whether the current context is secure (`globalThis.isSecureContext`).
 *
 * Returns `false` when the flag is unavailable, such as in Node.js.
 */
function isSecureContext(): boolean {
  return (globalThis as SecureContextGlobal).isSecureContext === true
}

/** Whether any browser global is present. Cheap and deterministic. */
function hasBrowserGlobals(): boolean {
  return typeof window !== 'undefined' || typeof document !== 'undefined'
}

export { getNavigator, hasDocument, isSecureContext, hasBrowserGlobals }
