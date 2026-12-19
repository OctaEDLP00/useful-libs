import { describe, expect, it } from 'vitest'
import {
  decodeBase64,
  decodeBase64Url,
  encodeBase64,
  encodeBase64Url,
  EncodingError,
} from '../src/index.js'

/** Converts ASCII text to bytes for Base64 vectors. */
function ascii(text: string): Uint8Array {
  return new TextEncoder().encode(text)
}

/** Converts bytes back to ASCII for assertions. */
function toAscii(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes)
}

describe('Base64', () => {
  it.each([
    ['', ''],
    ['f', 'Zg=='],
    ['fo', 'Zm8='],
    ['foo', 'Zm9v'],
    ['foob', 'Zm9vYg=='],
    ['fooba', 'Zm9vYmE='],
    ['foobar', 'Zm9vYmFy'],
  ])('should match RFC 4648 vectors for %j', (text, expected) => {
    expect(encodeBase64(ascii(text))).toBe(expected)
    expect(toAscii(decodeBase64(expected))).toBe(text)
  })

  it('should preserve every byte value', () => {
    const bytes = new Uint8Array(256)
    for (let index = 0; index < bytes.length; index++) bytes[index] = index

    expect(decodeBase64(encodeBase64(bytes))).toEqual(bytes)
  })

  it('should handle zero and 0xff bytes', () => {
    expect(encodeBase64(Uint8Array.of(0x00))).toBe('AA==')
    expect(encodeBase64(Uint8Array.of(0xff))).toBe('/w==')
    expect(decodeBase64('AA==')).toEqual(Uint8Array.of(0x00))
    expect(decodeBase64('/w==')).toEqual(Uint8Array.of(0xff))
  })

  it('should accept unpadded input', () => {
    expect(toAscii(decodeBase64('Zg'))).toBe('f')
    expect(toAscii(decodeBase64('Zm8'))).toBe('fo')
  })

  it('should reject invalid characters', () => {
    expect(() => decodeBase64('Zm9v$')).toThrow(EncodingError)
    expect(() => decodeBase64('Zm9v*')).toThrow(EncodingError)
    expect(() => decodeBase64('Zm9v-')).toThrow(EncodingError)
    expect(() => decodeBase64('Zm9v_')).toThrow(EncodingError)
    expect(() => decodeBase64(' Zm9v')).toThrow(EncodingError)
    expect(() => decodeBase64('Zm 9v')).toThrow(EncodingError)
    expect(() => decodeBase64('ñ')).toThrow(EncodingError)
  })

  it('should reject impossible lengths and misplaced padding', () => {
    expect(() => decodeBase64('A')).toThrow(EncodingError)
    expect(() => decodeBase64('AAAAA')).toThrow(EncodingError)
    expect(() => decodeBase64('Zg=')).toThrow(EncodingError)
    expect(() => decodeBase64('Zg===')).toThrow(EncodingError)
    expect(() => decodeBase64('Zg==Zg==')).toThrow(EncodingError)
    expect(() => decodeBase64('====')).toThrow(EncodingError)
  })

  it('should round-trip a large input without spreading arguments', () => {
    const bytes = new Uint8Array(256 * 1024)
    for (let index = 0; index < bytes.length; index++) bytes[index] = index % 251

    const encoded = encodeBase64(bytes)
    expect(encoded.length).toBeGreaterThan(bytes.length)
    expect(decodeBase64(encoded)).toEqual(bytes)
  })

  it('should satisfy decode(encode(bytes)) for arbitrary lengths', () => {
    for (let length = 0; length < 64; length++) {
      const bytes = new Uint8Array(length)
      for (let index = 0; index < length; index++) bytes[index] = (index * 37 + length) & 0xff
      expect(decodeBase64(encodeBase64(bytes))).toEqual(bytes)
    }
  })
})

describe('Base64URL', () => {
  it('should substitute URL-safe characters', () => {
    // 0xfb 0xff encodes as '+/8=' in standard Base64.
    expect(encodeBase64(Uint8Array.of(0xfb, 0xff))).toBe('+/8=')
    expect(encodeBase64Url(Uint8Array.of(0xfb, 0xff))).toBe('-_8')
    expect(decodeBase64Url('-_8')).toEqual(Uint8Array.of(0xfb, 0xff))
  })

  it('should omit padding by default and keep it on request', () => {
    expect(encodeBase64Url(Uint8Array.of(0x66))).toBe('Zg')
    expect(encodeBase64Url(Uint8Array.of(0x66), { omitPadding: false })).toBe('Zg==')
    expect(encodeBase64Url(Uint8Array.of(0x66, 0x6f))).toBe('Zm8')
    expect(encodeBase64Url(Uint8Array.of(0x66, 0x6f), { omitPadding: false })).toBe('Zm8=')
  })

  it('should decode padded and unpadded input', () => {
    expect(decodeBase64Url('Zg==')).toEqual(Uint8Array.of(0x66))
    expect(decodeBase64Url('Zg')).toEqual(Uint8Array.of(0x66))
    expect(decodeBase64Url('')).toEqual(new Uint8Array(0))
  })

  it('should reject standard Base64 and malformed input', () => {
    expect(() => decodeBase64Url('+/8')).toThrow(EncodingError)
    expect(() => decodeBase64Url('Zm9v+')).toThrow(EncodingError)
    expect(() => decodeBase64Url('Zm9v/')).toThrow(EncodingError)
    expect(() => decodeBase64Url('Zm 9v')).toThrow(EncodingError)
    expect(() => decodeBase64Url('Zm9v$')).toThrow(EncodingError)
    expect(() => decodeBase64Url('Zg=')).toThrow(EncodingError)
    expect(() => decodeBase64Url('A')).toThrow(EncodingError)
  })

  it('should round-trip arbitrary bytes', () => {
    for (let length = 0; length < 128; length++) {
      const bytes = new Uint8Array(length)
      for (let index = 0; index < length; index++) bytes[index] = (index * 97 + 13) & 0xff
      expect(decodeBase64Url(encodeBase64Url(bytes))).toEqual(bytes)
    }
  })
})
