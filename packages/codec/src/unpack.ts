import { decodeBase64Url } from './base64/index.js'
import { decompress } from './compression/index.js'
import { assertByteLimit } from './compression/types.js'
import { PayloadTooLargeError } from './errors.js'
import { deserializeJson } from './serialization/index.js'
import { DEFAULT_COMPRESSION_FORMAT, DEFAULT_UNPACK_LIMITS } from './types.js'
import type { UnpackOptions } from './types.js'

/**
 * Decodes, decompresses and parses a string produced by {@link pack}.
 *
 * `T` is a compile-time assertion only. Validate untrusted data with a schema.
 *
 * @param encoded - Base64URL string (padding optional).
 * @param options - Compression format and size limits.
 * @returns Parsed value.
 * @throws {EncodingError} When the input is not valid Base64URL.
 * @throws {PayloadTooLargeError} When a configured limit is exceeded.
 * @throws {CompressionUnsupportedError | CompressionError} On decompression failures.
 * @throws {SerializationError} On malformed UTF-8 or JSON.
 * @example
 * ```ts
 * const state = await unpack<{ theme: string }>(hash)
 * ```
 */
async function unpack<T = unknown>(encoded: string, options: UnpackOptions = {}): Promise<T> {
  const compression = options.compression ?? DEFAULT_COMPRESSION_FORMAT
  const maxInputBytes = options.maxInputBytes ?? DEFAULT_UNPACK_LIMITS.maxInputBytes
  const maxOutputBytes = options.maxOutputBytes ?? DEFAULT_UNPACK_LIMITS.maxOutputBytes

  assertByteLimit(maxInputBytes, 'maxInputBytes')
  assertByteLimit(maxOutputBytes, 'maxOutputBytes')

  // Base64 expands by 4/3: reject oversized strings before allocating a buffer.
  const maxEncodedLength = Math.ceil(maxInputBytes / 3) * 4

  if (encoded.length > maxEncodedLength) {
    throw new PayloadTooLargeError(
      `Encoded input exceeds the configured limit of ${maxInputBytes} bytes`,
    )
  }

  const bytes = decodeBase64Url(encoded)

  if (bytes.byteLength > maxInputBytes) {
    throw new PayloadTooLargeError(
      `Encoded input exceeds the configured limit of ${maxInputBytes} bytes`,
    )
  }

  const decompressed = await decompress(bytes, compression, { maxOutputBytes })

  return deserializeJson<T>(decompressed)
}

export { unpack }
