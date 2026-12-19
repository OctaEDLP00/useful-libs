/**
 * @module @useful-libs/codec
 *
 * Serialization, Base64/Base64URL, compression and URL-safe packing primitives.
 */

export { pack } from './pack.js'
export { unpack } from './unpack.js'

export {
  CodecError,
  CompressionUnsupportedError,
  CompressionError,
  EncodingError,
  SerializationError,
  PayloadTooLargeError,
} from './errors.js'
export type { CodecErrorOptions } from './errors.js'

export { encodeBase64, decodeBase64 } from './base64/index.js'
export { encodeBase64Url, decodeBase64Url } from './base64/index.js'
export type { Base64UrlEncodeOptions } from './base64/index.js'

export { serializeJson, deserializeJson } from './serialization/index.js'

export { compress, decompress, supportsCompressionFormat } from './compression/index.js'
export {
  DEFAULT_COMPRESSION_FORMAT,
  COMPRESSION_FORMATS,
  assertCompressionFormat,
  assertByteLimit,
} from './compression/index.js'
export type { CompressionFormat, DecompressOptions } from './compression/index.js'

export { DEFAULT_PACK_LIMITS, DEFAULT_UNPACK_LIMITS } from './types.js'
export type { PackOptions, UnpackOptions } from './types.js'
