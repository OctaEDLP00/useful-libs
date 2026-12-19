import { CodecError, CompressionError, CompressionUnsupportedError } from '../errors.js'
import {
  createByteStream,
  getCompressionStreamConstructor,
  readStream,
  toByteTransform,
} from './streams.js'
import { assertCompressionFormat, DEFAULT_COMPRESSION_FORMAT } from './types.js'
import type { CompressionFormat } from './types.js'

/**
 * Compresses bytes with the platform Compression Streams API.
 *
 * The requested format is never substituted: when the runtime rejects it,
 * {@link CompressionUnsupportedError} is thrown.
 *
 * @param bytes - Uncompressed bytes.
 * @param format - `deflate-raw` (default), `deflate` or `gzip`.
 * @returns Compressed bytes.
 * @throws {CompressionUnsupportedError} When the runtime or format is unavailable.
 * @throws {CompressionError} When the compression stream fails.
 * @example
 * ```ts
 * const compressed = await compress(serializeJson(value))
 * ```
 */
async function compress(
  bytes: Uint8Array,
  format: CompressionFormat = DEFAULT_COMPRESSION_FORMAT,
): Promise<Uint8Array> {
  assertCompressionFormat(format)

  const Constructor = getCompressionStreamConstructor()
  if (!Constructor) {
    throw new CompressionUnsupportedError('CompressionStream is not available in this environment')
  }

  let transform: CompressionStream
  try {
    transform = new Constructor(format)
  } catch (cause) {
    if (cause instanceof TypeError || cause instanceof RangeError) {
      throw new CompressionUnsupportedError(
        `Compression format "${format}" is not supported by this runtime`,
        { cause },
      )
    }
    throw new CompressionError('Failed to initialize the compression stream', { cause })
  }

  try {
    return await readStream(createByteStream(bytes).pipeThrough(toByteTransform(transform)))
  } catch (cause) {
    if (cause instanceof CodecError) throw cause
    throw new CompressionError('Failed to compress data', { cause })
  }
}

export { compress }
