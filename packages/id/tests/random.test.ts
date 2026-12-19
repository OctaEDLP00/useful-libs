import { afterEach, describe, expect, it, vi } from 'vitest'
import { randomId, uuid, uuid7, isUuid } from '../index.js'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

// The 48-bit timestamp spans the first group plus the first half of the
// second one (`8-4-…`), skipping the hyphen at index 8.
const uuid7Ms = (id: string): number => parseInt(id.slice(0, 8) + id.slice(9, 13), 16)

describe('randomId', () => {
  it('defaults to 21 URL-safe characters', () => {
    const id = randomId()
    expect(id).toHaveLength(21)
    expect(id).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('honours a custom size', () => {
    expect(randomId(8)).toHaveLength(8)
    expect(randomId(1)).toHaveLength(1)
    expect(randomId(64)).toHaveLength(64)
  })

  it('only uses the given alphabet', () => {
    expect(randomId(64, 'abc')).toMatch(/^[abc]+$/)
    expect(randomId(32, '0123456789')).toMatch(/^[0-9]+$/)
  })

  it('never collides over many draws', () => {
    const ids = new Set(Array.from({ length: 10000 }, () => randomId()))
    expect(ids.size).toBe(10000)
  })

  it('validates size and alphabet', () => {
    expect(() => randomId(0)).toThrow(RangeError)
    expect(() => randomId(-3)).toThrow(RangeError)
    expect(() => randomId(2.5)).toThrow(RangeError)
    expect(() => randomId(8, 'a')).toThrow(RangeError)
    expect(() => randomId(8, 'x'.repeat(257))).toThrow(RangeError)
  })
})

describe('uuid', () => {
  it('generates RFC 9562 version 4 UUIDs', () => {
    const id = uuid()
    expect(id).toHaveLength(36)
    expect(id).toMatch(UUID_V4)
  })

  it('never collides over many draws', () => {
    const ids = new Set(Array.from({ length: 10000 }, () => uuid()))
    expect(ids.size).toBe(10000)
  })
})

// NOTE: the fake-time cases run first on purpose — `uuid7` keeps module-level
// monotonic state, so no real timestamp should touch it before them.
describe('uuid7 (monotonic)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('stays monotonic within a frozen millisecond', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2024-06-01T00:00:00.000Z'))

    const ids = Array.from({ length: 500 }, () => uuid7())

    expect(new Set(ids).size).toBe(500)
    for (let i = 1; i < ids.length; i++) expect(ids[i] > ids[i - 1]).toBe(true)
  })

  it('keeps counting forward when the clock rolls back', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2024-06-01T00:00:00.000Z'))
    const first = uuid7()

    vi.setSystemTime(new Date('2024-05-31T23:59:59.000Z'))
    const second = uuid7()

    expect(second > first).toBe(true)
    expect(uuid7Ms(second)).toBe(Date.parse('2024-06-01T00:00:00.000Z'))
  })
})

describe('uuid7', () => {
  it('generates RFC 9562 version 7 UUIDs', () => {
    const id = uuid7()
    expect(id).toHaveLength(36)
    expect(id).toMatch(UUID_V7)
    expect(isUuid(id)).toBe(true)
  })

  it('embeds the creation timestamp with millisecond precision', () => {
    const before = Date.now()
    const id = uuid7()
    const after = Date.now()

    const ms = uuid7Ms(id)
    expect(ms).toBeGreaterThanOrEqual(before)
    expect(ms).toBeLessThanOrEqual(after)
  })

  it('sorts chronologically as a plain string', () => {
    const ids = Array.from({ length: 100 }, () => uuid7())
    expect([...ids].sort()).toEqual(ids)
  })

  it('never collides over many draws', () => {
    const ids = new Set(Array.from({ length: 10000 }, () => uuid7()))
    expect(ids.size).toBe(10000)
  })
})

describe('isUuid', () => {
  it('accepts RFC 9562 versions 1-8 with the correct variant', () => {
    expect(isUuid(uuid())).toBe(true)
    expect(isUuid(uuid7())).toBe(true)
    expect(isUuid('9f8c8d22-3a1e-1b8a-9c3d-1f2e3d4c5b6a')).toBe(true)
    expect(isUuid('9f8c8d22-3a1e-6b8a-9c3d-1f2e3d4c5b6a')).toBe(true)
    expect(isUuid('9f8c8d22-3a1e-8b8a-9c3d-1f2e3d4c5b6a')).toBe(true)
  })

  it('rejects junk, bad versions and bad variants', () => {
    expect(isUuid('not-a-uuid')).toBe(false)
    expect(isUuid('9f8c8d223a1e4b8a9c3d1f2e3d4c5b6a')).toBe(false)
    expect(isUuid('9f8c8d22-3a1e-0b8a-9c3d-1f2e3d4c5b6a')).toBe(false)
    expect(isUuid('9f8c8d22-3a1e-9b8a-9c3d-1f2e3d4c5b6a')).toBe(false)
    expect(isUuid('9f8c8d22-3a1e-4b8a-1c3d-1f2e3d4c5b6a')).toBe(false)
    expect(isUuid(42)).toBe(false)
    expect(isUuid(null)).toBe(false)
  })
})
