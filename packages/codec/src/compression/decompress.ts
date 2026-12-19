import { CodecError, CompressionError, CompressionUnsupportedError } from '../errors.js'
import {
  createByteStream,
  getDecompressionStreamConstructor,
  readStream,
  toByteTransform,
} from './streams.js'
import { assertByteLimit, assertCompressionFormat, DEFAULT_COMPRESSION_FORMAT } from './types.js'
import type { CompressionFormat, DecompressOptions } from './types.js'

/**
 * Decompresses bytes with the platform Compression Streams API.
 *
 * `maxOutputBytes` is enforced while reading: the stream is cancelled and
 * {@link PayloadTooLargeError} is thrown as soon as the limit is exceeded, so a
 * decompression bomb never gets fully buffered.
 *
 * @param bytes - Compressed bytes.
 * @param format - Format used to compress. Defaults to `deflate-raw`.
 * @param options - Output size limit.
 * @returns Decompressed bytes.
 * @throws {CompressionUnsupportedError} When the runtime or format is unavailable.
 * @throws {PayloadTooLargeError} When the output exceeds `maxOutputBytes`.
 * @throws {CompressionError} When the stream fails (including malformed input).
 */
async function decompress(
  bytes: Uint8Array,
  format: CompressionFormat = DEFAULT_COMPRESSION_FORMAT,
  options: DecompressOptions = {},
): Promise<Uint8Array> {
  assertCompressionFormat(format)
  assertByteLimit(options.maxOutputBytes, 'maxOutputBytes')

  const Constructor = getDecompressionStreamConstructor()
  if (!Constructor) {
    throw new CompressionUnsupportedError(
      'DecompressionStream is not available in this environment',
    )
  }

  let transform: DecompressionStream
  try {
    transform = new Constructor(format)
  } catch (cause) {
    if (cause instanceof TypeError || cause instanceof RangeError) {
      throw new CompressionUnsupportedError(
        `Decompression format "${format}" is not supported by this runtime`,
        { cause },
      )
    }
    throw new CompressionError('Failed to initialize the decompression stream', { cause })
  }

  try {
    const stream = createByteStream(bytes).pipeThrough(toByteTransform(transform))
    return await readStream(stream, options.maxOutputBytes)
  } catch (cause) {
    if (cause instanceof CodecError) throw cause
    throw new CompressionError('Failed to decompress data', { cause })
  }
}

export { decompress }
