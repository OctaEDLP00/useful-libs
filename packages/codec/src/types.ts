import { DEFAULT_COMPRESSION_FORMAT } from './compression/types.js'
import type { CompressionFormat } from './compression/types.js'

/** Options for {@link pack}. */
interface PackOptions {
  /** Compression format. @default 'deflate-raw' */
  readonly compression?: CompressionFormat
  /** Maximum serialized (pre-compression) input size in bytes. @default 1 MiB */
  readonly maxInputBytes?: number
  /** Maximum compressed output size in bytes. @default 2 MiB */
  readonly maxOutputBytes?: number
}

/** Options for {@link unpack}. */
interface UnpackOptions {
  /** Format used when packing. @default 'deflate-raw' */
  readonly compression?: CompressionFormat
  /** Maximum decoded compressed input size in bytes. @default 2 MiB */
  readonly maxInputBytes?: number
  /** Maximum decompressed JSON size in bytes. @default 8 MiB */
  readonly maxOutputBytes?: number
}

/** Default limits enforced by {@link pack}. */
const DEFAULT_PACK_LIMITS = Object.freeze({
  maxInputBytes: 1024 * 1024,
  maxOutputBytes: 2 * 1024 * 1024,
})

/** Default limits enforced by {@link unpack}. */
const DEFAULT_UNPACK_LIMITS = Object.freeze({
  maxInputBytes: 2 * 1024 * 1024,
  maxOutputBytes: 8 * 1024 * 1024,
})

export { DEFAULT_COMPRESSION_FORMAT, DEFAULT_PACK_LIMITS, DEFAULT_UNPACK_LIMITS }
export type { CompressionFormat, PackOptions, UnpackOptions }
