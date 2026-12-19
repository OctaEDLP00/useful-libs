import type { Json } from '../../types.js'

/**
 * Converts a scalar JSON value to YAML text, quoting when needed.
 * @param value - Scalar value.
 * @returns YAML scalar string.
 */
export function scalarToString(value: Json): string {
  if (value === null) return 'null'
  if (typeof value === 'string') {
    if (
      value === '' ||
      value === 'null' ||
      value === 'true' ||
      value === 'false' ||
      /^[-+0-9.]/.test(value) ||
      value.includes(': ') ||
      value.includes('# ') ||
      /[\r\n]/.test(value)
    ) {
      return JSON.stringify(value)
    }
    return value
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'number') return String(value)
  return JSON.stringify(value)
}
