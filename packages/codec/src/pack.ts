import { encodeBase64Url } from './base64/index.js'
import { compress } from './compression/index.js'
import { PayloadTooLargeError } from './errors.js'
import { serializeJson } from './serialization/index.js'
import { DEFAULT_COMPRESSION_FORMAT, DEFAULT_PACK_LIMITS } from './types.js'
import type { PackOptions } from './types.js'
import { assertByteLimit } from './compression/types.js'

/**
 * Serializes, compresses and encodes a value as a URL-safe string.
 *
 * Pipeline: `JSON → UTF-8 → compression → Base64URL (no padding)`.
 * The output is not encryption and carries no authenticity guarantees.
 *
 * @param value - JSON-serializable value.
 * @param options - Compression format and size limits.
 * @returns URL-safe Base64URL string without padding.
 * @throws {SerializationError} When the value cannot be serialized.
 * @throws {PayloadTooLargeError} When a configured limit is exceeded.
 * @throws {CompressionUnsupportedError | CompressionError} On compression failures.
 * @example
 * ```ts
 * const encoded = await pack({ theme: 'dark' })
 * location.hash = encoded
 * ```
 */
async function pack<T>(value: T, options: PackOptions = {}): Promise<string> {
  const compression = options.compression ?? DEFAULT_COMPRESSION_FORMAT
  const maxInputBytes = options.maxInputBytes ?? DEFAULT_PACK_LIMITS.maxInputBytes
  const maxOutputBytes = options.maxOutputBytes ?? DEFAULT_PACK_LIMITS.maxOutputBytes

  assertByteLimit(maxInputBytes, 'maxInputBytes')
  assertByteLimit(maxOutputBytes, 'maxOutputBytes')

  const bytes = serializeJson(value)

  if (bytes.byteLength > maxInputBytes) {
    throw new PayloadTooLargeError(
      `Serialized input exceeds the configured limit of ${maxInputBytes} bytes`,
    )
  }

  const compressed = await compress(bytes, compression)

  if (compressed.byteLength > maxOutputBytes) {
    throw new PayloadTooLargeError(
      `Compressed output exceeds the configured limit of ${maxOutputBytes} bytes`,
    )
  }

  return encodeBase64Url(compressed)
}

export { pack }
