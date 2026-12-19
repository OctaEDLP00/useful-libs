import { describe, it, expect } from 'vitest'
import { deepEqual } from '../index.js'

describe('deepEqual', () => {
  it('returns true for identical primitives', () => {
    expect(deepEqual(1, 1)).toBe(true)
    expect(deepEqual('abc', 'abc')).toBe(true)
    expect(deepEqual(true, true)).toBe(true)
  })

  it('returns false for different primitives', () => {
    expect(deepEqual(1, 2)).toBe(false)
    expect(deepEqual(1, '1')).toBe(false)
    expect(deepEqual(null, undefined)).toBe(false)
  })

  it('handles null and undefined', () => {
    expect(deepEqual(null, null)).toBe(true)
    expect(deepEqual(undefined, undefined)).toBe(true)
    expect(deepEqual(null, undefined)).toBe(false)
  })

  it('compares flat objects', () => {
    expect(deepEqual({ a: 1 }, { a: 1 })).toBe(true)
    expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false)
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false)
  })

  it('compares nested objects regardless of key order', () => {
    expect(deepEqual({ a: 1, b: { c: 2 } }, { b: { c: 2 }, a: 1 })).toBe(true)
    expect(deepEqual({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 3 } })).toBe(false)
  })

  it('compares arrays', () => {
    expect(deepEqual([1, 2, 3], [1, 2, 3])).toBe(true)
    expect(deepEqual([1, 2, 3], [1, 2])).toBe(false)
    expect(deepEqual([1, 2, 3], [3, 2, 1])).toBe(false)
  })

  it('handles nested arrays in objects', () => {
    expect(deepEqual({ list: [1, 2, { x: 1 }] }, { list: [1, 2, { x: 1 }] })).toBe(true)
    expect(deepEqual({ list: [1, 2, { x: 1 }] }, { list: [1, 2, { x: 2 }] })).toBe(false)
  })

  it('compares Dates', () => {
    expect(deepEqual(new Date(2024, 0, 1), new Date(2024, 0, 1))).toBe(true)
    expect(deepEqual(new Date(2024, 0, 1), new Date(2024, 0, 2))).toBe(false)
  })

  it('compares RegExps', () => {
    expect(deepEqual(/abc/, /abc/)).toBe(true)
    expect(deepEqual(/abc/g, /abc/i)).toBe(false)
  })

  it('handles mixed types at root', () => {
    expect(deepEqual({}, [])).toBe(false)
    expect(deepEqual([], {})).toBe(false)
  })
})
