import type { QueryCastOptions, QueryStringifyOptions } from './types.js'

/**
 * Parses and casts URL query parameters to their native JavaScript types.
 *
 * @template T Target object shape.
 * @param input - The URL string, URL instance, or search parameters.
 * @param options - Parsing and casting options.
 * @returns The parsed and typed query parameters object.
 *
 * @example
 * ```ts
 * const params = queryCast('/search?q=react&limit=50&active=true&tags=js,ts')
 * // => { q: 'react', limit: 50, active: true, tags: ['js', 'ts'] }
 * ```
 */
export function queryCast<T extends object = Record<string, unknown>>(
  input: string | URL | URLSearchParams,
  options?: QueryCastOptions<T>,
): T {
  const {
    autoCast = true,
    schema,
    parseArrays = true,
    arrayDelimiter = ',',
    strictNumbers = false,
    defaults,
  } = options ?? {}

  const searchParams = getSearchParams(input)

  const result: Record<string, unknown> = {}

  for (const key of searchParams.keys()) {
    const allValues = searchParams.getAll(key)

    if (schema?.[key as keyof T]) {
      const transform = schema[key as keyof T]!
      result[key] = transform(allValues.length > 1 ? allValues : (allValues[0] ?? ''))
      continue
    }

    if (allValues.length > 1) {
      // repeated keys like `?tag=a&tag=b`
      result[key] = autoCast ? allValues.map(v => castPrimitive(v, strictNumbers)) : allValues
      continue
    }

    const rawValue = allValues[0] ?? ''
    const value =
      parseArrays && rawValue.includes(arrayDelimiter) ? rawValue.split(arrayDelimiter) : rawValue

    if (Array.isArray(value)) {
      result[key] = autoCast ? value.map(v => castPrimitive(v, strictNumbers)) : value
    } else {
      result[key] = autoCast ? castPrimitive(value, strictNumbers) : value
    }
  }

  if (defaults) {
    for (const [key, defValue] of Object.entries(defaults)) {
      if (!(key in result)) result[key] = defValue
    }
  }

  return result as T
}

/**
 * Serializes a plain object into a URL query string.
 *
 * @param params - Object to serialize.
 * @param options - Serialization options.
 * @returns The query string without a leading `?`.
 *
 * @example
 * ```ts
 * stringify({ q: 'react', limit: 50, tags: ['js', 'ts'] })
 * // => 'q=react&limit=50&tags=js%2Cts'
 * ```
 */
export function stringify(
  params: Record<string, unknown>,
  options: QueryStringifyOptions = {},
): string {
  const { arrayDelimiter = ',', skipUndefined = false, skipNull = false, encode = true } = options

  const entries: Array<string> = []

  for (const [key, value] of Object.entries(params)) {
    const values = Array.isArray(value) ? [value.join(arrayDelimiter)] : [value]

    for (const v of values) {
      if (v === undefined && skipUndefined) continue
      if (v === null && skipNull) continue

      const encodedKey = encode ? encodeURIComponent(key) : key
      const encodedValue = encode ? encodeURIComponent(toString(v)) : toString(v)

      entries.push(`${encodedKey}=${encodedValue}`)
    }
  }

  return entries.join('&')
}

/**
 * Converts a string representation to a primitive value.
 *
 * Handles `true`/`false`, `null`, `undefined`, and numeric strings.
 *
 * @param value - The raw string value.
 * @param strictNumbers - When `true`, only simple decimal/float strings are
 * converted to numbers (`1e5`, `0x10`, `Infinity` are left as strings).
 * @returns The casted value.
 *
 * @example
 * ```ts
 * castPrimitive('42')      // => 42
 * castPrimitive('true')    // => true
 * castPrimitive('hello')   // => 'hello'
 * ```
 */
export function castPrimitive(value: string, strictNumbers = false): unknown {
  const trimmed = value.trim()

  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  if (trimmed === 'null') return null
  if (trimmed === 'undefined') return undefined

  if (trimmed === '' || /^\s+$/.test(trimmed)) return value

  if (strictNumbers) {
    if (/^[+-]?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed)
  } else if (!Number.isNaN(Number(trimmed))) {
    return Number(trimmed)
  }

  return value
}

function getSearchParams(input: string | URL | URLSearchParams): URLSearchParams {
  if (typeof input === 'string') {
    const query = input.includes('?') ? input.split('?')[1] : input
    // strip any fragment (#...) that follows the query string
    const clean = query?.split('#')[0] ?? ''
    return new URLSearchParams(clean)
  }
  if (input instanceof URL) return input.searchParams
  return input
}

function toString(value: unknown): string {
  if (value instanceof Date) return value.toISOString()
  return String(value)
}
