import { CodecError, CompressionUnsupportedError } from '../errors.js'

/** Compression formats accepted by `CompressionStream`/`DecompressionStream`. */
type CompressionFormat = 'deflate-raw' | 'deflate' | 'gzip'

/** Options for {@link decompress}. */
interface DecompressOptions {
  /**
   * Maximum decompressed output size in bytes. Checked while reading chunks.
   * Omit for no explicit limit.
   */
  readonly maxOutputBytes?: number
}

/** Default compression format used by `compress`, `pack` and `unpack`. */
const DEFAULT_COMPRESSION_FORMAT: CompressionFormat = 'deflate-raw'

/** Formats this package is willing to pass to the platform streams. */
const COMPRESSION_FORMATS: ReadonlySet<string> = new Set<CompressionFormat>([
  'deflate-raw',
  'deflate',
  'gzip',
])

/**
 * Validates a runtime format value.
 *
 * @throws {CompressionUnsupportedError} For unknown formats, including values
 * coming from untyped JavaScript callers.
 */
function assertCompressionFormat(format: unknown): asserts format is CompressionFormat {
  if (typeof format !== 'string' || !COMPRESSION_FORMATS.has(format)) {
    throw new CompressionUnsupportedError(`Unsupported compression format: ${String(format)}`)
  }
}

/**
 * Validates a byte limit option.
 *
 * @throws {CodecError} When the limit is not a non-negative integer.
 */
function assertByteLimit(value: unknown, name: string): void {
  if (value === undefined) return

  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new CodecError(`${name} must be a non-negative integer`)
  }
}

export { DEFAULT_COMPRESSION_FORMAT, COMPRESSION_FORMATS, assertCompressionFormat, assertByteLimit }
export type { CompressionFormat, DecompressOptions }
