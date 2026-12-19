/** Versioned envelope wrapping stored data. */
export interface StoredEnvelope {
  v: number
  data: unknown
}

/**
 * Detects a versioned envelope (`{ v: number, data }`).
 *
 * @param value - Deserialized stored value.
 */
export function isEnvelope(value: unknown): value is StoredEnvelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { v?: unknown }).v === 'number' &&
    'data' in value
  )
}
