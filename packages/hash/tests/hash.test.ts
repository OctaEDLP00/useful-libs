import { describe, it, expect } from 'vitest'
import { hash, sha1, sha256 } from '../index.js'

describe('hash', () => {
  it('should digest strings as UTF-8 hex (SHA-256 by default)', async () => {
    expect(await hash('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
    expect(await hash('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('should support SHA-1/384/512', async () => {
    expect(await hash('abc', 'SHA-1')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d')
    expect(await hash('abc', 'SHA-384')).toBe(
      'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7',
    )
    expect(await hash('abc', 'SHA-512')).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    )
  })

  it('should accept Uint8Array input', async () => {
    expect(await hash(new Uint8Array([97, 98, 99]))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('should reject unknown algorithms', async () => {
    await expect(hash('abc', 'MD5' as never)).rejects.toThrow()
  })
})

describe('sha1 / sha256', () => {
  it('should shortcut the matching algorithm', async () => {
    expect(await sha1('abc')).toBe(await hash('abc', 'SHA-1'))
    expect(await sha256('abc')).toBe(await hash('abc', 'SHA-256'))
  })
})
