import { describe, expect, it } from 'vitest'
import { generateId } from '../index.js'
import type { GenerateOptions } from '../index.js'

describe('generateId', () => {
  it('counts up from 0 by default', () => {
    const next = generateId()
    expect([next(), next(), next()]).toEqual(['0', '1', '2'])
  })

  it('prefixes and zero-pads', () => {
    const next = generateId({ prefix: 'usr_', pad: 4 })
    expect([next(), next()]).toEqual(['usr_0000', 'usr_0001'])
  })

  it('starts at the given value', () => {
    const next = generateId({ start: 100, pad: 3 })
    expect([next(), next()]).toEqual(['100', '101'])
  })

  it('advances by the given step', () => {
    const next = generateId({ step: 5 })
    expect([next(), next(), next()]).toEqual(['0', '5', '10'])
  })

  it('counts down with a negative step', () => {
    const next = generateId({ start: 2, step: -1 })
    expect([next(), next(), next()]).toEqual(['2', '1', '0'])
  })

  it('encodes the counter in the given radix', () => {
    const next = generateId({ radix: 36, pad: 2 })
    const values = Array.from({ length: 37 }, () => next())
    expect(values[0]).toBe('00')
    expect(values[9]).toBe('09')
    expect(values[10]).toBe('0a')
    expect(values[35]).toBe('0z')
    expect(values[36]).toBe('10')
  })

  it('combines prefix, radix and pad', () => {
    const next = generateId({ prefix: 'usr_', radix: 16, pad: 2, start: 10 })
    expect([next(), next()]).toEqual(['usr_0a', 'usr_0b'])
  })

  it('rejects an out-of-range radix', () => {
    expect(() => generateId({ radix: 1 })).toThrow(RangeError)
    expect(() => generateId({ radix: 37 })).toThrow(RangeError)
    expect(() => generateId({ radix: 10.5 })).toThrow(RangeError)
  })

  it('rejects non-integer counters and pads', () => {
    expect(() => generateId({ start: 1.5 })).toThrow(RangeError)
    expect(() => generateId({ step: 2.5 })).toThrow(RangeError)
    expect(() => generateId({ pad: -1 })).toThrow(RangeError)
  })

  it('keeps instances independent', () => {
    const a = generateId()
    const b = generateId()
    a()
    a()
    a()
    expect(b()).toBe('0')
  })

  it('accepts the documented options shape', () => {
    const options: GenerateOptions = { prefix: 'x_', start: 1, pad: 2, step: 3, radix: 16 }
    expect(options.radix).toBe(16)
  })
})
