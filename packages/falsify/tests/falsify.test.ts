import { describe, it, expect } from 'vitest'
import { isFalsy } from '../index.js'

describe('isFalsy', () => {
  it('should return Falsy for null', () => {
    expect(isFalsy(null)).toBe('Falsy')
  })

  it('should return Falsy for undefined', () => {
    expect(isFalsy(undefined)).toBe('Falsy')
  })

  it('should return Falsy for false', () => {
    expect(isFalsy(false)).toBe('Falsy')
  })

  it('should return Truthy for true', () => {
    expect(isFalsy(true)).toBe('Truthy')
  })

  it('should return Falsy for 0', () => {
    expect(isFalsy(0)).toBe('Falsy')
  })

  it('should return Truthy for non-zero numbers', () => {
    expect(isFalsy(1)).toBe('Truthy')
    expect(isFalsy(-1)).toBe('Truthy')
  })

  it('should return Truthy for NaN (current behavior)', () => {
    expect(isFalsy(NaN)).toBe('Truthy')
  })

  it('should return Falsy for empty string', () => {
    expect(isFalsy('')).toBe('Falsy')
  })

  it('should return Truthy for non-empty strings', () => {
    expect(isFalsy('hello')).toBe('Truthy')
  })

  it('should return Falsy for 0n BigInt', () => {
    expect(isFalsy(0n)).toBe('Falsy')
  })

  it('should return Truthy for non-zero BigInt', () => {
    expect(isFalsy(1n)).toBe('Truthy')
  })

  it('should return Falsy for empty array', () => {
    expect(isFalsy([])).toBe('Falsy')
  })

  it('should return Falsy for array with all falsy values', () => {
    expect(isFalsy([null, false, 0])).toBe('Falsy')
  })

  it('should return Truthy for array with truthy values', () => {
    expect(isFalsy([1])).toBe('Truthy')
  })

  it('should return Falsy for empty object', () => {
    expect(isFalsy({})).toBe('Falsy')
  })

  it('should return Falsy for object with all falsy values', () => {
    expect(isFalsy({ a: null, b: false })).toBe('Falsy')
  })

  it('should return Truthy for object with truthy values', () => {
    expect(isFalsy({ a: 1 })).toBe('Truthy')
  })

  it('should return Truthy for any function (current behavior)', () => {
    const fn = function () {}
    expect(isFalsy(fn)).toBe('Truthy')
  })

  it('should return Truthy for symbol (current behavior)', () => {
    expect(isFalsy(Symbol(''))).toBe('Truthy')
  })
})
