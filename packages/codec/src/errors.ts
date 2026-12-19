/** Options accepted by every codec error. */
type CodecErrorOptions = ErrorOptions

/** Base class for every error thrown by the package. */
class CodecError extends Error {
  constructor(message = 'Codec operation failed', options: CodecErrorOptions = {}) {
    super(message, options)
    this.name = 'CodecError'
  }
}

/** Thrown when the runtime cannot construct the requested compression format. */
class CompressionUnsupportedError extends CodecError {
  constructor(message = 'Compression format is not supported', options?: CodecErrorOptions) {
    super(message, options)
    this.name = 'CompressionUnsupportedError'
  }
}

/** Thrown when compressing or decompressing data fails. */
class CompressionError extends CodecError {
  constructor(message = 'Failed to process compressed data', options?: CodecErrorOptions) {
    super(message, options)
    this.name = 'CompressionError'
  }
}

/** Thrown when Base64, Base64URL or UTF-8 encoding/decoding fails. */
class EncodingError extends CodecError {
  constructor(message = 'Failed to encode or decode data', options?: CodecErrorOptions) {
    super(message, options)
    this.name = 'EncodingError'
  }
}

/** Thrown when JSON serialization or deserialization fails. */
class SerializationError extends CodecError {
  constructor(message = 'Failed to serialize or deserialize data', options?: CodecErrorOptions) {
    super(message, options)
    this.name = 'SerializationError'
  }
}

/** Thrown when a payload exceeds a configured size limit. */
class PayloadTooLargeError extends CodecError {
  constructor(message = 'Payload exceeds the configured size limit', options?: CodecErrorOptions) {
    super(message, options)
    this.name = 'PayloadTooLargeError'
  }
}

export {
  CodecError,
  CompressionUnsupportedError,
  CompressionError,
  EncodingError,
  SerializationError,
  PayloadTooLargeError,
}
export type { CodecErrorOptions }
