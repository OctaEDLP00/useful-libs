import { EncodingError } from '../errors.js'
import { decodeBase64, encodeBase64 } from './base64.js'

/** Options for {@link encodeBase64Url}. */
interface Base64UrlEncodeOptions {
  /**
   * Remove trailing `=` padding. @default true
   */
  readonly omitPadding?: boolean
}

/**
 * Encodes bytes as Base64URL (`+` → `-`, `/` → `_`).
 *
 * Padding is omitted by default, which is the format used by `pack()`.
 *
 * @param bytes - Bytes to encode.
 * @param options - Padding behavior.
 * @example
 * ```ts
 * encodeBase64Url(new Uint8Array([0xfb, 0xff])) // '-_8'
 * ```
 */
function encodeBase64Url(bytes: Uint8Array, options: Base64UrlEncodeOptions = {}): string {
  const base64 = encodeBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_')
  return options.omitPadding === false ? base64 : base64.replace(/=+$/, '')
}

/**
 * Decodes Base64URL, accepting padded and unpadded input.
 *
 * Standard Base64 characters (`+`, `/`) and whitespace are rejected.
 *
 * @param value - Base64URL string.
 * @returns Decoded bytes.
 * @throws {EncodingError} When the input is not valid Base64URL.
 */
function decodeBase64Url(value: string): Uint8Array {
  if (typeof value !== 'string') {
    throw new EncodingError('Invalid Base64URL input: expected a string')
  }

  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)
    const valid =
      (code >= 0x41 && code <= 0x5a) || // A-Z
      (code >= 0x61 && code <= 0x7a) || // a-z
      (code >= 0x30 && code <= 0x39) || // 0-9
      code === 0x2d || // -
      code === 0x5f || // _
      code === 0x3d // =

    if (!valid) {
      throw new EncodingError(`Invalid Base64URL input: unexpected character at index ${index}`)
    }
  }

  return decodeBase64(value.replace(/-/g, '+').replace(/_/g, '/'))
}

export { encodeBase64Url, decodeBase64Url }
export type { Base64UrlEncodeOptions }
