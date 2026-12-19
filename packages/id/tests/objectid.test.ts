import { describe, expect, it } from 'vitest'
import { isObjectId, objectId, parseObjectId } from '../index.js'

describe('objectId', () => {
  it('is 24 lowercase hex characters', () => {
    const id = objectId()
    expect(id).toHaveLength(24)
    expect(id).toMatch(/^[0-9a-f]{24}$/)
  })

  it('embeds its creation time with second precision', () => {
    const before = Math.floor(Date.now() / 1000)
    const id = objectId()
    const after = Math.floor(Date.now() / 1000)

    const seconds = Math.floor(parseObjectId(id).getTime() / 1000)
    expect(seconds).toBeGreaterThanOrEqual(before)
    expect(seconds).toBeLessThanOrEqual(after)
  })

  it('never collides over many draws', () => {
    const ids = new Set(Array.from({ length: 10000 }, () => objectId()))
    expect(ids.size).toBe(10000)
  })
})

describe('isObjectId', () => {
  it('accepts 24 lowercase hex characters', () => {
    expect(isObjectId('507f1f77bcf86cd799439011')).toBe(true)
    expect(isObjectId(objectId())).toBe(true)
  })

  it('rejects bad length, case and characters', () => {
    expect(isObjectId('507f1f77bcf86cd79943901')).toBe(false)
    expect(isObjectId('507f1f77bcf86cd7994390111')).toBe(false)
    expect(isObjectId('507F1F77BCF86CD799439011')).toBe(false)
    expect(isObjectId('507f1f77bcf86cd7994390zz')).toBe(false)
    expect(isObjectId(42)).toBe(false)
  })
})

describe('parseObjectId', () => {
  it('decodes the embedded timestamp', () => {
    expect(parseObjectId('507f1f77bcf86cd799439011').getTime()).toBe(0x507f1f77 * 1000)
  })

  it('throws on invalid input', () => {
    expect(() => parseObjectId('nope')).toThrow(TypeError)
    expect(() => parseObjectId('507f1f77bcf86cd79943901')).toThrow(TypeError)
  })
})
