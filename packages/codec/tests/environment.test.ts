import { describe, expect, it, vi } from 'vitest'

describe('environment safety', () => {
  it('should import and use pure helpers without browser or stream globals', async () => {
    vi.resetModules()
    vi.stubGlobal('window', undefined)
    vi.stubGlobal('document', undefined)
    vi.stubGlobal('navigator', undefined)
    vi.stubGlobal('CompressionStream', undefined)
    vi.stubGlobal('DecompressionStream', undefined)
    vi.stubGlobal('ReadableStream', undefined)
    vi.stubGlobal('TextEncoder', undefined)
    vi.stubGlobal('TextDecoder', undefined)

    const codec = await import('../src/index.js')

    expect(typeof codec.pack).toBe('function')
    expect(typeof codec.unpack).toBe('function')
    expect(codec.encodeBase64(Uint8Array.of(0x66, 0x6f, 0x6f))).toBe('Zm9v')
    expect(codec.decodeBase64Url('Zm9v')).toEqual(Uint8Array.of(0x66, 0x6f, 0x6f))
    expect(codec.supportsCompressionFormat('deflate-raw')).toBe(false)
  })

  it('should only fail when a missing runtime API is actually needed', async () => {
    vi.resetModules()
    vi.stubGlobal('CompressionStream', undefined)
    vi.stubGlobal('TextEncoder', undefined)

    const codec = await import('../src/index.js')

    await expect(codec.compress(new Uint8Array(1))).rejects.toBeInstanceOf(
      codec.CompressionUnsupportedError,
    )
    await expect(codec.pack({ ok: true })).rejects.toBeInstanceOf(codec.SerializationError)
  })

  it('should expose the documented default limits', async () => {
    const { DEFAULT_PACK_LIMITS, DEFAULT_UNPACK_LIMITS, DEFAULT_COMPRESSION_FORMAT } =
      await import('../src/index.js')

    expect(DEFAULT_COMPRESSION_FORMAT).toBe('deflate-raw')
    expect(DEFAULT_PACK_LIMITS).toEqual({
      maxInputBytes: 1024 * 1024,
      maxOutputBytes: 2 * 1024 * 1024,
    })
    expect(DEFAULT_UNPACK_LIMITS).toEqual({
      maxInputBytes: 2 * 1024 * 1024,
      maxOutputBytes: 8 * 1024 * 1024,
    })
  })
})
