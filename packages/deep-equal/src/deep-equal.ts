/**
 * Deep equality comparison for any value.
 *
 * @param {unknown} a - First value.
 * @param {unknown} b - Second value.
 * @returns {boolean} True if values are deeply equal.
 *
 * @example
 * ```ts
 * deepEqual({a: 1, b: {c: 2}}, {b: {c: 2}, a: 1}) // true
 * deepEqual([1, 2], [1, 2])                       // true
 * deepEqual(1, '1')                               // false
 * ```
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (a == null || b == null) return false
  if (typeof a !== typeof b) return false

  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()
  if (a instanceof RegExp && b instanceof RegExp) return a.toString() === b.toString()

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((val, i) => deepEqual(val, b[i]))
  }

  if (Array.isArray(a) || Array.isArray(b)) return false

  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a as Record<string, unknown>)
    const keysB = Object.keys(b as Record<string, unknown>)

    if (keysA.length !== keysB.length) return false

    const objA = a as Record<string, unknown>
    const objB = b as Record<string, unknown>

    return keysA.every(key => key in objB && deepEqual(objA[key], objB[key]))
  }

  return a === b
}
