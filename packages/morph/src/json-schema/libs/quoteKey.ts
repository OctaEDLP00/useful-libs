/**
 * Quotes a TS key only when it is not a valid identifier.
 * @param key - Property key.
 * @returns Plain or JSON-quoted key.
 */
export function quoteKey(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)
}
