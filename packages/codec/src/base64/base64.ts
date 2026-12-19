import { EncodingError } from '../errors.js'

/** Standard Base64 alphabet (`RFC 4648`). */
const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

/** Reverse lookup used by the decoder. */
const BASE64_LOOKUP = (() => {
  const table = new Int16Array(128).fill(-1)
  for (let index = 0; index < BASE64_ALPHABET.length; index++) {
    table[BASE64_ALPHABET.charCodeAt(index)] = index
  }
  return table
})()

const PADDING = 0x3d

/** Throws a typed error for malformed Base64 input. */
function invalidBase64(message: string): never {
  throw new EncodingError(`Invalid Base64 input: ${message}`)
}

/**
 * Encodes bytes as standard Base64 with padding.
 *
 * Operates on bytes only: convert text to UTF-8 first.
 *
 * @param bytes - Bytes to encode.
 * @returns Base64 string, padded with `=`.
 * @example
 * ```ts
 * encodeBase64(new Uint8Array([0x66, 0x6f, 0x6f])) // 'Zm9v'
 * ```
 */
function encodeBase64(bytes: Uint8Array): string {
  const parts: Array<string> = []
  let index = 0

  for (; index + 2 < bytes.length; index += 3) {
    const chunk = (bytes[index] << 16) | (bytes[index + 1] << 8) | bytes[index + 2]
    parts.push(
      BASE64_ALPHABET[(chunk >> 18) & 0x3f] +
        BASE64_ALPHABET[(chunk >> 12) & 0x3f] +
        BASE64_ALPHABET[(chunk >> 6) & 0x3f] +
        BASE64_ALPHABET[chunk & 0x3f],
    )
  }

  const remaining = bytes.length - index

  if (remaining === 1) {
    const chunk = bytes[index] << 16
    parts.push(BASE64_ALPHABET[(chunk >> 18) & 0x3f] + BASE64_ALPHABET[(chunk >> 12) & 0x3f] + '==')
  } else if (remaining === 2) {
    const chunk = (bytes[index] << 16) | (bytes[index + 1] << 8)
    parts.push(
      BASE64_ALPHABET[(chunk >> 18) & 0x3f] +
        BASE64_ALPHABET[(chunk >> 12) & 0x3f] +
        BASE64_ALPHABET[(chunk >> 6) & 0x3f] +
        '=',
    )
  }

  return parts.join('')
}

/**
 * Decodes standard Base64, with or without padding.
 *
 * Rejects URL-safe characters (`-`, `_`), whitespace, invalid characters and
 * impossible lengths instead of repairing the input.
 *
 * @param value - Base64 string.
 * @returns Decoded bytes.
 * @throws {EncodingError} When the input is not valid Base64.
 */
function decodeBase64(value: string): Uint8Array {
  if (typeof value !== 'string') invalidBase64('expected a string')
  if (value.length === 0) return new Uint8Array(0)

  let end = value.length
  while (end > 0 && value.charCodeAt(end - 1) === PADDING) end--

  const padding = value.length - end
  const dataLength = end

  if (padding > 2) invalidBase64('too much padding')

  const remainder = dataLength % 4

  if (remainder === 1) invalidBase64('impossible length')
  if (padding > 0) {
    if (value.length % 4 !== 0) invalidBase64('padded input must be a multiple of 4 characters')
    if (remainder !== 2 && remainder !== 3) invalidBase64('unexpected padding')
  }

  const output = new Uint8Array(Math.floor((dataLength * 3) / 4))
  let outputIndex = 0

  for (let index = 0; index < dataLength; index += 4) {
    const first = readBase64Char(value, index)
    const second = readBase64Char(value, index + 1)
    const third = index + 2 < dataLength ? readBase64Char(value, index + 2) : 0
    const fourth = index + 3 < dataLength ? readBase64Char(value, index + 3) : 0

    const chunk = (first << 18) | (second << 12) | (third << 6) | fourth

    output[outputIndex++] = (chunk >> 16) & 0xff
    if (index + 2 < dataLength) output[outputIndex++] = (chunk >> 8) & 0xff
    if (index + 3 < dataLength) output[outputIndex++] = chunk & 0xff
  }

  return output
}

/** Reads and validates one Base64 character. */
function readBase64Char(value: string, index: number): number {
  const code = value.charCodeAt(index)
  const decoded = code < 128 ? BASE64_LOOKUP[code] : -1
  if (decoded < 0) invalidBase64(`unexpected character at index ${index}`)
  return decoded
}

export { encodeBase64, decodeBase64 }
