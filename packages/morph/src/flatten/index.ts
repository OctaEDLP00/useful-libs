import type { FlattenOptions, Json } from '../types.js'
import { reconstructArrays } from './libs/reconstructArrays.js'

// ---------------------------------------------------------------------------
// flatten / unflatten
// ---------------------------------------------------------------------------

/**
 * Flatten a deeply nested JSON object into dot-notation keys.
 *
 * @param obj - The object to flatten.
 * @param options - Flatten options.
 * @returns A flat object like `{ 'user.address.city': 'Valencia' }`.
 *
 * @example
 * ```ts
 * flatten({ user: { address: { city: 'Valencia' } } })
 * // => { 'user.address.city': 'Valencia' }
 * ```
 */
export function flatten(
  obj: Record<string, Json>,
  options: FlattenOptions = {},
): Record<string, Json> {
  const sep = options.separator ?? '.'
  const arraysAsObjects = options.arraysAsObjects ?? false
  const maxDepth = options.maxDepth ?? Infinity
  const out: Record<string, Json> = {}

  const walk = (value: Json, prefix: string, depth: number): void => {
    if (value === null || typeof value !== 'object') {
      if (prefix !== '') out[prefix] = value
      return
    }
    if (Array.isArray(value)) {
      if (arraysAsObjects || depth >= maxDepth || value.length === 0) {
        out[prefix] = value
        return
      }
      value.forEach((item, i) => walk(item, `${prefix}${sep}${i}`, depth + 1))
      return
    }
    if (depth >= maxDepth) {
      out[prefix] = value
      return
    }
    for (const [k, v] of Object.entries(value as Record<string, Json>)) {
      walk(v, prefix === '' ? k : `${prefix}${sep}${k}`, depth + 1)
    }
  }

  walk(obj as unknown as Json, '', 0)
  return out
}

/**
 * Restore a flat dot-notation object into a deeply nested structure.
 *
 * @param flat - The flat object (from {@link flatten}).
 * @param options - Unflatten options.
 * @returns The nested object.
 *
 * @example
 * ```ts
 * unflatten({ 'user.address.city': 'Valencia' })
 * // => { user: { address: { city: 'Valencia' } } }
 * ```
 */
export function unflatten(
  flat: Record<string, Json>,
  options: FlattenOptions = {},
): Record<string, Json> {
  const sep = options.separator ?? '.'
  const out: Record<string, Json> = {}

  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split(sep)
    let cursor = out
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isLast = i === parts.length - 1
      if (isLast) {
        cursor[part] = value
      } else {
        if (
          typeof cursor[part] !== 'object' ||
          cursor[part] === null ||
          Array.isArray(cursor[part])
        ) {
          cursor[part] = {}
        }
        cursor = cursor[part] as Record<string, Json>
      }
    }
  }

  reconstructArrays(out)
  return out
}
