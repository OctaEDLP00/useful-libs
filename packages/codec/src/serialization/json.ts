import { SerializationError } from '../errors.js'

/** Returns a UTF-8 encoder, failing with a typed error when unavailable. */
function getTextEncoder(): TextEncoder {
  if (typeof TextEncoder === 'undefined') {
    throw new SerializationError('TextEncoder is not available in this environment')
  }
  return new TextEncoder()
}

/** Returns a strict UTF-8 decoder, failing with a typed error when unavailable. */
function getTextDecoder(): TextDecoder {
  if (typeof TextDecoder === 'undefined') {
    throw new SerializationError('TextDecoder is not available in this environment')
  }
  return new TextDecoder('utf-8', { fatal: true })
}

/**
 * Serializes a value to UTF-8 encoded JSON bytes.
 *
 * @param value - Value accepted by `JSON.stringify`.
 * @returns UTF-8 bytes of the JSON text.
 * @throws {SerializationError} When the value cannot be represented as JSON.
 * @example
 * ```ts
 * serializeJson({ theme: 'dark' })
 * ```
 */
function serializeJson(value: unknown): Uint8Array {
  let json: string | undefined

  try {
    json = JSON.stringify(value)
  } catch (cause) {
    throw new SerializationError('Failed to serialize value as JSON', { cause })
  }

  if (typeof json !== 'string') {
    throw new SerializationError('Value cannot be represented as JSON')
  }

  try {
    return getTextEncoder().encode(json)
  } catch (cause) {
    if (cause instanceof SerializationError) throw cause
    throw new SerializationError('Failed to encode JSON as UTF-8', { cause })
  }
}

/**
 * Parses UTF-8 JSON bytes into a value.
 *
 * The generic parameter is a compile-time assertion, not runtime validation.
 *
 * @param bytes - UTF-8 JSON bytes.
 * @returns Parsed value.
 * @throws {SerializationError} On malformed UTF-8 or JSON.
 */
function deserializeJson<T = unknown>(bytes: Uint8Array): T {
  let json: string

  try {
    json = getTextDecoder().decode(bytes)
  } catch (cause) {
    if (cause instanceof SerializationError) throw cause
    throw new SerializationError('Failed to decode UTF-8 data', { cause })
  }

  try {
    return JSON.parse(json) as T
  } catch (cause) {
    throw new SerializationError('Failed to parse JSON', { cause })
  }
}

export { serializeJson, deserializeJson }
