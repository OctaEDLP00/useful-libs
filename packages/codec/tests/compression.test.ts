import { describe, expect, it, vi } from 'vitest'
import {
  CodecError,
  compress,
  CompressionError,
  CompressionUnsupportedError,
  decompress,
  PayloadTooLargeError,
  supportsCompressionFormat,
} from '../src/index.js'
import type { CompressionFormat } from '../src/index.js'

const FORMATS: readonly CompressionFormat[] = ['deflate-raw', 'deflate', 'gzip']

/** Deterministic pseudo-random bytes (incompressible enough for tests). */
function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  let seed = 0x9e3779b9
  for (let index = 0; index < length; index++) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    bytes[index] = seed & 0xff
  }
  return bytes
}

describe('compress / decompress', () => {
  it.each(FORMATS)('should round-trip %s data', async format => {
    const bytes = new TextEncoder().encode('Hola, mundo 🌍 — '.repeat(50))

    const compressed = await compress(bytes, format)
    const restored = await decompress(compressed, format)

    expect(restored).toEqual(bytes)
  })

  it.each(FORMATS)('should round-trip empty and binary payloads with %s', async format => {
    const empty = new Uint8Array(0)
    expect(await decompress(await compress(empty, format), format)).toEqual(empty)

    const bytes = randomBytes(4096)
    expect(await decompress(await compress(bytes, format), format)).toEqual(bytes)
  })

  it('should compress repetitive data', async () => {
    const bytes = new Uint8Array(64 * 1024).fill(0x41)
    const compressed = await compress(bytes)

    expect(compressed.byteLength).toBeLessThan(bytes.byteLength)
    expect(await decompress(compressed)).toEqual(bytes)
  })

  it('should reject unknown formats without calling the platform', async () => {
    await expect(compress(new Uint8Array(1), 'brotli' as CompressionFormat)).rejects.toBeInstanceOf(
      CompressionUnsupportedError,
    )
    await expect(
      decompress(new Uint8Array(1), 'brotli' as CompressionFormat),
    ).rejects.toBeInstanceOf(CompressionUnsupportedError)
  })

  it('should report a missing CompressionStream global', async () => {
    vi.stubGlobal('CompressionStream', undefined)

    await expect(compress(new Uint8Array(1))).rejects.toBeInstanceOf(CompressionUnsupportedError)
  })

  it('should report a missing DecompressionStream global', async () => {
    vi.stubGlobal('DecompressionStream', undefined)

    await expect(decompress(new Uint8Array(1))).rejects.toBeInstanceOf(CompressionUnsupportedError)
  })

  it('should report a missing ReadableStream global', async () => {
    vi.stubGlobal('ReadableStream', undefined)

    await expect(compress(new Uint8Array(1))).rejects.toBeInstanceOf(CompressionUnsupportedError)
  })

  it('should map constructor TypeErrors to CompressionUnsupportedError', async () => {
    class UnsupportedStream {
      constructor() {
        throw new TypeError('Unsupported compression format')
      }
    }
    vi.stubGlobal('CompressionStream', UnsupportedStream)

    await expect(compress(new Uint8Array(1))).rejects.toBeInstanceOf(CompressionUnsupportedError)
  })

  it.each(FORMATS)('should report %s as supported when the runtime accepts it', format => {
    expect(supportsCompressionFormat(format)).toBe(true)
  })

  it('should report no support when CompressionStream is missing', () => {
    vi.stubGlobal('CompressionStream', undefined)

    expect(supportsCompressionFormat('deflate-raw')).toBe(false)
  })

  it('should report no support when the constructor rejects the format', () => {
    class UnsupportedStream {
      constructor() {
        throw new TypeError('Unsupported compression format')
      }
    }
    vi.stubGlobal('CompressionStream', UnsupportedStream)

    expect(supportsCompressionFormat('deflate-raw')).toBe(false)
  })

  it('should reject unknown format names in the capability check', () => {
    expect(() => supportsCompressionFormat('brotli' as CompressionFormat)).toThrow(
      CompressionUnsupportedError,
    )
  })

  it('should reject malformed compressed input with the stream cause', async () => {
    const error = await decompress(Uint8Array.of(1, 2, 3, 4)).catch((value: unknown) => value)

    expect(error).toBeInstanceOf(CompressionError)
    expect((error as CompressionError).cause).toBeDefined()
  })

  it('should not substitute the compression format', async () => {
    const bytes = new TextEncoder().encode('payload')
    const compressed = await compress(bytes, 'gzip')

    await expect(decompress(compressed, 'deflate-raw')).rejects.toBeInstanceOf(CompressionError)
  })

  it('should enforce maxOutputBytes while decompressing', async () => {
    const bytes = new Uint8Array(256 * 1024).fill(0x41)
    const compressed = await compress(bytes)

    await expect(
      decompress(compressed, 'deflate-raw', { maxOutputBytes: 1024 }),
    ).rejects.toBeInstanceOf(PayloadTooLargeError)
  })

  it('should allow output exactly at the limit', async () => {
    const bytes = new TextEncoder().encode('12345')
    const compressed = await compress(bytes)

    await expect(
      decompress(compressed, 'deflate-raw', { maxOutputBytes: bytes.byteLength }),
    ).resolves.toEqual(bytes)
  })

  it('should validate limit options', async () => {
    await expect(
      decompress(new Uint8Array(0), 'deflate-raw', { maxOutputBytes: -1 }),
    ).rejects.toBeInstanceOf(CodecError)
    await expect(
      decompress(new Uint8Array(0), 'deflate-raw', { maxOutputBytes: 1.5 }),
    ).rejects.toBeInstanceOf(CodecError)
  })

  it('should keep working after a limit abort', async () => {
    const bytes = new Uint8Array(64 * 1024).fill(0x42)
    const compressed = await compress(bytes)

    await expect(
      decompress(compressed, 'deflate-raw', { maxOutputBytes: 16 }),
    ).rejects.toBeInstanceOf(PayloadTooLargeError)

    await expect(decompress(compressed)).resolves.toEqual(bytes)
  })
})
