import { describe, expect, it } from 'vitest'
import {
  CodecError,
  compress,
  CompressionError,
  decodeBase64Url,
  decompress,
  deserializeJson,
  encodeBase64Url,
  EncodingError,
  pack,
  PayloadTooLargeError,
  SerializationError,
  unpack,
} from '../src/index.js'

const SAMPLE = {
  theme: 'dark',
  language: 'es',
  tags: ['a', 'b', 'c'],
  nested: { enabled: true, count: 3 },
  text: 'Hola, mundo 🌍 — ñandú',
}

describe('pack / unpack', () => {
  it('should round-trip representative values', async () => {
    const encoded = await pack(SAMPLE)

    expect(typeof encoded).toBe('string')
    await expect(unpack<typeof SAMPLE>(encoded)).resolves.toEqual(SAMPLE)
  })

  it.each([
    ['null', null],
    ['number', 42],
    ['string', 'text'],
    ['array', [1, 2, 3]],
    ['boolean', false],
  ])('should round-trip %s values', async (_label, value) => {
    await expect(unpack(await pack(value))).resolves.toEqual(value)
  })

  it('should produce URL-safe Base64URL without padding', async () => {
    const encoded = await pack(SAMPLE)

    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(encoded).not.toContain('+')
    expect(encoded).not.toContain('/')
    expect(encoded).not.toContain('=')
  })

  it('should use deflate-raw by default', async () => {
    const encoded = await pack(SAMPLE)
    const compressed = decodeBase64Url(encoded)

    const bytes = await decompress(compressed, 'deflate-raw')
    expect(deserializeJson(bytes)).toEqual(SAMPLE)
  })

  it('should require matching compression options for non-default formats', async () => {
    const encoded = await pack(SAMPLE, { compression: 'gzip' })

    await expect(unpack(encoded, { compression: 'gzip' })).resolves.toEqual(SAMPLE)
    await expect(unpack(encoded)).rejects.toBeInstanceOf(CompressionError)
  })

  it('should accept padded Base64URL input', async () => {
    const compressed = await compress(new TextEncoder().encode(JSON.stringify(SAMPLE)))
    const padded = encodeBase64Url(compressed, { omitPadding: false })

    await expect(unpack(padded)).resolves.toEqual(SAMPLE)
  })

  it('should reject invalid Base64URL', async () => {
    await expect(unpack('not base64!')).rejects.toBeInstanceOf(EncodingError)
    await expect(unpack('abc+def')).rejects.toBeInstanceOf(EncodingError)
  })

  it('should reject valid Base64URL that is not compressed data', async () => {
    const encoded = encodeBase64Url(new TextEncoder().encode('plain text'))

    await expect(unpack(encoded)).rejects.toBeInstanceOf(CompressionError)
  })

  it('should reject malformed JSON after decompression', async () => {
    const encoded = encodeBase64Url(await compress(new TextEncoder().encode('{')))

    await expect(unpack(encoded)).rejects.toBeInstanceOf(SerializationError)
  })

  it('should reject invalid UTF-8 after decompression', async () => {
    const encoded = encodeBase64Url(await compress(Uint8Array.of(0xff)))

    await expect(unpack(encoded)).rejects.toBeInstanceOf(SerializationError)
  })

  it('should reject unserializable values', async () => {
    await expect(pack(undefined)).rejects.toBeInstanceOf(SerializationError)
    await expect(pack(() => undefined)).rejects.toBeInstanceOf(SerializationError)
  })

  it('should enforce pack input and output limits', async () => {
    await expect(pack(SAMPLE, { maxInputBytes: 4 })).rejects.toBeInstanceOf(PayloadTooLargeError)
    await expect(pack(SAMPLE, { maxOutputBytes: 0 })).rejects.toBeInstanceOf(PayloadTooLargeError)
  })

  it('should enforce unpack input and output limits', async () => {
    const encoded = await pack(SAMPLE)

    await expect(unpack(encoded, { maxInputBytes: 0 })).rejects.toBeInstanceOf(PayloadTooLargeError)

    const large = await pack({ text: 'x'.repeat(64 * 1024) })
    await expect(unpack(large, { maxOutputBytes: 128 })).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    )
  })

  it('should validate limit options', async () => {
    await expect(pack(SAMPLE, { maxInputBytes: -1 })).rejects.toBeInstanceOf(CodecError)
    await expect(unpack('', { maxOutputBytes: 2.5 })).rejects.toBeInstanceOf(CodecError)
  })

  it('should preserve causes on malformed JSON', async () => {
    const encoded = encodeBase64Url(await compress(new TextEncoder().encode('{')))

    const error = await unpack(encoded).catch((value: unknown) => value)

    expect(error).toBeInstanceOf(SerializationError)
    expect((error as SerializationError).cause).toBeInstanceOf(SyntaxError)
  })
})
