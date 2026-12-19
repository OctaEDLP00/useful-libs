import { describe, it, expect } from 'vitest'
import { assert, assertDefined, AssertionError } from '../index.js'

describe('assert', () => {
  it('should pass for truthy values', () => {
    expect(() => assert(true)).not.toThrow()
    expect(() => assert(1, 'x')).not.toThrow()
    expect(() => assert('ok')).not.toThrow()
  })

  it('should throw AssertionError for falsy values', () => {
    expect(() => assert(false)).toThrow(AssertionError)
    expect(() => assert(0, 'zero!')).toThrow('zero!')
    expect(() => assert(null)).toThrow('Assertion failed')
  })

  it('should be an Error instance', () => {
    try {
      assert(false, 'boom')
    } catch (e) {
      expect(e).toBeInstanceOf(Error)
      expect((e as Error).name).toBe('AssertionError')
    }
  })
})

describe('assertDefined', () => {
  it('should pass for defined values', () => {
    expect(() => assertDefined('a')).not.toThrow()
    expect(() => assertDefined(0)).not.toThrow()
    expect(() => assertDefined(false)).not.toThrow()
  })

  it('should throw for null and undefined', () => {
    expect(() => assertDefined(null)).toThrow(AssertionError)
    expect(() => assertDefined(undefined, 'missing!')).toThrow('missing!')
  })

  it('should narrow the value', () => {
    const maybe: string | undefined = 'hi'
    assertDefined(maybe)
    const name: string = maybe
    expect(name).toBe('hi')
  })
})
