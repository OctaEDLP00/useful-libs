import { describe, expect, it } from 'vitest'
import {
  CodecError,
  CompressionError,
  CompressionUnsupportedError,
  EncodingError,
  PayloadTooLargeError,
  SerializationError,
} from '../src/index.js'

const ERROR_CLASSES = [
  [CodecError, 'CodecError', 'Codec operation failed'],
  [
    CompressionUnsupportedError,
    'CompressionUnsupportedError',
    'Compression format is not supported',
  ],
  [CompressionError, 'CompressionError', 'Failed to process compressed data'],
  [EncodingError, 'EncodingError', 'Failed to encode or decode data'],
  [SerializationError, 'SerializationError', 'Failed to serialize or deserialize data'],
  [PayloadTooLargeError, 'PayloadTooLargeError', 'Payload exceeds the configured size limit'],
] as const

describe('errors', () => {
  it.each(ERROR_CLASSES)('should expose stable names and defaults', (ErrorClass, name, message) => {
    const error = new ErrorClass()

    expect(error).toBeInstanceOf(Error)
    expect(error).toBeInstanceOf(CodecError)
    expect(error.name).toBe(name)
    expect(error.message).toBe(message)
  })

  it('should preserve custom messages', () => {
    expect(new EncodingError('custom').message).toBe('custom')
  })

  it('should preserve the original cause', () => {
    const cause = new Error('original')
    const error = new CodecError('wrapped', { cause })

    expect(error.cause).toBe(cause)
  })

  it('should keep subclass identity through instanceof checks', () => {
    expect(new CompressionUnsupportedError()).toBeInstanceOf(CodecError)
    expect(new CompressionError()).toBeInstanceOf(CodecError)
    expect(new EncodingError()).toBeInstanceOf(CodecError)
    expect(new SerializationError()).toBeInstanceOf(CodecError)
    expect(new PayloadTooLargeError()).toBeInstanceOf(CodecError)
  })
})
