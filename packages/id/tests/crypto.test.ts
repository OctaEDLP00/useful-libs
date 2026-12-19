import { afterEach, describe, expect, it, vi } from 'vitest'
import { randomId } from '../index.js'
import { randomBytes } from '../src/crypto.js'

// `array.fill(65)` → 65 % 64 = 1 → 'B' with the default alphabet.
const fakeWebCrypto = () =>
  vi.fn((array: Uint8Array) => {
    array.fill(65)
    return array
  })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('randomBytes CSPRNG resolution', () => {
  it('prefers node:crypto over Web Crypto in Node.js', () => {
    const getRandomValues = fakeWebCrypto()
    vi.stubGlobal('crypto', { getRandomValues })

    const first = randomId(21)

    expect(getRandomValues).not.toHaveBeenCalled()
    expect(first).not.toBe('B'.repeat(21))
    expect(first).not.toBe(randomId(21))
  })

  it('falls back to Web Crypto when node:crypto is unavailable (web-like env)', () => {
    const getRandomValues = fakeWebCrypto()
    vi.stubGlobal('process', undefined)
    vi.stubGlobal('crypto', { getRandomValues })

    expect(randomId(6)).toBe('BBBBBB')
    expect(getRandomValues).toHaveBeenCalledTimes(1)
  })

  it('still produces random bytes when Web Crypto is missing', () => {
    vi.stubGlobal('crypto', undefined)

    const bytes = randomBytes(16)

    expect(bytes).toHaveLength(16)
    expect(bytes.some(byte => byte !== 0)).toBe(true)
  })

  it('throws a clear CSPRNG error when no source is available', () => {
    vi.stubGlobal('process', undefined)
    vi.stubGlobal('crypto', undefined)

    expect(() => randomBytes(8)).toThrow(/CSPRNG/)
  })
})
