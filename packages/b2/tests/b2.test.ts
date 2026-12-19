import { describe, it, expect } from 'vitest'
import { b2, parse, parseStrict, format } from '../index.js'

describe('parse', () => {
  it('parses bytes', () => {
    expect(parse('1 b')).toBe(1)
    expect(parse('1 byte')).toBe(1)
    expect(parse('1 bytes')).toBe(1)
    expect(parse('2')).toBe(2)
  })

  it('parses kilobytes', () => {
    expect(parse('1 kb')).toBe(1024)
    expect(parse('1 KB')).toBe(1024)
    expect(parse('1 kilobyte')).toBe(1024)
    expect(parse('2.5 k')).toBe(2.5 * 1024)
  })

  it('parses megabytes', () => {
    expect(parse('1 mb')).toBe(1024 ** 2)
    expect(parse('1 MB')).toBe(1024 ** 2)
    expect(parse('1 megabyte')).toBe(1024 ** 2)
  })

  it('parses gigabytes', () => {
    expect(parse('1 gb')).toBe(1024 ** 3)
    expect(parse('1 GB')).toBe(1024 ** 3)
    expect(parse('1 gigabyte')).toBe(1024 ** 3)
  })

  it('parses terabytes', () => {
    expect(parse('1 tb')).toBe(1024 ** 4)
    expect(parse('1 TB')).toBe(1024 ** 4)
    expect(parse('1 terabyte')).toBe(1024 ** 4)
  })

  it('parses petabytes', () => {
    expect(parse('1 pb')).toBe(1024 ** 5)
    expect(parse('1 PB')).toBe(1024 ** 5)
    expect(parse('1 petabyte')).toBe(1024 ** 5)
  })

  it('parses bare numbers as bytes', () => {
    expect(parse('1024')).toBe(1024)
  })

  it('returns NaN for invalid strings', () => {
    expect(parse('abc')).toBeNaN()
    expect(parse('1 parsec')).toBeNaN()
    expect(parse('10 xb')).toBeNaN()
  })

  it('throws for non-string / out-of-range', () => {
    expect(() => parse('')).toThrow()
    expect(() => parse('x'.repeat(101))).toThrow()
  })
})

describe('parseStrict', () => {
  it('parses typesafe StringValue', () => {
    expect(parseStrict('1 KB')).toBe(1024)
    expect(parseStrict('2 MB')).toBe(2 * 1024 ** 2)
  })
})

describe('format', () => {
  it('formats short', () => {
    expect(format(1)).toBe('1 B')
    expect(format(1024)).toBe('1 KB')
    expect(format(2 * 1024)).toBe('2 KB')
    expect(format(1024 ** 2)).toBe('1 MB')
    expect(format(1024 ** 3)).toBe('1 GB')
    expect(format(1024 ** 4)).toBe('1 TB')
    expect(format(1024 ** 5)).toBe('1 PB')
  })

  it('formats long', () => {
    expect(format(1, { long: true })).toBe('1 byte')
    expect(format(1024, { long: true })).toBe('1 kilobyte')
    expect(format(2 * 1024, { long: true })).toBe('2 kilobytes')
    expect(format(1024 ** 2, { long: true })).toBe('1 megabyte')
    expect(format(1024 ** 3, { long: true })).toBe('1 gigabyte')
  })

  it('throws for non-number', () => {
    expect(() => format(NaN)).toThrow()
    expect(() => format(Infinity)).toThrow()
    expect(() => format('1024' as unknown as number)).toThrow()
  })
})

describe('b2', () => {
  it('dispatches string to number', () => {
    expect(b2('1 kb')).toBe(1024)
    expect(b2('5 MB')).toBe(5 * 1024 ** 2)
  })

  it('dispatches number to string', () => {
    expect(b2(1024)).toBe('1 KB')
    expect(b2(1024, { long: true })).toBe('1 kilobyte')
  })
})
