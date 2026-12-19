import type { Json } from '../../types.js'

/**
 * Checks whether a JSON value is a scalar (non-object).
 * @param value - Value to check.
 * @returns `true` for primitives and `null`.
 */
export function isScalar(value: Json): boolean {
  return value === null || typeof value !== 'object'
}
