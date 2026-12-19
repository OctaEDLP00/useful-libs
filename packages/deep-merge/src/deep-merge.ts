import type { DeepMergeOptions } from './types.js'

/**
 * Deep merge two or more values (usually plain objects).
 *
 * Arrays are merged by index (later values overwrite earlier).
 * Pass `{ arraysAsSets: true }` to concatenate arrays instead.
 *
 * @param values - Values to merge.
 * @param options - Merge options.
 * @returns A new merged value (does not mutate inputs).
 *
 * @example
 * ```ts
 * deepMerge({a: 1, b: {x: 1}}, {b: {y: 2}, c: 3})
 * // => {a: 1, b: {x: 1, y: 2}, c: 3}
 * ```
 */
export function deepMerge(...values: Array<unknown>): unknown

export function deepMerge(values: Array<unknown>, options?: DeepMergeOptions): unknown

export function deepMerge(...args: Array<unknown>): unknown {
  const options: DeepMergeOptions = {}
  let values: Array<unknown>

  if (Array.isArray(args[0])) {
    values = args[0] as Array<unknown>
    if (typeof args[1] === 'object' && args[1] !== null) {
      Object.assign(options, args[1] as DeepMergeOptions)
    }
  } else {
    values = args.filter(v => v !== undefined && v !== null)
  }

  if (values.length === 0) return undefined
  if (values.length === 1) {
    if (isPlainObject(values[0]) || Array.isArray(values[0])) {
      return cloneDeep(values[0], options)
    }
    return values[0]
  }

  const result: Record<string, unknown> =
    isPlainObject(values[0]) ? { ...(values[0] as Record<string, unknown>) } : {}

  for (let i = 1; i < values.length; i++) {
    const next = values[i]
    if (!isPlainObject(next)) {
      if (next !== undefined && next !== null) {
        return next
      }
      continue
    }

    for (const key of Object.keys(next as Record<string, unknown>)) {
      const valA = result[key]
      const valB = (next as Record<string, unknown>)[key]

      if (isPlainObject(valA) && isPlainObject(valB)) {
        // Guard against circular references: merging an object with itself
        // would recurse forever, so keep the existing value as-is.
        result[key] = valA === valB ? valA : deepMerge(valA, valB, options)
      } else if (Array.isArray(valA) && Array.isArray(valB)) {
        if (options.arraysAsSets) {
          result[key] = [...valA, ...valB]
        } else {
          result[key] = valB.map((item, idx) =>
            idx < valA.length && valA[idx] !== item ? deepMerge(valA[idx], item, options) : item,
          )
        }
      } else {
        result[key] = cloneDeep(valB, options)
      }
    }
  }

  return result
}

function isPlainObject(v: unknown): boolean {
  if (v === null || typeof v !== 'object') return false
  if (v instanceof Date || v instanceof RegExp) return false
  if (Array.isArray(v)) return false
  const proto = Object.getPrototypeOf(v)
  return proto === null || proto === Object.prototype
}

function cloneDeep(v: unknown, options: DeepMergeOptions, seen?: WeakSet<object>): unknown {
  if (v === null || typeof v !== 'object') return v
  if (v instanceof Date) return new Date(v.getTime())
  if (v instanceof RegExp) return new RegExp(v)

  let ancestors = seen
  if (!ancestors) ancestors = new WeakSet<object>()
  if (ancestors.has(v)) return v
  ancestors.add(v)

  if (Array.isArray(v)) return v.map(item => cloneDeep(item, options, ancestors))
  if (isPlainObject(v)) {
    const result: Record<string, unknown> = {}
    for (const key of Object.keys(v)) {
      result[key] = cloneDeep((v as Record<string, unknown>)[key], options, ancestors)
    }
    return result
  }
  return v
}
