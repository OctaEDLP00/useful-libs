/**
 * Quotes a YAML key only when it is not a plain identifier.
 * @param key - Mapping key.
 * @returns Plain or JSON-quoted key.
 */
export function quoteIfNeeded(key: string): string {
  return /^[A-Za-z_][\w-]*$/.test(key) ? key : JSON.stringify(key)
}
