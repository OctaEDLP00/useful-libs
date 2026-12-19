import { afterEach, describe, expect, it, vi } from 'vitest'
import { isUlid, parseUlid, ulid } from '../index.js'

afterEach(() => {
  vi.useRealTimers()
})

// NOTE: the fake-time cases run first on purpose — `ulid` keeps module-level
// monotonic state, so no real timestamp should touch it before them.
describe('ulid (monotonic)', () => {
  it('stays monotonic within a frozen millisecond', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2024-06-01T00:00:00.000Z'))

    const ids = Array.from({ length: 500 }, () => ulid())

    expect(new Set(ids).size).toBe(500)
    for (let i = 1; i < ids.length; i++) expect(ids[i] > ids[i - 1]).toBe(true)

    const frozen = Date.parse('2024-06-01T00:00:00.000Z')
    expect(ids.every(id => parseUlid(id).getTime() === frozen)).toBe(true)
  })

  it('keeps counting forward when the clock rolls back', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2024-06-01T00:00:00.000Z'))
    const first = ulid()

    vi.setSystemTime(new Date('2024-05-31T23:59:59.000Z'))
    const second = ulid()

    expect(second > first).toBe(true)
    expect(parseUlid(second).getTime()).toBe(Date.parse('2024-06-01T00:00:00.000Z'))
  })
})

describe('ulid', () => {
  it('is a 26-character Crockford base32 string', () => {
    const id = ulid()
    expect(id).toHaveLength(26)
    expect(id).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/)
  })

  it('encodes the current timestamp', () => {
    const before = Date.now()
    const id = ulid()
    const after = Date.now()

    const time = parseUlid(id).getTime()
    expect(time).toBeGreaterThanOrEqual(before)
    expect(time).toBeLessThanOrEqual(after)
  })
})

describe('isUlid', () => {
  it('accepts canonical ULIDs', () => {
    expect(isUlid(ulid())).toBe(true)
    expect(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAV')).toBe(true)
  })

  it('rejects wrong length, lowercase and excluded letters', () => {
    expect(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FA')).toBe(false)
    expect(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAVI')).toBe(false)
    expect(isUlid('01arz3ndektsv4rrffq69g5fav')).toBe(false)
    expect(isUlid(42)).toBe(false)
  })
})

describe('parseUlid', () => {
  it('throws on invalid input', () => {
    expect(() => parseUlid('nope')).toThrow(TypeError)
    expect(() => parseUlid('01arz3ndektsv4rrffq69g5fav')).toThrow(TypeError)
    expect(() => parseUlid('01ARZ3NDEKTSV4RRFFQ69G5FA')).toThrow(TypeError)
  })
})
