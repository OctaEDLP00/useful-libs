/** Minimal synchronous web-storage surface adapters rely on. */
export interface WebStorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

/**
 * Resolves a web-storage backend by name, failing fast outside browsers.
 *
 * @param kind - `'localStorage'` or `'sessionStorage'`.
 * @throws {Error} When the backend (or its methods) is unavailable.
 */
export function getWebStorageBackend(kind: 'localStorage' | 'sessionStorage'): WebStorageLike {
  const backend = (globalThis as Record<string, unknown>)[kind] as WebStorageLike | undefined
  if (!backend || typeof backend.getItem !== 'function') {
    throw new Error(`${kind} is not available in this environment`)
  }
  return backend
}
